import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api/with-auth'
import { queryLogger } from '@/lib/monitoring/query-logger'
import { getExplainAnalyzer } from '@/lib/monitoring/explain-analyzer'
import prisma from '@/lib/prisma'
import { z } from 'zod'

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'

const analyzeQuerySchema = z.object({
  query: z.string().min(1),
  compareWith: z.array(z.object({
    name: z.string(),
    query: z.string()
  })).optional()
})

/**
 * GET /api/monitoring/performance - Get query performance statistics
 */
export const GET = withAuth<any>(async (request: NextRequest, session: any) => {
  try {
    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      )
    }

    const { searchParams } = new URL(request.url)
    const view = searchParams.get('view') || 'stats' // 'stats' or 'slow-queries'
    const limit = parseInt(searchParams.get('limit') || '50')

    if (view === 'slow-queries') {
      const slowQueries = queryLogger.getSlowQueries(limit)
      return NextResponse.json({
        success: true,
        slowQueries,
        count: slowQueries.length
      })
    }

    // Default: return stats
    const stats = queryLogger.getStats()
    return NextResponse.json({
      success: true,
      stats,
      timestamp: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('Performance monitoring error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch performance data' },
      { status: 500 }
    )
  }
})

/**
 * POST /api/monitoring/performance - Analyze a specific query with EXPLAIN
 */
export const POST = withAuth<any>(async (request: NextRequest, session: any) => {
  try {
    // Check if user is admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user || (user.role !== 'ADMIN' && user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json(
        { error: 'Unauthorized - Admin access required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const validatedData = analyzeQuerySchema.parse(body)

    const analyzer = getExplainAnalyzer(prisma)

    if (validatedData.compareWith && validatedData.compareWith.length > 0) {
      // Compare multiple query strategies
      const comparison = await analyzer.compareQueries([
        { name: 'original', query: validatedData.query },
        ...validatedData.compareWith
      ])

      return NextResponse.json({
        success: true,
        comparison
      })
    } else {
      // Analyze single query
      const analysis = await analyzer.analyzeQuery(validatedData.query)

      return NextResponse.json({
        success: true,
        analysis
      })
    }

  } catch (error: any) {
    console.error('Query analysis error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to analyze query' },
      { status: 500 }
    )
  }
})

/**
 * PUT /api/monitoring/performance - Update monitoring configuration
 */
export const PUT = withAuth<any>(async (request: NextRequest, session: any) => {
  try {
    // Check if user is super admin
    const user = await prisma.user.findUnique({
      where: { email: session.user.email }
    })

    if (!user || user.role !== 'SUPER_ADMIN') {
      return NextResponse.json(
        { error: 'Unauthorized - Super admin access required' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const { slowQueryThreshold, maxLogsRetention, statsWindow } = body

    queryLogger.updateConfig({
      slowQueryThreshold,
      maxLogsRetention,
      statsWindow
    })

    return NextResponse.json({
      success: true,
      message: 'Monitoring configuration updated',
      config: {
        slowQueryThreshold,
        maxLogsRetention,
        statsWindow
      }
    })

  } catch (error: any) {
    console.error('Config update error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to update configuration' },
      { status: 500 }
    )
  }
})
