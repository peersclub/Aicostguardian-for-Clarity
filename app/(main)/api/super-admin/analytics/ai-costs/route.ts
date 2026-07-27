import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering
export const dynamic = 'force-dynamic'

/**
 * AI Provider Cost Analytics API
 * Provides platform-wide AI usage and cost breakdown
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

    // Get date range (default: current month)
    const startOfMonth = new Date()
    startOfMonth.setDate(1)
    startOfMonth.setHours(0, 0, 0, 0)

    const thirtyDaysAgo = new Date()
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

    // Get all usage logs for current month
    const [
      usageLogs,
      organizations
    ] = await Promise.all([
      prisma.usageLog.findMany({
        where: {
          timestamp: {
            gte: startOfMonth
          }
        },
        select: {
          provider: true,
          model: true,
          cost: true,
          totalTokens: true,
          organizationId: true,
          timestamp: true
        }
      }),

      prisma.organization.findMany({
        where: {
          usageLogs: {
            some: {
              timestamp: {
                gte: startOfMonth
              }
            }
          }
        },
        select: {
          id: true,
          name: true,
          domain: true,
          subscription: true
        }
      })
    ])

    // Calculate overall platform stats
    const totalAICost = usageLogs.reduce((sum, log) => sum + log.cost, 0)
    const totalTokens = usageLogs.reduce((sum, log) => sum + log.totalTokens, 0)
    const totalRequests = usageLogs.length
    const avgCostPerRequest = totalRequests > 0 ? totalAICost / totalRequests : 0

    // Group by provider
    const providerMap = new Map<string, {
      cost: number
      tokens: number
      requests: number
      models: Map<string, { cost: number, requests: number }>
      orgs: Set<string>
    }>()

    usageLogs.forEach(log => {
      if (!providerMap.has(log.provider)) {
        providerMap.set(log.provider, {
          cost: 0,
          tokens: 0,
          requests: 0,
          models: new Map(),
          orgs: new Set()
        })
      }

      const provider = providerMap.get(log.provider)!
      provider.cost += log.cost
      provider.tokens += log.totalTokens
      provider.requests++
      provider.orgs.add(log.organizationId)

      // Track model usage
      if (!provider.models.has(log.model)) {
        provider.models.set(log.model, { cost: 0, requests: 0 })
      }
      const modelData = provider.models.get(log.model)!
      modelData.cost += log.cost
      modelData.requests++
    })

    // Format provider breakdown
    const providerBreakdown = Array.from(providerMap.entries())
      .map(([provider, data]) => {
        const percentage = totalAICost > 0 ? (data.cost / totalAICost) * 100 : 0
        const avgCostPerRequest = data.requests > 0 ? data.cost / data.requests : 0

        // Get top 3 models for this provider
        const topModels = Array.from(data.models.entries())
          .map(([model, modelData]) => ({
            model,
            cost: parseFloat(modelData.cost.toFixed(2)),
            percentage: data.cost > 0 ? (modelData.cost / data.cost) * 100 : 0,
            requests: modelData.requests
          }))
          .sort((a, b) => b.cost - a.cost)
          .slice(0, 3)

        return {
          provider,
          displayName: getProviderDisplayName(provider),
          totalCost: parseFloat(data.cost.toFixed(2)),
          percentage: parseFloat(percentage.toFixed(1)),
          totalTokens: data.tokens,
          requestCount: data.requests,
          avgCostPerRequest: parseFloat(avgCostPerRequest.toFixed(4)),
          uniqueOrgs: data.orgs.size,
          topModels
        }
      })
      .sort((a, b) => b.totalCost - a.totalCost)

    // Calculate cost trend (daily for last 30 days)
    const costByDate = new Map<string, { cost: number, requests: number }>()

    usageLogs.forEach(log => {
      const dateStr = log.timestamp.toISOString().split('T')[0]
      if (!costByDate.has(dateStr)) {
        costByDate.set(dateStr, { cost: 0, requests: 0 })
      }
      const dayData = costByDate.get(dateStr)!
      dayData.cost += log.cost
      dayData.requests++
    })

    const costTrend = Array.from(costByDate.entries())
      .map(([date, data]) => ({
        date,
        cost: parseFloat(data.cost.toFixed(2)),
        requests: data.requests
      }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-30)

    // Calculate per-organization costs
    const orgCostMap = new Map<string, {
      cost: number
      requests: number
      providers: Set<string>
      lastRequest: Date
    }>()

    usageLogs.forEach(log => {
      if (!orgCostMap.has(log.organizationId)) {
        orgCostMap.set(log.organizationId, {
          cost: 0,
          requests: 0,
          providers: new Set(),
          lastRequest: log.timestamp
        })
      }

      const orgData = orgCostMap.get(log.organizationId)!
      orgData.cost += log.cost
      orgData.requests++
      orgData.providers.add(log.provider)
      if (log.timestamp > orgData.lastRequest) {
        orgData.lastRequest = log.timestamp
      }
    })

    // Get previous month data for trend comparison
    const previousMonthStart = new Date(startOfMonth)
    previousMonthStart.setMonth(previousMonthStart.getMonth() - 1)

    const previousMonthLogs = await prisma.usageLog.findMany({
      where: {
        timestamp: {
          gte: previousMonthStart,
          lt: startOfMonth
        }
      },
      select: {
        cost: true,
        organizationId: true
      }
    })

    const previousMonthCosts = new Map<string, number>()
    previousMonthLogs.forEach(log => {
      const current = previousMonthCosts.get(log.organizationId) || 0
      previousMonthCosts.set(log.organizationId, current + log.cost)
    })

    // Calculate statistics for anomaly detection
    const orgCosts = Array.from(orgCostMap.values()).map(d => d.cost)
    const avgCost = orgCosts.reduce((sum, cost) => sum + cost, 0) / (orgCosts.length || 1)
    const stdDev = Math.sqrt(
      orgCosts.reduce((sum, cost) => sum + Math.pow(cost - avgCost, 2), 0) / (orgCosts.length || 1)
    )

    // Top spending organizations with anomaly detection
    const topSpendingOrgs = Array.from(orgCostMap.entries())
      .map(([orgId, data]) => {
        const org = organizations.find(o => o.id === orgId)
        if (!org) return null

        const previousCost = previousMonthCosts.get(orgId) || 0
        const costChange = previousCost > 0 ? ((data.cost - previousCost) / previousCost) * 100 : 0
        const isAnomaly = data.cost > avgCost + (2 * stdDev)

        return {
          id: org.id,
          name: org.name,
          domain: org.domain,
          subscription: org.subscription,
          aiCostThisMonth: parseFloat(data.cost.toFixed(2)),
          percentageOfTotal: totalAICost > 0 ? (data.cost / totalAICost) * 100 : 0,
          primaryProvider: Array.from(data.providers)[0] || 'unknown',
          requestCount: data.requests,
          avgCostPerRequest: data.requests > 0 ? data.cost / data.requests : 0,
          trend: costChange > 0 ? 'up' : costChange < 0 ? 'down' : 'stable',
          trendPercentage: parseFloat(Math.abs(costChange).toFixed(1)),
          isAnomaly,
          lastActivity: data.lastRequest.toISOString()
        }
      })
      .filter(org => org !== null)
      .sort((a, b) => b!.aiCostThisMonth - a!.aiCostThisMonth)
      .slice(0, 20)

    // Detect anomalies
    const anomalies = topSpendingOrgs
      .filter(org => org!.isAnomaly)
      .map(org => {
        const deviation = ((org!.aiCostThisMonth - avgCost) / avgCost) * 100
        const severity = deviation > 500 ? 'critical' :
                        deviation > 300 ? 'high' :
                        deviation > 150 ? 'medium' : 'low'

        return {
          organizationId: org!.id,
          organizationName: org!.name,
          currentCost: org!.aiCostThisMonth,
          averageCost: parseFloat(avgCost.toFixed(2)),
          deviation: parseFloat(deviation.toFixed(1)),
          severity,
          detectedAt: new Date().toISOString(),
          possibleCauses: generatePossibleCauses(org!, avgCost)
        }
      })

    // Calculate model efficiency
    const modelCostMap = new Map<string, {
      cost: number
      requests: number
      tokens: number
    }>()

    usageLogs.forEach(log => {
      if (!modelCostMap.has(log.model)) {
        modelCostMap.set(log.model, { cost: 0, requests: 0, tokens: 0 })
      }
      const modelData = modelCostMap.get(log.model)!
      modelData.cost += log.cost
      modelData.requests++
      modelData.tokens += log.totalTokens
    })

    const modelEfficiency = Array.from(modelCostMap.entries())
      .map(([model, data]) => {
        const avgCostPerRequest = data.requests > 0 ? data.cost / data.requests : 0
        const avgTokensPerRequest = data.requests > 0 ? data.tokens / data.requests : 0
        const costPerToken = data.tokens > 0 ? data.cost / data.tokens : 0

        // Classify efficiency
        let efficiency = 'optimal'
        if (avgCostPerRequest > 0.05) efficiency = 'expensive'
        else if (avgCostPerRequest > 0.02) efficiency = 'moderate'

        return {
          model,
          totalCost: parseFloat(data.cost.toFixed(2)),
          totalRequests: data.requests,
          avgCostPerRequest: parseFloat(avgCostPerRequest.toFixed(4)),
          avgTokensPerRequest: Math.round(avgTokensPerRequest),
          costPerToken: parseFloat(costPerToken.toFixed(6)),
          efficiency
        }
      })
      .sort((a, b) => b.totalCost - a.totalCost)
      .slice(0, 10)

    const response = {
      // Overall Platform Stats
      totalAICost: parseFloat(totalAICost.toFixed(2)),
      totalTokens,
      totalRequests,
      avgCostPerRequest: parseFloat(avgCostPerRequest.toFixed(4)),

      // Provider Breakdown
      providerBreakdown,

      // Cost Trend
      costTrend,

      // Top Spending Organizations
      topSpendingOrgs,

      // Anomalies
      anomalies,

      // Model Efficiency
      modelEfficiency
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Failed to fetch AI cost analytics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch AI cost analytics' },
      { status: 500 }
    )
  }
}

// Helper function to get friendly provider names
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

// Helper function to generate possible causes for anomalies
function generatePossibleCauses(org: any, avgCost: number): string[] {
  const causes: string[] = []

  if (org.requestCount > 10000) {
    causes.push(`High API usage (${org.requestCount.toLocaleString()} requests)`)
  }

  if (org.avgCostPerRequest > 0.05) {
    causes.push('Using expensive models (GPT-4, Claude Opus)')
  }

  if (org.trendPercentage > 200) {
    causes.push(`Dramatic cost increase (+${org.trendPercentage}% vs last month)`)
  }

  if (org.aiCostThisMonth > avgCost * 3) {
    causes.push('Possible API key sharing or misuse')
  }

  return causes.length > 0 ? causes : ['Unusual usage pattern detected']
}
