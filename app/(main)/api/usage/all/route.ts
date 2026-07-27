import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api/with-auth'
import { getUsageStats } from '@/lib/usage-tracker'
import { cacheService } from '@/lib/cache/cache-service'

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

export const GET = withAuth<any>(async (request: NextRequest, session: any) => {
  try {
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const dateRange = searchParams.get('dateRange') || '30d'

    // Try to get from cache first
    const cacheKey = cacheService.keys.usage(session.user.id, dateRange)
    const cached = await cacheService.get(cacheKey)

    if (cached) {
      console.log('✨ Serving cached usage stats (hit rate:', `${cacheService.getStats().hitRate.toFixed(1)}%)`)
      return NextResponse.json(cached)
    }

    // Get combined usage stats for all providers
    const allStats = getUsageStats(session.user.id)

    // Cache the result (short TTL - 1 minute for real-time data)
    await cacheService.set(cacheKey, allStats, {
      strategy: 'short',
      tags: ['usage', `user:${session.user.id}`]
    })

    return NextResponse.json(allStats)
  } catch (error) {
    console.error('All usage fetch error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch usage data' },
      { status: 500 }
    )
  }
})