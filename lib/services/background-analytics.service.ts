import { executiveMetricsService } from './executive-metrics.service'
import { predictiveAnalyticsService } from './predictive-analytics.service'
import { cache } from '../cache'
import { prisma } from '../prisma'

/**
 * Background Analytics Service
 *
 * Pre-computes expensive analytics operations in the background to avoid
 * blocking API requests. Results are cached for immediate retrieval.
 *
 * Architecture:
 * - Runs analytics computation every 10 minutes
 * - Stores results in cache with 15-minute TTL
 * - Dashboard API reads from cache (always fast)
 * - Falls back to real-time computation for cache misses
 */
export class BackgroundAnalyticsService {
  private isRunning = false
  private intervalId: NodeJS.Timeout | null = null
  private computeInterval = 10 * 60 * 1000 // 10 minutes

  /**
   * Start the background analytics processor
   */
  start() {
    if (this.isRunning) {
      console.log('⚠️  Background analytics already running')
      return
    }

    this.isRunning = true
    console.log('🚀 Starting background analytics processor...')

    // Run immediately on startup
    this.processAllOrganizations().catch(err => {
      console.error('❌ Initial analytics processing failed:', err)
    })

    // Then run every 10 minutes
    this.intervalId = setInterval(() => {
      this.processAllOrganizations().catch(err => {
        console.error('❌ Background analytics processing failed:', err)
      })
    }, this.computeInterval)

    console.log(`✅ Background analytics running every ${this.computeInterval / 60000} minutes`)
  }

  /**
   * Stop the background processor
   */
  stop() {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
    this.isRunning = false
    console.log('⏹️  Background analytics stopped')
  }

  /**
   * Process analytics for all active organizations
   */
  private async processAllOrganizations() {
    console.log('📊 Processing analytics for all organizations...')
    const startTime = Date.now()

    try {
      // Get all active organizations
      const organizations = await prisma.organization.findMany({
        where: {
          // Only process orgs with recent activity (last 7 days)
          users: {
            some: {
              usage: {
                some: {
                  timestamp: {
                    gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
                  }
                }
              }
            }
          }
        },
        select: { id: true, name: true }
      })

      console.log(`📈 Found ${organizations.length} active organizations to process`)

      // Process each organization (with concurrency limit)
      const BATCH_SIZE = 5
      for (let i = 0; i < organizations.length; i += BATCH_SIZE) {
        const batch = organizations.slice(i, i + BATCH_SIZE)
        await Promise.all(
          batch.map(org => this.computeOrganizationAnalytics(org.id))
        )
      }

      const duration = Date.now() - startTime
      console.log(`✅ Analytics processing complete in ${duration}ms (${organizations.length} orgs)`)

    } catch (error) {
      console.error('❌ Error processing organizations:', error)
    }
  }

  /**
   * Compute and cache analytics for a specific organization
   */
  async computeOrganizationAnalytics(organizationId: string): Promise<void> {
    const cacheKey = `analytics:precomputed:${organizationId}`

    try {
      console.log(`  → Computing analytics for org: ${organizationId}`)

      // Run all expensive analytics operations in parallel
      const [
        calculatedMetrics,
        performanceMetrics,
        forecasts,
        patterns,
        optimizations
      ] = await Promise.all([
        executiveMetricsService.calculateExecutiveMetrics(organizationId),
        executiveMetricsService.getPerformanceMetrics(organizationId),
        predictiveAnalyticsService.generateCostForecast(organizationId, 30),
        predictiveAnalyticsService.detectPatterns(organizationId, 30),
        predictiveAnalyticsService.generateOptimizationRecommendations(organizationId)
      ])

      // Store in cache with 15-minute TTL
      const analyticsData = {
        organizationId,
        timestamp: new Date().toISOString(),
        calculatedMetrics,
        performanceMetrics,
        forecasts,
        patterns,
        optimizations
      }

      cache.set(cacheKey, analyticsData, 900) // 15 minutes
      console.log(`  ✓ Analytics cached for org: ${organizationId}`)

    } catch (error) {
      console.error(`  ✗ Failed to compute analytics for org ${organizationId}:`, error)
    }
  }

  /**
   * Get pre-computed analytics from cache
   * Returns null if not available (cache miss)
   */
  async getPrecomputedAnalytics(organizationId: string) {
    const cacheKey = `analytics:precomputed:${organizationId}`
    return cache.get(cacheKey)
  }

  /**
   * Trigger immediate analytics computation for an organization
   * (useful for new organizations or manual refresh)
   */
  async triggerRefresh(organizationId: string): Promise<void> {
    console.log(`🔄 Triggering immediate refresh for org: ${organizationId}`)
    await this.computeOrganizationAnalytics(organizationId)
  }

  /**
   * Get analytics (from cache or compute on-demand)
   */
  async getAnalytics(organizationId: string) {
    // Try cache first
    let analytics = await this.getPrecomputedAnalytics(organizationId)

    if (analytics) {
      console.log(`✨ Serving pre-computed analytics for org: ${organizationId}`)
      return analytics
    }

    // Cache miss - compute on-demand and trigger background refresh
    console.log(`⚠️  Cache miss for org ${organizationId} - computing on-demand`)

    // Trigger async background refresh (don't await)
    this.triggerRefresh(organizationId).catch(err => {
      console.error('Background refresh failed:', err)
    })

    // Return null to let caller handle fallback
    return null
  }
}

// Export singleton instance
export const backgroundAnalyticsService = new BackgroundAnalyticsService()
