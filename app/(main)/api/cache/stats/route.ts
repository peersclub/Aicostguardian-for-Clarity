import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api/with-auth'
import { cacheService, InvalidationStrategies } from '@/lib/cache/cache-service'
import { redisClient } from '@/lib/cache/redis-client'
import prisma from '@/lib/prisma'
import { z } from 'zod'

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'

const invalidateSchema = z.object({
  type: z.enum(['user', 'organization', 'dashboard', 'usage', 'analytics', 'pattern', 'tags', 'all']),
  target: z.string().optional(), // userId, orgId, or pattern
  tags: z.array(z.string()).optional()
})

/**
 * GET /api/cache/stats - Get cache statistics and information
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

    // Get cache statistics
    const stats = cacheService.getStats()
    const info = cacheService.getInfo()

    return NextResponse.json({
      success: true,
      stats: {
        hits: stats.hits,
        misses: stats.misses,
        sets: stats.sets,
        invalidations: stats.invalidations,
        hitRate: stats.hitRate.toFixed(2) + '%',
        totalRequests: stats.hits + stats.misses
      },
      configuration: {
        configured: info.configured,
        fallback: info.fallback,
        backend: info.fallback ? 'in-memory' : 'redis',
        cacheSize: info.cacheSize
      },
      timestamp: new Date().toISOString()
    })

  } catch (error: any) {
    console.error('Cache stats error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to fetch cache statistics' },
      { status: 500 }
    )
  }
})

/**
 * POST /api/cache/stats - Invalidate cache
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
    const validatedData = invalidateSchema.parse(body)

    let invalidated = 0

    switch (validatedData.type) {
      case 'user':
        if (!validatedData.target) {
          return NextResponse.json(
            { error: 'User ID required for user invalidation' },
            { status: 400 }
          )
        }
        invalidated = await InvalidationStrategies.user(validatedData.target)
        break

      case 'organization':
        if (!validatedData.target) {
          return NextResponse.json(
            { error: 'Organization ID required for organization invalidation' },
            { status: 400 }
          )
        }
        invalidated = await InvalidationStrategies.organization(validatedData.target)
        break

      case 'dashboard':
        if (!validatedData.target) {
          return NextResponse.json(
            { error: 'User ID required for dashboard invalidation' },
            { status: 400 }
          )
        }
        invalidated = await InvalidationStrategies.dashboard(validatedData.target)
        break

      case 'usage':
        if (!validatedData.target) {
          return NextResponse.json(
            { error: 'User ID required for usage invalidation' },
            { status: 400 }
          )
        }
        invalidated = await InvalidationStrategies.usage(validatedData.target)
        break

      case 'analytics':
        if (!validatedData.target) {
          return NextResponse.json(
            { error: 'Organization ID required for analytics invalidation' },
            { status: 400 }
          )
        }
        invalidated = await InvalidationStrategies.analytics(validatedData.target)
        break

      case 'pattern':
        if (!validatedData.target) {
          return NextResponse.json(
            { error: 'Pattern required for pattern invalidation' },
            { status: 400 }
          )
        }
        invalidated = await cacheService.invalidatePattern(validatedData.target)
        break

      case 'tags':
        if (!validatedData.tags || validatedData.tags.length === 0) {
          return NextResponse.json(
            { error: 'Tags required for tag-based invalidation' },
            { status: 400 }
          )
        }
        invalidated = await cacheService.invalidateByTags(validatedData.tags)
        break

      case 'all':
        // Require super admin for flushing all cache
        if (user.role !== 'SUPER_ADMIN') {
          return NextResponse.json(
            { error: 'Super admin access required to flush all cache' },
            { status: 403 }
          )
        }
        const success = await cacheService.flushAll()
        return NextResponse.json({
          success,
          message: 'All cache flushed',
          invalidated: 'all'
        })

      default:
        return NextResponse.json(
          { error: 'Invalid invalidation type' },
          { status: 400 }
        )
    }

    return NextResponse.json({
      success: true,
      message: `Cache invalidated successfully`,
      type: validatedData.type,
      invalidated
    })

  } catch (error: any) {
    console.error('Cache invalidation error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: 'Invalid request data', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: error.message || 'Failed to invalidate cache' },
      { status: 500 }
    )
  }
})

/**
 * DELETE /api/cache/stats - Reset cache statistics
 */
export const DELETE = withAuth<any>(async (request: NextRequest, session: any) => {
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

    cacheService.resetStats()

    return NextResponse.json({
      success: true,
      message: 'Cache statistics reset successfully'
    })

  } catch (error: any) {
    console.error('Cache stats reset error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to reset cache statistics' },
      { status: 500 }
    )
  }
})
