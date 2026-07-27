import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth-config'
import prisma from '@/lib/prisma'

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

// CO2 emission rates per 1000 tokens (grams) - approximate values
const CO2_PER_TOKEN: Record<string, number> = {
  'gpt-4': 0.0008,
  'gpt-4-turbo': 0.0006,
  'gpt-4o': 0.0005,
  'gpt-4o-mini': 0.0003,
  'gpt-3.5-turbo': 0.0002,
  'claude-3-opus': 0.0006,
  'claude-3-sonnet': 0.0003,
  'claude-3-haiku': 0.0001,
  'claude-3.5-sonnet': 0.0004,
  'gemini-pro': 0.0002,
  'gemini-1.5-pro': 0.0003,
  'gemini-1.5-flash': 0.0001,
  'llama-3': 0.00015,
  'mistral-7b': 0.00015,
  'grok-1': 0.0005,
  'grok-2': 0.0007,
  'default': 0.0003
}

// Calculate CO2 emissions for a usage record
function calculateCo2(model: string, totalTokens: number): number {
  const rate = CO2_PER_TOKEN[model] || CO2_PER_TOKEN['default']
  return totalTokens * rate
}

// Calculate energy consumption from CO2 (kWh)
function calculateEnergy(co2Grams: number): number {
  return co2Grams * 0.0022
}

export async function GET(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const days = parseInt(searchParams.get('days') || '30')
    const providerFilter = searchParams.get('provider')
    const modelFilter = searchParams.get('model')

    // Get user with organization
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { id: true, organizationId: true }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Calculate date range
    const now = new Date()
    const startDate = new Date(now)
    startDate.setDate(startDate.getDate() - days)

    // Pre-fill byDay with all dates in range to ensure continuous timeline
    const dateMap: Record<string, any> = {}
    const iteratorDate = new Date(startDate)
    const endDate = new Date(now)

    while (iteratorDate <= endDate) {
      const dayKey = iteratorDate.toISOString().split('T')[0]
      dateMap[dayKey] = {
        requests: 0,
        tokens: 0,
        cost: 0,
        co2: 0,
        energy: 0
      }
      iteratorDate.setDate(iteratorDate.getDate() + 1)
    }

    // Build the query filter
    const whereClause: any = {
      timestamp: {
        gte: startDate,
        lte: now
      }
    }

    // Use organization ID if available, otherwise user ID
    if (user.organizationId) {
      whereClause.organizationId = user.organizationId
    } else {
      whereClause.userId = user.id
    }

    // Apply provider filter
    if (providerFilter && providerFilter !== 'all') {
      whereClause.provider = providerFilter
    }

    // Apply model filter
    if (modelFilter && modelFilter !== 'all') {
      whereClause.model = modelFilter
    }

    // Fetch real usage data from database
    const usageLogs = await prisma.usageLog.findMany({
      where: whereClause,
      orderBy: { timestamp: 'desc' },
      take: 1000 // Limit for performance
    })

    // Transform database records to API response format
    const usage = usageLogs.map(log => {
      const metadata = (log.metadata ?? {}) as Record<string, any>
      const co2Emissions = log.co2EmissionsGrams || calculateCo2(log.model, log.totalTokens)
      const energyConsumption = log.energyConsumptionKwh || calculateEnergy(co2Emissions)

      return {
        id: log.id,
        provider: log.provider,
        model: log.model,
        inputTokens: log.promptTokens,
        outputTokens: log.completionTokens,
        totalTokens: log.totalTokens,
        cost: log.cost,
        co2Emissions: parseFloat(co2Emissions.toFixed(3)),
        energyConsumption: parseFloat(energyConsumption.toFixed(4)),
        timestamp: log.timestamp.toISOString(),
        endpoint: metadata.endpoint || '',
        statusCode: 200,
        latency: metadata.latency || 0
      }
    })

    // Calculate summary statistics
    const summary = {
      totalRequests: usage.length,
      totalTokens: usage.reduce((acc, u) => acc + u.totalTokens, 0),
      totalCost: usage.reduce((acc, u) => acc + u.cost, 0),
      totalCo2: usage.reduce((acc, u) => acc + u.co2Emissions, 0),
      totalEnergy: usage.reduce((acc, u) => acc + u.energyConsumption, 0),
      averageLatency: usage.length > 0
        ? Math.round(usage.reduce((acc, u) => acc + u.latency, 0) / usage.length)
        : 0,
      byProvider: {} as Record<string, any>,
      byModel: {} as Record<string, any>,
      byDay: dateMap, // Use pre-filled map
      byMonth: {} as Record<string, any>
    }

    // Group by provider, model, day, and month
    usage.forEach(u => {
      // Group by provider
      if (!summary.byProvider[u.provider]) {
        summary.byProvider[u.provider] = {
          requests: 0,
          tokens: 0,
          cost: 0,
          co2: 0,
          energy: 0
        }
      }
      summary.byProvider[u.provider].requests++
      summary.byProvider[u.provider].tokens += u.totalTokens
      summary.byProvider[u.provider].cost += u.cost
      summary.byProvider[u.provider].co2 += u.co2Emissions
      summary.byProvider[u.provider].energy += u.energyConsumption

      // Group by model
      if (!summary.byModel[u.model]) {
        summary.byModel[u.model] = {
          requests: 0,
          tokens: 0,
          cost: 0,
          co2: 0,
          energy: 0
        }
      }
      summary.byModel[u.model].requests++
      summary.byModel[u.model].tokens += u.totalTokens
      summary.byModel[u.model].cost += u.cost
      summary.byModel[u.model].co2 += u.co2Emissions
      summary.byModel[u.model].energy += u.energyConsumption

      // Group by day
      const day = u.timestamp.split('T')[0]
      if (!summary.byDay[day]) {
        summary.byDay[day] = {
          requests: 0,
          tokens: 0,
          cost: 0,
          co2: 0,
          energy: 0
        }
      }
      summary.byDay[day].requests++
      summary.byDay[day].tokens += u.totalTokens
      summary.byDay[day].cost += u.cost
      summary.byDay[day].co2 += u.co2Emissions
      summary.byDay[day].energy += u.energyConsumption

      // Group by month
      const month = u.timestamp.substring(0, 7)
      if (!summary.byMonth[month]) {
        summary.byMonth[month] = {
          requests: 0,
          tokens: 0,
          cost: 0,
          co2: 0,
          energy: 0
        }
      }
      summary.byMonth[month].requests++
      summary.byMonth[month].tokens += u.totalTokens
      summary.byMonth[month].cost += u.cost
      summary.byMonth[month].co2 += u.co2Emissions
      summary.byMonth[month].energy += u.energyConsumption
    })

    // Round values for cleaner output
    summary.totalCost = parseFloat(summary.totalCost.toFixed(6))
    summary.totalCo2 = parseFloat(summary.totalCo2.toFixed(3))
    summary.totalEnergy = parseFloat(summary.totalEnergy.toFixed(4))

    Object.keys(summary.byProvider).forEach(p => {
      summary.byProvider[p].cost = parseFloat((summary.byProvider[p].cost || 0).toFixed(6))
      summary.byProvider[p].co2 = parseFloat((summary.byProvider[p].co2 || 0).toFixed(3))
      summary.byProvider[p].energy = parseFloat((summary.byProvider[p].energy || 0).toFixed(4))
    })
    Object.keys(summary.byModel).forEach(m => {
      summary.byModel[m].cost = parseFloat((summary.byModel[m].cost || 0).toFixed(6))
      summary.byModel[m].co2 = parseFloat((summary.byModel[m].co2 || 0).toFixed(3))
      summary.byModel[m].energy = parseFloat((summary.byModel[m].energy || 0).toFixed(4))
    })
    Object.keys(summary.byDay).forEach(d => {
      summary.byDay[d].cost = parseFloat((summary.byDay[d].cost || 0).toFixed(6))
      summary.byDay[d].co2 = parseFloat((summary.byDay[d].co2 || 0).toFixed(3))
      summary.byDay[d].energy = parseFloat((summary.byDay[d].energy || 0).toFixed(4))
    })
    Object.keys(summary.byMonth).forEach(m => {
      summary.byMonth[m].cost = parseFloat((summary.byMonth[m].cost || 0).toFixed(6))
      summary.byMonth[m].co2 = parseFloat((summary.byMonth[m].co2 || 0).toFixed(3))
      summary.byMonth[m].energy = parseFloat((summary.byMonth[m].energy || 0).toFixed(4))
    })

    return NextResponse.json({
      usage: usage.slice(0, 100), // Return first 100 records for performance
      summary,
      totalRecords: usage.length
    })
  } catch (error) {
    console.error('Error fetching usage data:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

// Track new usage (for production implementation)
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions)

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { provider, model, inputTokens, outputTokens, cost, endpoint, latency } = body

    if (!provider || !model) {
      return NextResponse.json({ error: 'Provider and model are required' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // In production, you would save this to the database
    // For now, just return success
    const usage = {
      id: `usage-${Date.now()}`,
      userId: user.id,
      organizationId: user.organizationId,
      provider,
      model,
      inputTokens: inputTokens || 0,
      outputTokens: outputTokens || 0,
      totalTokens: (inputTokens || 0) + (outputTokens || 0),
      cost: cost || 0,
      endpoint: endpoint || '',
      latency: latency || 0,
      timestamp: new Date().toISOString()
    }

    // In production: await prisma.usage.create({ data: usage })

    return NextResponse.json({ message: 'Usage tracked', usage })
  } catch (error) {
    console.error('Error tracking usage:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}