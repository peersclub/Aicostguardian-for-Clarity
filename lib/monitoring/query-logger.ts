/**
 * Slow Query Logger
 * Monitors and logs database queries exceeding performance thresholds
 */

import { PrismaClient } from '@prisma/client'

export interface QueryLog {
  query: string
  duration: number
  timestamp: Date
  operation: string
  model?: string
  userId?: string
  organizationId?: string
  stackTrace?: string
}

export interface QueryStats {
  totalQueries: number
  slowQueries: number
  averageDuration: number
  slowestQuery: QueryLog | null
  queriesByModel: Record<string, number>
  slowQueriesByModel: Record<string, number>
}

class QueryLogger {
  private queryLogs: QueryLog[] = []
  private slowQueryThreshold: number // milliseconds
  private maxLogsRetention: number
  private statsWindow: number // milliseconds

  constructor(options?: {
    slowQueryThreshold?: number
    maxLogsRetention?: number
    statsWindow?: number
  }) {
    this.slowQueryThreshold = options?.slowQueryThreshold || 1000 // 1 second default
    this.maxLogsRetention = options?.maxLogsRetention || 1000 // Keep last 1000 queries
    this.statsWindow = options?.statsWindow || 60000 * 60 // 1 hour default
  }

  /**
   * Log a query execution
   */
  logQuery(log: QueryLog) {
    this.queryLogs.push(log)

    // Trim old logs to prevent memory issues
    if (this.queryLogs.length > this.maxLogsRetention) {
      this.queryLogs = this.queryLogs.slice(-this.maxLogsRetention)
    }

    // Log slow queries to console
    if (log.duration >= this.slowQueryThreshold) {
      console.warn(`🐌 Slow Query Detected (${log.duration}ms):`, {
        operation: log.operation,
        model: log.model,
        query: log.query.substring(0, 200), // Truncate for readability
        userId: log.userId,
        organizationId: log.organizationId
      })

      // Optional: Send alert if critically slow
      if (log.duration >= this.slowQueryThreshold * 3) {
        console.error(`🚨 CRITICAL Slow Query (${log.duration}ms):`, {
          operation: log.operation,
          model: log.model,
          userId: log.userId
        })
      }
    }
  }

  /**
   * Get statistics for queries within the stats window
   */
  getStats(): QueryStats {
    const windowStart = Date.now() - this.statsWindow
    const recentQueries = this.queryLogs.filter(
      log => log.timestamp.getTime() >= windowStart
    )

    const slowQueries = recentQueries.filter(
      log => log.duration >= this.slowQueryThreshold
    )

    const totalDuration = recentQueries.reduce((sum, log) => sum + log.duration, 0)
    const averageDuration = recentQueries.length > 0
      ? totalDuration / recentQueries.length
      : 0

    const slowestQuery = recentQueries.reduce<QueryLog | null>((slowest, log) => {
      if (!slowest || log.duration > slowest.duration) return log
      return slowest
    }, null)

    // Group by model
    const queriesByModel: Record<string, number> = {}
    const slowQueriesByModel: Record<string, number> = {}

    recentQueries.forEach(log => {
      const model = log.model || 'unknown'
      queriesByModel[model] = (queriesByModel[model] || 0) + 1

      if (log.duration >= this.slowQueryThreshold) {
        slowQueriesByModel[model] = (slowQueriesByModel[model] || 0) + 1
      }
    })

    return {
      totalQueries: recentQueries.length,
      slowQueries: slowQueries.length,
      averageDuration: Math.round(averageDuration),
      slowestQuery,
      queriesByModel,
      slowQueriesByModel
    }
  }

  /**
   * Get slow queries within the stats window
   */
  getSlowQueries(limit: number = 50): QueryLog[] {
    const windowStart = Date.now() - this.statsWindow
    return this.queryLogs
      .filter(log =>
        log.timestamp.getTime() >= windowStart &&
        log.duration >= this.slowQueryThreshold
      )
      .sort((a, b) => b.duration - a.duration)
      .slice(0, limit)
  }

  /**
   * Clear all logs (useful for testing)
   */
  clearLogs() {
    this.queryLogs = []
  }

  /**
   * Update configuration
   */
  updateConfig(options: {
    slowQueryThreshold?: number
    maxLogsRetention?: number
    statsWindow?: number
  }) {
    if (options.slowQueryThreshold !== undefined) {
      this.slowQueryThreshold = options.slowQueryThreshold
    }
    if (options.maxLogsRetention !== undefined) {
      this.maxLogsRetention = options.maxLogsRetention
    }
    if (options.statsWindow !== undefined) {
      this.statsWindow = options.statsWindow
    }
  }
}

// Singleton instance
export const queryLogger = new QueryLogger({
  slowQueryThreshold: parseInt(process.env.SLOW_QUERY_THRESHOLD || '1000'),
  maxLogsRetention: parseInt(process.env.MAX_QUERY_LOGS || '1000'),
  statsWindow: parseInt(process.env.QUERY_STATS_WINDOW || String(60000 * 60))
})

/**
 * Create a Prisma client with query logging middleware
 */
export function createMonitoredPrismaClient() {
  const prisma = new PrismaClient({
    log: [
      { level: 'query', emit: 'event' },
      { level: 'error', emit: 'stdout' },
      { level: 'warn', emit: 'stdout' }
    ]
  })

  // Attach query event listener
  prisma.$on('query' as any, (e: any) => {
    queryLogger.logQuery({
      query: e.query,
      duration: e.duration,
      timestamp: new Date(),
      operation: extractOperation(e.query),
      model: extractModel(e.query)
    })
  })

  return prisma
}

/**
 * Extract operation type from SQL query
 */
function extractOperation(query: string): string {
  const match = query.match(/^(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)/i)
  return match ? match[1].toUpperCase() : 'UNKNOWN'
}

/**
 * Extract model/table name from SQL query
 */
function extractModel(query: string): string | undefined {
  // Try to extract table name from common SQL patterns
  const patterns = [
    /FROM\s+"?(\w+)"?/i,
    /INTO\s+"?(\w+)"?/i,
    /UPDATE\s+"?(\w+)"?/i,
    /TABLE\s+"?(\w+)"?/i
  ]

  for (const pattern of patterns) {
    const match = query.match(pattern)
    if (match) return match[1]
  }

  return undefined
}
