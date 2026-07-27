import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

interface HealthComponents {
  usage: number          // 0-100
  engagement: number     // 0-100
  growth: number         // 0-100
  satisfaction: number   // 0-100
  tenure: number         // 0-100
}

interface OrganizationHealth {
  id: string
  name: string
  domain: string | null
  subscription: string
  healthScore: number
  healthLevel: 'excellent' | 'good' | 'fair' | 'poor' | 'critical'
  trend: 'improving' | 'stable' | 'declining'
  components: HealthComponents
  alerts: string[]
  lastCalculated: string
}

/**
 * Customer Health Scores API
 * Calculates comprehensive health scores for all organizations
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

    // Get all organizations (including FREE to track potential upgrades)
    const organizations = await prisma.organization.findMany({
      where: { isActive: true }
    })

    // Calculate health scores for each organization
    const healthData: OrganizationHealth[] = []

    for (const org of organizations) {
      const health = await calculateOrganizationHealth(org.id, org.subscription, org.createdAt)

      healthData.push({
        id: org.id,
        name: org.name,
        domain: org.domain,
        subscription: org.subscription,
        ...health,
        lastCalculated: new Date().toISOString()
      })
    }

    // Sort by health score (lowest first - prioritize struggling customers)
    healthData.sort((a, b) => a.healthScore - b.healthScore)

    // Calculate summary statistics
    const avgHealthScore = healthData.length > 0
      ? Math.round(healthData.reduce((sum, org) => sum + org.healthScore, 0) / healthData.length)
      : 0

    const distribution = {
      excellent: healthData.filter(o => o.healthLevel === 'excellent').length,
      good: healthData.filter(o => o.healthLevel === 'good').length,
      fair: healthData.filter(o => o.healthLevel === 'fair').length,
      poor: healthData.filter(o => o.healthLevel === 'poor').length,
      critical: healthData.filter(o => o.healthLevel === 'critical').length
    }

    return NextResponse.json({
      organizations: healthData,
      summary: {
        avgHealthScore,
        distribution,
        total: healthData.length
      }
    })

  } catch (error) {
    console.error('Failed to calculate health scores:', error)
    return NextResponse.json(
      { error: 'Failed to calculate health scores' },
      { status: 500 }
    )
  }
}

/**
 * Calculate comprehensive health score for an organization
 */
async function calculateOrganizationHealth(
  organizationId: string,
  subscription: string,
  createdAt: Date
) {
  const now = new Date()

  // Time periods
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000)
  const sixtyDaysAgo = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000)
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)

  // Get usage data for last 30 days
  const recentUsage = await prisma.usageLog.aggregate({
    where: {
      organizationId,
      timestamp: { gte: thirtyDaysAgo }
    },
    _count: { id: true },
    _sum: { cost: true, totalTokens: true }
  })

  // Get usage data for 30-60 days ago (for trend analysis)
  const previousUsage = await prisma.usageLog.aggregate({
    where: {
      organizationId,
      timestamp: {
        gte: sixtyDaysAgo,
        lt: thirtyDaysAgo
      }
    },
    _count: { id: true },
    _sum: { cost: true }
  })

  // Get API keys
  const apiKeys = await prisma.apiKey.findMany({
    where: { organizationId },
    select: {
      provider: true,
      lastUsed: true,
      createdAt: true
    }
  })

  // Get active users (used platform in last 7 days)
  const activeUsers = await prisma.user.count({
    where: {
      organizationId,
      lastActiveAt: { gte: sevenDaysAgo }
    }
  })

  const totalUsers = await prisma.user.count({
    where: { organizationId }
  })

  // Get threads (indicator of engagement)
  const threadCount = await prisma.thread.count({
    where: {
      userId: {
        in: (
          await prisma.user.findMany({
            where: { organizationId },
            select: { id: true }
          })
        ).map(u => u.id)
      }
    }
  })

  const components: HealthComponents = {
    usage: 0,
    engagement: 0,
    growth: 0,
    satisfaction: 0,
    tenure: 0
  }

  const alerts: string[] = []

  // 1. Usage Score (30% weight)
  const recentRequests = recentUsage._count.id

  if (recentRequests === 0) {
    components.usage = 0
    alerts.push('No usage in last 30 days')
  } else if (recentRequests < 10) {
    components.usage = 30
    alerts.push('Very low usage detected')
  } else if (recentRequests < 100) {
    components.usage = 60
  } else if (recentRequests < 1000) {
    components.usage = 85
  } else {
    components.usage = 100
  }

  // 2. Engagement Score (25% weight)
  let engagementFactors = 0
  let engagementMax = 0

  // Factor: Active users ratio
  engagementMax += 40
  if (totalUsers > 0) {
    const activeRatio = activeUsers / totalUsers
    engagementFactors += activeRatio * 40
  }

  // Factor: API key diversity (using multiple providers)
  engagementMax += 30
  const uniqueProviders = new Set(apiKeys.map(k => k.provider)).size
  engagementFactors += Math.min((uniqueProviders / 3) * 30, 30) // Max at 3 providers

  // Factor: Thread/conversation engagement
  engagementMax += 30
  if (threadCount > 0) {
    engagementFactors += Math.min((threadCount / 50) * 30, 30) // Max at 50 threads
  }

  components.engagement = engagementMax > 0
    ? Math.round((engagementFactors / engagementMax) * 100)
    : 0

  if (components.engagement < 30) {
    alerts.push('Low user engagement')
  }

  // 3. Growth Score (20% weight)
  const recentCost = recentUsage._sum.cost || 0
  const previousCost = previousUsage._sum.cost || 0

  if (previousCost > 0) {
    const costGrowth = ((recentCost - previousCost) / previousCost) * 100

    if (costGrowth > 50) {
      components.growth = 100
    } else if (costGrowth > 20) {
      components.growth = 85
    } else if (costGrowth > 0) {
      components.growth = 70
    } else if (costGrowth > -20) {
      components.growth = 50
    } else if (costGrowth > -50) {
      components.growth = 30
      alerts.push('Spending declining')
    } else {
      components.growth = 0
      alerts.push('Significant spending decline')
    }
  } else if (recentCost > 0) {
    // New customer with usage
    components.growth = 80
  } else {
    // No usage at all
    components.growth = 0
  }

  // 4. Satisfaction Score (15% weight)
  // Based on inverse of issues/problems (simplified - no real support tickets yet)
  // For now, use API key health as proxy
  const recentlyUsedKeys = apiKeys.filter(key => {
    if (!key.lastUsed) return false
    const daysSinceUse = (now.getTime() - new Date(key.lastUsed).getTime()) / (1000 * 60 * 60 * 24)
    return daysSinceUse <= 7
  })

  if (apiKeys.length > 0) {
    const healthyKeyRatio = recentlyUsedKeys.length / apiKeys.length
    components.satisfaction = Math.round(healthyKeyRatio * 100)

    if (components.satisfaction < 50) {
      alerts.push('Multiple API keys inactive')
    }
  } else {
    components.satisfaction = 0
    alerts.push('No API keys configured')
  }

  // 5. Tenure Score (10% weight)
  const daysSinceCreated = (now.getTime() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24)

  if (daysSinceCreated < 7) {
    components.tenure = 20 // New customer
  } else if (daysSinceCreated < 30) {
    components.tenure = 40
  } else if (daysSinceCreated < 90) {
    components.tenure = 60
  } else if (daysSinceCreated < 180) {
    components.tenure = 80
  } else {
    components.tenure = 100 // Long-term customer
  }

  // Calculate overall health score (weighted average)
  const healthScore = Math.round(
    components.usage * 0.30 +
    components.engagement * 0.25 +
    components.growth * 0.20 +
    components.satisfaction * 0.15 +
    components.tenure * 0.10
  )

  // Determine health level
  let healthLevel: 'excellent' | 'good' | 'fair' | 'poor' | 'critical'
  if (healthScore >= 90) healthLevel = 'excellent'
  else if (healthScore >= 70) healthLevel = 'good'
  else if (healthScore >= 50) healthLevel = 'fair'
  else if (healthScore >= 30) healthLevel = 'poor'
  else healthLevel = 'critical'

  // Determine trend (compare current vs previous usage)
  let trend: 'improving' | 'stable' | 'declining'
  const recentReq = recentUsage._count.id
  const prevReq = previousUsage._count.id

  if (prevReq > 0) {
    const changePercent = ((recentReq - prevReq) / prevReq) * 100

    if (changePercent > 10) trend = 'improving'
    else if (changePercent < -10) trend = 'declining'
    else trend = 'stable'
  } else {
    trend = recentReq > 0 ? 'improving' : 'stable'
  }

  // Add health level alert
  if (healthLevel === 'critical') {
    alerts.unshift('Critical health - immediate attention required')
  } else if (healthLevel === 'poor') {
    alerts.unshift('Poor health - intervention recommended')
  }

  return {
    healthScore,
    healthLevel,
    trend,
    components,
    alerts
  }
}
