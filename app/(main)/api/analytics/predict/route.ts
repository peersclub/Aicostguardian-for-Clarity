import { NextRequest, NextResponse } from 'next/server'
import { withAuth } from '@/lib/api/with-auth'
import { costPredictionService } from '@/lib/analytics/cost-prediction.service'
import { userService } from '@/lib/core/user.service'
import { cacheService } from '@/lib/cache/cache-service'

// Force dynamic rendering for this route
export const dynamic = 'force-dynamic'

export const POST = withAuth<any>(async (request: NextRequest, session: any) => {
  try {

    // Get user with organization
    const user = await userService.ensureUser({
      email: session.user.email,
      name: session.user.name,
      image: session.user.image
    })

    const body = await request.json()
    const {
      period = 'monthly',
      lookbackDays = 30
    } = body

    // Try to get from cache first
    const cacheKey = cacheService.keys.prediction(user.id, `${period}:${lookbackDays}`)
    const cached = await cacheService.get(cacheKey)

    if (cached) {
      console.log('✨ Serving cached prediction (hit rate:', `${cacheService.getStats().hitRate.toFixed(1)}%)`)
      return NextResponse.json(cached)
    }

    // Get cost prediction
    const prediction = await costPredictionService.predictCosts({
      userId: user.id,
      organizationId: user.organizationId || undefined,
      period: period as 'daily' | 'weekly' | 'monthly',
      lookbackDays
    })

    // Get prediction accuracy
    const accuracy = await costPredictionService.getPredictionAccuracy(
      user.id,
      user.organizationId || undefined
    )

    const response = {
      success: true,
      prediction,
      accuracy,
      metadata: {
        period,
        lookbackDays,
        generatedAt: new Date().toISOString()
      }
    }

    // Cache the result (medium TTL - 5 minutes)
    await cacheService.set(cacheKey, response, {
      strategy: 'medium',
      tags: ['prediction', `user:${user.id}`, user.organizationId ? `org:${user.organizationId}` : ''].filter(Boolean)
    })

    return NextResponse.json(response)
  } catch (error: any) {
    console.error('Cost prediction error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to generate cost prediction' },
      { status: 500 }
    )
  }
})

export const GET = withAuth<any>(async (request: NextRequest, session: any) => {
  try {

    // Get user
    const user = await userService.ensureUser({
      email: session.user.email,
      name: session.user.name,
      image: session.user.image
    })

    // Try to get from cache first
    const cacheKey = cacheService.keys.prediction(user.id, 'all-periods')
    const cached = await cacheService.get(cacheKey)

    if (cached) {
      console.log('✨ Serving cached all-period predictions (hit rate:', `${cacheService.getStats().hitRate.toFixed(1)}%)`)
      return NextResponse.json(cached)
    }

    // Get prediction accuracy
    const accuracy = await costPredictionService.getPredictionAccuracy(
      user.id,
      user.organizationId || undefined
    )

    // Get latest predictions for all periods
    const predictions = await Promise.all([
      costPredictionService.predictCosts({
        userId: user.id,
        organizationId: user.organizationId || undefined,
        period: 'daily',
        lookbackDays: 7
      }),
      costPredictionService.predictCosts({
        userId: user.id,
        organizationId: user.organizationId || undefined,
        period: 'weekly',
        lookbackDays: 14
      }),
      costPredictionService.predictCosts({
        userId: user.id,
        organizationId: user.organizationId || undefined,
        period: 'monthly',
        lookbackDays: 30
      })
    ])

    const response = {
      success: true,
      predictions: {
        daily: predictions[0],
        weekly: predictions[1],
        monthly: predictions[2]
      },
      accuracy
    }

    // Cache the result (medium TTL - 5 minutes)
    await cacheService.set(cacheKey, response, {
      strategy: 'medium',
      tags: ['prediction', `user:${user.id}`, user.organizationId ? `org:${user.organizationId}` : ''].filter(Boolean)
    })

    return NextResponse.json(response)
  } catch (error: any) {
    console.error('Get predictions error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to get predictions' },
      { status: 500 }
    )
  }
})