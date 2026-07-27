import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

/**
 * Revenue Analytics API
 * Provides comprehensive revenue metrics for super admin dashboard
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check if user is super admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isSuperAdmin: true }
    })

    if (!user?.isSuperAdmin) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Subscription tier pricing (in dollars per month)
    const TIER_PRICING = {
      FREE: 0,
      STARTER: 49,
      GROWTH: 199,
      SCALE: 499,
      ENTERPRISE: 1499
    }

    // Get all organizations with their details
    const [
      organizations,
      totalUsers,
      recentChanges
    ] = await Promise.all([
      prisma.organization.findMany({
        include: {
          _count: {
            select: {
              users: true,
              apiKeys: true
            }
          }
        },
        orderBy: {
          monthlySpend: 'desc'
        }
      }),

      // Get total user count
      prisma.user.count(),

      // Get recent subscription changes
      // TODO: Implement subscription change tracking model
      Promise.resolve([])
    ])

    // Calculate current metrics
    const totalOrgs = organizations.length
    const activeOrgs = organizations.filter(org => org.isActive).length

    // Count organizations by tier
    const tierCounts = {
      FREE: 0,
      STARTER: 0,
      GROWTH: 0,
      SCALE: 0,
      ENTERPRISE: 0
    }

    organizations.forEach(org => {
      if (org.isActive) {
        tierCounts[org.subscription]++
      }
    })

    // Calculate MRR (Monthly Recurring Revenue)
    let mrr = 0
    Object.entries(tierCounts).forEach(([tier, count]) => {
      mrr += TIER_PRICING[tier as keyof typeof TIER_PRICING] * count
    })

    const arr = mrr * 12  // Annual Recurring Revenue

    // Calculate revenue metrics
    const avgRevenuePerOrg = activeOrgs > 0 ? mrr / activeOrgs : 0
    const avgRevenuePerUser = totalUsers > 0 ? mrr / totalUsers : 0

    // Get historical MRR data (last 12 months)
    const twelveMonthsAgo = new Date()
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12)

    const historicalSnapshots = await prisma.revenueSnapshot.findMany({
      where: {
        date: {
          gte: twelveMonthsAgo
        }
      },
      orderBy: {
        date: 'asc'
      }
    })

    // Calculate MRR growth
    let mrrGrowth = 0
    if (historicalSnapshots.length > 0) {
      const lastMonthSnapshot = historicalSnapshots[historicalSnapshots.length - 1]
      if (lastMonthSnapshot && lastMonthSnapshot.mrr > 0) {
        mrrGrowth = ((mrr - lastMonthSnapshot.mrr) / lastMonthSnapshot.mrr) * 100
      }
    }

    // Calculate churn metrics
    const thisMonthStart = new Date()
    thisMonthStart.setDate(1)
    thisMonthStart.setHours(0, 0, 0, 0)

    const newOrgsThisMonth = organizations.filter(org =>
      org.createdAt >= thisMonthStart
    ).length

    const churnedOrgsThisMonth = organizations.filter(org =>
      !org.isActive && org.updatedAt >= thisMonthStart
    ).length

    const churnRate = totalOrgs > 0 ? (churnedOrgsThisMonth / totalOrgs) * 100 : 0

    // Prepare tier distribution
    const tierDistribution = Object.entries(tierCounts).map(([tier, count]) => ({
      tier,
      count,
      percentage: totalOrgs > 0 ? (count / totalOrgs) * 100 : 0,
      mrr: TIER_PRICING[tier as keyof typeof TIER_PRICING] * count
    }))

    // Get top revenue organizations
    const topOrganizations = organizations
      .filter(org => org.isActive)
      .slice(0, 10)
      .map(org => ({
        id: org.id,
        name: org.name,
        domain: org.domain,
        subscription: org.subscription,
        monthlySpend: org.monthlySpend,
        users: org._count.users,
        estimatedRevenue: TIER_PRICING[org.subscription]
      }))

    // Format MRR trend data
    const mrrTrend = historicalSnapshots.map(snapshot => ({
      month: snapshot.date.toISOString().split('T')[0].substring(0, 7),
      mrr: snapshot.mrr,
      orgs: snapshot.activeOrgs
    }))

    // Add current month to trend if not already present
    const currentMonth = new Date().toISOString().split('T')[0].substring(0, 7)
    if (mrrTrend.length === 0 || mrrTrend[mrrTrend.length - 1].month !== currentMonth) {
      mrrTrend.push({
        month: currentMonth,
        mrr,
        orgs: activeOrgs
      })
    }

    // Format recent changes
    // TODO: Implement subscription change tracking
    const formattedChanges: any[] = [] // recentChanges is not yet implemented

    const response = {
      // Current Metrics
      mrr: parseFloat(mrr.toFixed(2)),
      arr: parseFloat(arr.toFixed(2)),
      totalOrgs,
      activeOrgs,
      totalUsers,
      avgRevenuePerOrg: parseFloat(avgRevenuePerOrg.toFixed(2)),
      avgRevenuePerUser: parseFloat(avgRevenuePerUser.toFixed(2)),

      // Growth Metrics
      mrrGrowth: parseFloat(mrrGrowth.toFixed(2)),
      newOrgsThisMonth,
      churnedOrgsThisMonth,
      churnRate: parseFloat(churnRate.toFixed(2)),
      netGrowth: newOrgsThisMonth - churnedOrgsThisMonth,

      // Subscription Breakdown
      tierDistribution,

      // Historical Trends
      mrrTrend,

      // Top Organizations
      topOrganizations,

      // Recent Changes
      recentChanges: formattedChanges
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Failed to fetch revenue analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch revenue analytics' },
      { status: 500 }
    )
  }
}
