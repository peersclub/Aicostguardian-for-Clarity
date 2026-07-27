import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

/**
 * Customer Success Overview API
 * Provides high-level metrics for trials, high-value customers, and upsell opportunities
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

    const now = new Date()
    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)

    // Get trial organizations (FREE tier created recently)
    const trialOrgs = await prisma.organization.findMany({
      where: {
        subscription: 'FREE',
        isActive: true,
        createdAt: {
          gte: new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000) // Last 30 days
        }
      },
      include: {
        _count: {
          select: { users: true }
        }
      }
    })

    // Get high-value organizations (top spenders)
    const allOrgs = await prisma.organization.findMany({
      where: {
        isActive: true,
        subscription: { not: 'FREE' }
      },
      include: {
        _count: {
          select: { users: true }
        }
      }
    })

    // Calculate spending for each organization
    const orgSpending = await Promise.all(
      allOrgs.map(async (org) => {
        const usage = await prisma.usageLog.aggregate({
          where: {
            organizationId: org.id,
            timestamp: { gte: thirtyDaysAgo }
          },
          _sum: { cost: true },
          _count: { id: true }
        })

        return {
          ...org,
          monthlySpend: usage._sum.cost || 0,
          requestCount: usage._count.id
        }
      })
    )

    // Sort by spending
    const highValueCustomers = orgSpending
      .sort((a, b) => b.monthlySpend - a.monthlySpend)
      .slice(0, 10) // Top 10

    // Identify upsell opportunities
    const upsellOpportunities = []

    for (const org of orgSpending) {
      const signals = []
      let score = 0

      // Signal: High usage on lower tier
      if (org.subscription === 'STARTER' && org.monthlySpend > 100) {
        signals.push('High spending on Starter plan')
        score += 30
      } else if (org.subscription === 'GROWTH' && org.monthlySpend > 300) {
        signals.push('High spending on Growth plan')
        score += 25
      }

      // Signal: Growing team
      if (org._count.users > 5 && org.subscription === 'STARTER') {
        signals.push(`Team of ${org._count.users} users on Starter`)
        score += 20
      }

      // Signal: High request volume
      if (org.requestCount > 10000) {
        signals.push('Very high API usage')
        score += 15
      }

      // Signal: Consistent growth
      const previousMonth = await prisma.usageLog.aggregate({
        where: {
          organizationId: org.id,
          timestamp: {
            gte: new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000),
            lt: thirtyDaysAgo
          }
        },
        _sum: { cost: true }
      })

      const prevSpend = previousMonth._sum.cost || 0
      if (prevSpend > 0 && org.monthlySpend > prevSpend * 1.2) {
        signals.push('Spending growing 20%+ MoM')
        score += 25
      }

      // Only include if there are meaningful signals
      if (signals.length > 0 && score >= 30) {
        let recommendedPlan = org.subscription
        let projectedRevenue = 0

        if (org.subscription === 'FREE') {
          recommendedPlan = 'STARTER'
          projectedRevenue = 49
        } else if (org.subscription === 'STARTER') {
          recommendedPlan = 'GROWTH'
          projectedRevenue = 199 - 49
        } else if (org.subscription === 'GROWTH') {
          recommendedPlan = 'SCALE'
          projectedRevenue = 499 - 199
        } else if (org.subscription === 'SCALE') {
          recommendedPlan = 'ENTERPRISE'
          projectedRevenue = 1499 - 499
        }

        upsellOpportunities.push({
          organization: {
            id: org.id,
            name: org.name,
            currentPlan: org.subscription
          },
          signals,
          recommendedPlan,
          projectedRevenue,
          confidence: score > 60 ? 'high' : score > 40 ? 'medium' : 'low',
          nextSteps: generateUpsellNextSteps(recommendedPlan, signals)
        })
      }
    }

    // Sort upsell opportunities by projected revenue
    upsellOpportunities.sort((a, b) => b.projectedRevenue - a.projectedRevenue)

    // Calculate trial metrics
    const trialMetrics = await Promise.all(
      trialOrgs.map(async (org) => {
        const usage = await prisma.usageLog.aggregate({
          where: {
            organizationId: org.id
          },
          _sum: { cost: true, totalTokens: true },
          _count: { id: true }
        })

        const daysSinceStart = Math.floor(
          (now.getTime() - new Date(org.createdAt).getTime()) / (1000 * 60 * 60 * 24)
        )

        // Calculate engagement score
        let engagementScore = 0
        if (usage._count.id > 0) engagementScore += 30
        if (usage._count.id > 10) engagementScore += 20
        if (usage._count.id > 50) engagementScore += 20
        if (org._count.users > 1) engagementScore += 15
        if (org._count.users > 3) engagementScore += 15

        // Conversion likelihood
        let conversionLikelihood: 'high' | 'medium' | 'low'
        if (engagementScore >= 70) conversionLikelihood = 'high'
        else if (engagementScore >= 40) conversionLikelihood = 'medium'
        else conversionLikelihood = 'low'

        return {
          organization: {
            id: org.id,
            name: org.name,
            domain: org.domain
          },
          startDate: org.createdAt.toISOString(),
          daysActive: daysSinceStart,
          status: daysSinceStart > 30 ? 'expired' : daysSinceStart > 23 ? 'expiring' : 'active',
          usage: {
            totalCost: parseFloat((usage._sum.cost || 0).toFixed(2)),
            totalRequests: usage._count.id,
            totalTokens: usage._sum.totalTokens || 0
          },
          userCount: org._count.users,
          engagementScore,
          conversionLikelihood,
          recommendations: generateTrialRecommendations(engagementScore, daysSinceStart, usage._count.id)
        }
      })
    )

    // Summary statistics
    const totalRevenue = highValueCustomers.reduce((sum, org) => sum + org.monthlySpend, 0)
    const avgGrowthRate = calculateAverageGrowth(orgSpending)

    const response = {
      trials: {
        data: trialMetrics,
        summary: {
          activeTrials: trialMetrics.filter(t => t.status === 'active').length,
          expiringSoon: trialMetrics.filter(t => t.status === 'expiring').length,
          expired: trialMetrics.filter(t => t.status === 'expired').length,
          avgEngagement: trialMetrics.length > 0
            ? Math.round(trialMetrics.reduce((sum, t) => sum + t.engagementScore, 0) / trialMetrics.length)
            : 0
        }
      },
      highValue: {
        customers: highValueCustomers.map(org => ({
          organization: {
            id: org.id,
            name: org.name,
            subscription: org.subscription
          },
          metrics: {
            monthlySpend: parseFloat(org.monthlySpend.toFixed(2)),
            userCount: org._count.users,
            requestCount: org.requestCount
          }
        })),
        summary: {
          totalRevenue: parseFloat(totalRevenue.toFixed(2)),
          avgGrowthRate: parseFloat(avgGrowthRate.toFixed(1)),
          customerCount: highValueCustomers.length
        }
      },
      upsell: {
        opportunities: upsellOpportunities.slice(0, 20), // Top 20
        summary: {
          totalOpportunities: upsellOpportunities.length,
          potentialRevenue: parseFloat(
            upsellOpportunities.reduce((sum, opp) => sum + opp.projectedRevenue, 0).toFixed(2)
          )
        }
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Failed to fetch customer success overview:', error)
    return NextResponse.json(
      { error: 'Failed to fetch customer success overview' },
      { status: 500 }
    )
  }
}

function generateTrialRecommendations(engagementScore: number, daysActive: number, requestCount: number): string[] {
  const recommendations = []

  if (daysActive > 20 && engagementScore > 60) {
    recommendations.push('High-quality trial - reach out with upgrade offer')
  } else if (daysActive > 20 && engagementScore < 40) {
    recommendations.push('Trial ending soon with low engagement - send re-engagement email')
  }

  if (requestCount === 0) {
    recommendations.push('No API usage - send onboarding email with quick start guide')
  } else if (requestCount < 10 && daysActive > 7) {
    recommendations.push('Low usage - share use cases and integration examples')
  }

  if (engagementScore > 70) {
    recommendations.push('Strong candidate for conversion - schedule demo call')
  }

  if (recommendations.length === 0) {
    recommendations.push('Monitor trial progress')
  }

  return recommendations
}

function generateUpsellNextSteps(recommendedPlan: string, signals: string[]): string[] {
  const steps = []

  steps.push(`Prepare upgrade proposal to ${recommendedPlan} plan`)

  if (signals.some(s => s.includes('spending'))) {
    steps.push('Highlight cost optimization benefits of higher tier')
  }

  if (signals.some(s => s.includes('users'))) {
    steps.push('Emphasize team collaboration features')
  }

  if (signals.some(s => s.includes('growing'))) {
    steps.push('Present growth trajectory analysis')
  }

  steps.push('Schedule account review call')

  return steps
}

function calculateAverageGrowth(orgs: any[]): number {
  // Simplified - would need historical data for accurate calculation
  return 15.5 // Placeholder
}
