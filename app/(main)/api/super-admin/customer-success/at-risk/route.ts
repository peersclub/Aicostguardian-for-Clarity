import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

interface RiskFactor {
  usageDecline: number    // 0-100 (higher = more risk)
  costDecline: number     // 0-100
  inactivity: number      // 0-100
  userChurn: number       // 0-100
  apiKeyInactive: number  // 0-100
}

interface AtRiskOrganization {
  id: string
  name: string
  domain: string | null
  subscription: string
  riskScore: number
  severity: 'low' | 'medium' | 'high' | 'critical'
  factors: RiskFactor
  reasons: string[]
  lastActivity: string | null
  usageTrend: {
    current: number
    previous: number
    percentChange: number
  }
  costTrend: {
    current: number
    previous: number
    percentChange: number
  }
  userCount: number
  recommendations: string[]
}

/**
 * At-Risk Organizations Detection API
 * Identifies organizations likely to churn based on usage patterns and engagement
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

    // Get all active organizations
    const organizations = await prisma.organization.findMany({
      where: {
        isActive: true,
        subscription: {
          not: 'FREE' // Focus on paying customers
        }
      },
      include: {
        _count: {
          select: {
            users: true,
            apiKeys: true
          }
        }
      }
    })

    // Calculate risk scores for each organization
    const atRiskOrgs: AtRiskOrganization[] = []

    for (const org of organizations) {
      const riskAnalysis = await analyzeOrganizationRisk(org.id)

      // Only include organizations with meaningful risk
      if (riskAnalysis.riskScore >= 30) {
        atRiskOrgs.push({
          id: org.id,
          name: org.name,
          domain: org.domain,
          subscription: org.subscription,
          ...riskAnalysis,
          userCount: org._count.users
        })
      }
    }

    // Sort by risk score (highest first)
    atRiskOrgs.sort((a, b) => b.riskScore - a.riskScore)

    // Calculate summary statistics
    const summary = {
      total: atRiskOrgs.length,
      critical: atRiskOrgs.filter(o => o.severity === 'critical').length,
      high: atRiskOrgs.filter(o => o.severity === 'high').length,
      medium: atRiskOrgs.filter(o => o.severity === 'medium').length,
      low: atRiskOrgs.filter(o => o.severity === 'low').length
    }

    return NextResponse.json({
      organizations: atRiskOrgs,
      summary
    })

  } catch (error) {
    console.error('Failed to fetch at-risk organizations:', error)
    return NextResponse.json(
      { error: 'Failed to fetch at-risk organizations' },
      { status: 500 }
    )
  }
}

/**
 * Analyze organization risk based on multiple factors
 */
async function analyzeOrganizationRisk(organizationId: string) {
  const now = new Date()

  // Current month
  const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1)

  // Previous month
  const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1)
  const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)

  // Last 7 days
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  // Last 14 days
  const fourteenDaysAgo = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000)

  // Get current month usage
  const currentUsage = await prisma.usageLog.aggregate({
    where: {
      organizationId,
      timestamp: { gte: currentMonthStart }
    },
    _count: { id: true },
    _sum: { cost: true }
  })

  // Get previous month usage
  const previousUsage = await prisma.usageLog.aggregate({
    where: {
      organizationId,
      timestamp: {
        gte: previousMonthStart,
        lte: previousMonthEnd
      }
    },
    _count: { id: true },
    _sum: { cost: true }
  })

  // Get last activity
  const lastActivity = await prisma.usageLog.findFirst({
    where: { organizationId },
    orderBy: { timestamp: 'desc' },
    select: { timestamp: true }
  })

  // Get API key activity
  const apiKeys = await prisma.apiKey.findMany({
    where: { organizationId },
    select: { lastUsed: true }
  })

  // Get user count trends (current vs 30 days ago)
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const currentUsers = await prisma.user.count({
    where: { organizationId }
  })

  const usersThirtyDaysAgo = await prisma.user.count({
    where: {
      organizationId,
      createdAt: { lte: thirtyDaysAgo }
    }
  })

  // Calculate risk factors
  const factors: RiskFactor = {
    usageDecline: 0,
    costDecline: 0,
    inactivity: 0,
    userChurn: 0,
    apiKeyInactive: 0
  }

  const reasons: string[] = []
  const recommendations: string[] = []

  // 1. Usage Decline Risk
  const currentRequests = currentUsage._count.id
  const previousRequests = previousUsage._count.id

  if (previousRequests > 0) {
    const usageChange = ((currentRequests - previousRequests) / previousRequests) * 100

    if (usageChange < -50) {
      factors.usageDecline = 100
      reasons.push(`Usage dropped ${Math.abs(usageChange).toFixed(0)}% vs last month`)
      recommendations.push('Schedule urgent check-in call to understand usage decline')
    } else if (usageChange < -30) {
      factors.usageDecline = 75
      reasons.push(`Usage decreased ${Math.abs(usageChange).toFixed(0)}% vs last month`)
      recommendations.push('Reach out to understand if there are integration issues')
    } else if (usageChange < -10) {
      factors.usageDecline = 40
      reasons.push(`Slight usage decline (${Math.abs(usageChange).toFixed(0)}%)`)
      recommendations.push('Monitor usage trends closely')
    }
  }

  // 2. Cost Decline Risk
  const currentCost = currentUsage._sum.cost || 0
  const previousCost = previousUsage._sum.cost || 0

  if (previousCost > 0) {
    const costChange = ((currentCost - previousCost) / previousCost) * 100

    if (costChange < -50) {
      factors.costDecline = 100
      reasons.push(`Spending dropped ${Math.abs(costChange).toFixed(0)}% vs last month`)
      recommendations.push('Critical: Investigate billing or integration issues')
    } else if (costChange < -30) {
      factors.costDecline = 60
      reasons.push(`Spending decreased ${Math.abs(costChange).toFixed(0)}%`)
      recommendations.push('Review account health and feature adoption')
    }
  }

  // 3. Inactivity Risk
  if (lastActivity) {
    const daysSinceActivity = (now.getTime() - new Date(lastActivity.timestamp).getTime()) / (1000 * 60 * 60 * 24)

    if (daysSinceActivity > 14) {
      factors.inactivity = 100
      reasons.push(`No activity in ${Math.floor(daysSinceActivity)} days`)
      recommendations.push('Immediate outreach required - account may be abandoned')
    } else if (daysSinceActivity > 7) {
      factors.inactivity = 70
      reasons.push(`No recent activity (${Math.floor(daysSinceActivity)} days)`)
      recommendations.push('Send re-engagement email with usage tips')
    } else if (daysSinceActivity > 3) {
      factors.inactivity = 40
      reasons.push(`Limited recent activity`)
      recommendations.push('Share success stories or new features')
    }
  }

  // 4. User Churn Risk
  if (usersThirtyDaysAgo > 0) {
    const userChange = ((currentUsers - usersThirtyDaysAgo) / usersThirtyDaysAgo) * 100

    if (userChange < -50) {
      factors.userChurn = 100
      reasons.push(`${Math.abs(userChange).toFixed(0)}% of users churned`)
      recommendations.push('Critical: Schedule call with remaining users')
    } else if (userChange < -30) {
      factors.userChurn = 70
      reasons.push(`User count decreased ${Math.abs(userChange).toFixed(0)}%`)
      recommendations.push('Survey remaining users about satisfaction')
    } else if (userChange < -10) {
      factors.userChurn = 40
      reasons.push(`Some user churn detected`)
      recommendations.push('Monitor user engagement closely')
    }
  }

  // 5. API Key Inactivity Risk
  const inactiveKeys = apiKeys.filter(key => {
    if (!key.lastUsed) return true
    const daysSinceUse = (now.getTime() - new Date(key.lastUsed).getTime()) / (1000 * 60 * 60 * 24)
    return daysSinceUse > 14
  })

  if (apiKeys.length > 0) {
    const inactiveRatio = inactiveKeys.length / apiKeys.length

    if (inactiveRatio >= 0.8) {
      factors.apiKeyInactive = 80
      reasons.push(`${(inactiveRatio * 100).toFixed(0)}% of API keys inactive`)
      recommendations.push('Check for integration failures or migration')
    } else if (inactiveRatio >= 0.5) {
      factors.apiKeyInactive = 50
      reasons.push(`Multiple API keys not being used`)
      recommendations.push('Verify integrations are working correctly')
    }
  }

  // Calculate overall risk score (weighted average)
  const riskScore = Math.round(
    factors.usageDecline * 0.35 +
    factors.costDecline * 0.25 +
    factors.inactivity * 0.20 +
    factors.userChurn * 0.15 +
    factors.apiKeyInactive * 0.05
  )

  // Determine severity
  let severity: 'low' | 'medium' | 'high' | 'critical'
  if (riskScore >= 80) severity = 'critical'
  else if (riskScore >= 60) severity = 'high'
  else if (riskScore >= 40) severity = 'medium'
  else severity = 'low'

  // Add default recommendation if none provided
  if (recommendations.length === 0) {
    recommendations.push('Monitor account activity regularly')
  }

  return {
    riskScore,
    severity,
    factors,
    reasons,
    lastActivity: lastActivity?.timestamp.toISOString() || null,
    usageTrend: {
      current: currentRequests,
      previous: previousRequests,
      percentChange: previousRequests > 0
        ? parseFloat((((currentRequests - previousRequests) / previousRequests) * 100).toFixed(1))
        : 0
    },
    costTrend: {
      current: parseFloat(currentCost.toFixed(2)),
      previous: parseFloat(previousCost.toFixed(2)),
      percentChange: previousCost > 0
        ? parseFloat((((currentCost - previousCost) / previousCost) * 100).toFixed(1))
        : 0
    },
    recommendations
  }
}
