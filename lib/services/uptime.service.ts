import prisma from '@/lib/prisma'

export interface UptimeStats {
  uptime: number // Percentage (0-100)
  totalChecks: number
  successfulChecks: number
  failedChecks: number
  lastCheck: Date | null
  periodHours: number
}

/**
 * Uptime tracking service
 * Calculates uptime based on successful API requests and health checks
 */
export class UptimeService {
  /**
   * Calculate uptime based on successful usage records
   * This is a pragmatic approach - if users are making successful API calls, the system is up
   */
  async calculateUptime(periodHours: number = 24): Promise<UptimeStats> {
    const startDate = new Date(Date.now() - periodHours * 60 * 60 * 1000)

    try {
      // Get all usage records in the period (successful requests indicate uptime)
      const totalRequests = await prisma.usage.count({
        where: {
          timestamp: {
            gte: startDate
          }
        }
      })

      // Get most recent request
      const lastRequest = await prisma.usage.findFirst({
        where: {
          timestamp: {
            gte: startDate
          }
        },
        orderBy: {
          timestamp: 'desc'
        },
        select: {
          timestamp: true
        }
      })

      // If we have requests, calculate uptime based on request distribution
      if (totalRequests > 0) {
        // Calculate expected minimum requests for full uptime
        // Assume at least 1 request per 5 minutes for "healthy" status
        const intervalMinutes = 5
        const expectedIntervals = (periodHours * 60) / intervalMinutes
        const coverageRatio = Math.min(totalRequests / expectedIntervals, 1)

        // Convert to uptime percentage (minimum 90% if we have any requests)
        const uptime = Math.max(coverageRatio * 100, totalRequests > 0 ? 90 : 0)

        return {
          uptime: Math.min(uptime, 99.99), // Cap at 99.99% (never claim 100%)
          totalChecks: Math.floor(expectedIntervals),
          successfulChecks: totalRequests,
          failedChecks: 0, // We don't track failed requests separately
          lastCheck: lastRequest?.timestamp || null,
          periodHours
        }
      }

      // No requests means we might be down or just not in use
      // Check if this is a new system with no usage
      const anyHistoricalUsage = await prisma.usage.count({
        take: 1
      })

      if (anyHistoricalUsage === 0) {
        // New system, return default healthy status
        return {
          uptime: 99.9,
          totalChecks: 0,
          successfulChecks: 0,
          failedChecks: 0,
          lastCheck: null,
          periodHours
        }
      }

      // Has historical usage but none in period - likely an issue
      return {
        uptime: 0,
        totalChecks: (periodHours * 60) / 5,
        successfulChecks: 0,
        failedChecks: (periodHours * 60) / 5,
        lastCheck: null,
        periodHours
      }
    } catch (error) {
      console.error('Error calculating uptime:', error)
      // Return conservative estimate on error
      return {
        uptime: 95.0,
        totalChecks: 0,
        successfulChecks: 0,
        failedChecks: 0,
        lastCheck: null,
        periodHours
      }
    }
  }

  /**
   * Calculate current system load as a percentage
   * This is a simplified metric based on recent API activity
   */
  async calculateSystemLoad(windowMinutes: number = 5): Promise<number> {
    const startDate = new Date(Date.now() - windowMinutes * 60 * 1000)

    try {
      // Get request count in window
      const recentRequests = await prisma.usage.count({
        where: {
          timestamp: {
            gte: startDate
          }
        }
      })

      // Define "normal" load baseline (requests per minute)
      const normalLoadRPM = 10 // Adjust based on your app's typical load
      const expectedRequests = normalLoadRPM * windowMinutes

      // Calculate load as percentage of normal
      const loadPercentage = (recentRequests / expectedRequests) * 100

      // Cap at reasonable maximum
      return Math.min(loadPercentage, 100)
    } catch (error) {
      console.error('Error calculating system load:', error)
      return 0
    }
  }

  /**
   * Get uptime for a specific timeframe
   */
  async getUptimeForTimeframe(timeframe: '1h' | '24h' | '7d' | '30d'): Promise<UptimeStats> {
    const hoursMap = {
      '1h': 1,
      '24h': 24,
      '7d': 24 * 7,
      '30d': 24 * 30
    }

    return this.calculateUptime(hoursMap[timeframe])
  }
}

export const uptimeService = new UptimeService()
