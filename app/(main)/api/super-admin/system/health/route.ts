import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'
import { redisClient } from '@/lib/cache/redis-client'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

/**
 * System Health Monitoring API
 * Provides real-time health status of all platform components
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

    const healthChecks = await Promise.allSettled([
      checkDatabase(),
      checkRedis(),
      checkAIProviders(),
      getRecentErrors(),
      getPerformanceMetrics()
    ])

    const [
      databaseResult,
      redisResult,
      providersResult,
      errorsResult,
      metricsResult
    ] = healthChecks

    // Calculate overall health status
    const componentStatuses = [
      databaseResult.status === 'fulfilled' && databaseResult.value.healthy,
      redisResult.status === 'fulfilled' && redisResult.value.healthy,
      providersResult.status === 'fulfilled'
    ]

    const healthyComponents = componentStatuses.filter(Boolean).length
    const totalComponents = componentStatuses.length

    let overallStatus: 'healthy' | 'degraded' | 'down'
    if (healthyComponents === totalComponents) {
      overallStatus = 'healthy'
    } else if (healthyComponents > 0) {
      overallStatus = 'degraded'
    } else {
      overallStatus = 'down'
    }

    const response = {
      overall: {
        status: overallStatus,
        healthyComponents,
        totalComponents,
        lastChecked: new Date().toISOString()
      },
      components: {
        database: databaseResult.status === 'fulfilled' ? databaseResult.value : {
          healthy: false,
          error: 'Failed to check database'
        },
        redis: redisResult.status === 'fulfilled' ? redisResult.value : {
          healthy: false,
          error: 'Failed to check Redis'
        },
        aiProviders: providersResult.status === 'fulfilled' ? providersResult.value : []
      },
      metrics: metricsResult.status === 'fulfilled' ? metricsResult.value : null,
      recentErrors: errorsResult.status === 'fulfilled' ? errorsResult.value : []
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Failed to fetch system health:', error)
    return NextResponse.json(
      { error: 'Failed to fetch system health' },
      { status: 500 }
    )
  }
}

/**
 * Check Database Health
 */
async function checkDatabase() {
  try {
    const startTime = Date.now()

    // Simple query to test connection
    await prisma.$queryRaw`SELECT 1`

    const responseTime = Date.now() - startTime

    // Get database stats
    const [userCount, orgCount, usageLogCount] = await Promise.all([
      prisma.user.count(),
      prisma.organization.count(),
      prisma.usageLog.count()
    ])

    return {
      healthy: true,
      responseTime,
      status: responseTime < 100 ? 'excellent' : responseTime < 500 ? 'good' : 'slow',
      stats: {
        users: userCount,
        organizations: orgCount,
        usageLogs: usageLogCount
      }
    }
  } catch (error: any) {
    return {
      healthy: false,
      error: error.message
    }
  }
}

/**
 * Check Redis Health
 */
async function checkRedis() {
  try {
    const info = redisClient.getInfo()

    if (info.fallback) {
      return {
        healthy: false,
        status: 'using in-memory fallback',
        configured: false,
        cacheSize: info.cacheSize
      }
    }

    // Try a simple operation
    const testKey = `health-check-${Date.now()}`
    const testValue = 'ok'

    const startTime = Date.now()
    await redisClient.set(testKey, testValue, 10) // 10 second TTL
    const retrieved = await redisClient.get(testKey)
    await redisClient.del(testKey)
    const responseTime = Date.now() - startTime

    return {
      healthy: retrieved === testValue,
      configured: true,
      responseTime,
      status: responseTime < 50 ? 'excellent' : responseTime < 200 ? 'good' : 'slow',
      cacheSize: info.cacheSize
    }
  } catch (error: any) {
    return {
      healthy: false,
      configured: true,
      error: error.message
    }
  }
}

/**
 * Check AI Provider Status
 * Note: This is a simple check based on recent usage
 */
async function checkAIProviders() {
  try {
    // Get recent usage (last hour) to see which providers are responding
    const oneHourAgo = new Date()
    oneHourAgo.setHours(oneHourAgo.getHours() - 1)

    const recentUsage = await prisma.usageLog.groupBy({
      by: ['provider'],
      where: {
        timestamp: { gte: oneHourAgo }
      },
      _count: {
        id: true
      },
      _avg: {
        cost: true
      }
    })

    const providerNames = ['openai', 'anthropic', 'google', 'grok', 'perplexity', 'cohere', 'mistral']

    const providers = providerNames.map(provider => {
      const usage = recentUsage.find(u => u.provider.toLowerCase() === provider)

      return {
        name: provider,
        displayName: getProviderDisplayName(provider),
        status: usage ? 'operational' : 'unknown',
        recentRequests: usage?._count.id || 0,
        avgCost: usage?._avg.cost ? parseFloat(usage._avg.cost.toFixed(4)) : 0,
        lastChecked: new Date().toISOString()
      }
    })

    return providers
  } catch (error) {
    console.error('Error checking AI providers:', error)
    return []
  }
}

/**
 * Get Recent Errors from logs
 * Note: In production, you'd query from a proper logging service
 */
async function getRecentErrors() {
  // For now, return empty array
  // In production, integrate with Sentry or similar
  return []
}

/**
 * Get Performance Metrics
 */
async function getPerformanceMetrics() {
  try {
    // Get API usage stats for last 24 hours
    const twentyFourHoursAgo = new Date()
    twentyFourHoursAgo.setHours(twentyFourHoursAgo.getHours() - 24)

    const usageStats = await prisma.usageLog.aggregate({
      where: {
        timestamp: { gte: twentyFourHoursAgo }
      },
      _count: {
        id: true
      },
      _avg: {
        cost: true
      },
      _sum: {
        totalTokens: true,
        cost: true
      }
    })

    // Get hourly request distribution
    const hourlyStats = await prisma.usageLog.groupBy({
      by: ['timestamp'],
      where: {
        timestamp: { gte: twentyFourHoursAgo }
      },
      _count: {
        id: true
      }
    })

    // Calculate requests per hour
    const requestsPerHour = usageStats._count.id / 24

    return {
      last24Hours: {
        totalRequests: usageStats._count.id,
        totalTokens: usageStats._sum.totalTokens || 0,
        totalCost: parseFloat((usageStats._sum.cost || 0).toFixed(2)),
        avgCostPerRequest: usageStats._avg.cost ? parseFloat(usageStats._avg.cost.toFixed(4)) : 0,
        requestsPerHour: Math.round(requestsPerHour)
      },
      memory: {
        // Note: In Node.js, we can get some basic memory stats
        usage: process.memoryUsage(),
        formatted: {
          heapUsed: `${(process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2)} MB`,
          heapTotal: `${(process.memoryUsage().heapTotal / 1024 / 1024).toFixed(2)} MB`,
          rss: `${(process.memoryUsage().rss / 1024 / 1024).toFixed(2)} MB`
        }
      },
      uptime: {
        seconds: process.uptime(),
        formatted: formatUptime(process.uptime())
      }
    }
  } catch (error) {
    console.error('Error getting performance metrics:', error)
    return null
  }
}

// Helper functions
function getProviderDisplayName(provider: string): string {
  const names: Record<string, string> = {
    openai: 'OpenAI',
    anthropic: 'Claude (Anthropic)',
    google: 'Gemini (Google)',
    grok: 'Grok (X.AI)',
    perplexity: 'Perplexity',
    cohere: 'Cohere',
    mistral: 'Mistral AI'
  }
  return names[provider.toLowerCase()] || provider
}

function formatUptime(seconds: number): string {
  const days = Math.floor(seconds / 86400)
  const hours = Math.floor((seconds % 86400) / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)

  const parts = []
  if (days > 0) parts.push(`${days}d`)
  if (hours > 0) parts.push(`${hours}h`)
  if (minutes > 0) parts.push(`${minutes}m`)

  return parts.length > 0 ? parts.join(' ') : '< 1m'
}
