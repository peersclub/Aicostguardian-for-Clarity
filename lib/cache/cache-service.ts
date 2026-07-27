/**
 * Cache Service
 * High-level caching operations with intelligent TTL and invalidation
 */

import { redisClient } from './redis-client'

export type CacheStrategy = 'short' | 'medium' | 'long' | 'permanent'

export interface CacheOptions {
  ttl?: number // seconds
  strategy?: CacheStrategy
  tags?: string[] // For bulk invalidation
}

export interface CacheStats {
  hits: number
  misses: number
  sets: number
  invalidations: number
  hitRate: number
}

class CacheService {
  private stats: CacheStats = {
    hits: 0,
    misses: 0,
    sets: 0,
    invalidations: 0,
    hitRate: 0
  }

  // TTL strategies (in seconds)
  private readonly TTL_STRATEGIES = {
    short: 60,          // 1 minute - real-time data
    medium: 300,        // 5 minutes - frequently updated data
    long: 1800,         // 30 minutes - stable data
    permanent: 86400    // 24 hours - rarely changing data
  }

  /**
   * Get value from cache with automatic tracking
   */
  async get<T = any>(key: string): Promise<T | null> {
    const value = await redisClient.get<T>(key)

    if (value !== null) {
      this.stats.hits++
    } else {
      this.stats.misses++
    }

    this.updateHitRate()
    return value
  }

  /**
   * Set value in cache with options
   */
  async set(key: string, value: any, options?: CacheOptions): Promise<boolean> {
    const ttl = options?.ttl ||
                (options?.strategy ? this.TTL_STRATEGIES[options.strategy] : this.TTL_STRATEGIES.medium)

    const success = await redisClient.set(key, value, ttl)

    if (success) {
      this.stats.sets++

      // Store tags for bulk invalidation
      if (options?.tags && options.tags.length > 0) {
        await this.storeTags(key, options.tags)
      }
    }

    return success
  }

  /**
   * Get or compute value with caching
   */
  async getOrSet<T = any>(
    key: string,
    computeFn: () => Promise<T>,
    options?: CacheOptions
  ): Promise<T> {
    // Try to get from cache first
    const cached = await this.get<T>(key)
    if (cached !== null) {
      return cached
    }

    // Compute value
    const value = await computeFn()

    // Store in cache
    await this.set(key, value, options)

    return value
  }

  /**
   * Invalidate single key
   */
  async invalidate(key: string): Promise<boolean> {
    const success = await redisClient.del(key)
    if (success) {
      this.stats.invalidations++
    }
    return success
  }

  /**
   * Invalidate multiple keys
   */
  async invalidateMany(keys: string[]): Promise<boolean> {
    if (keys.length === 0) return true

    const success = await redisClient.del(keys)
    if (success) {
      this.stats.invalidations += keys.length
    }
    return success
  }

  /**
   * Invalidate by pattern
   */
  async invalidatePattern(pattern: string): Promise<number> {
    const keys = await redisClient.keys(pattern)
    if (keys.length === 0) return 0

    await this.invalidateMany(keys)
    return keys.length
  }

  /**
   * Invalidate by tags
   */
  async invalidateByTags(tags: string[]): Promise<number> {
    const allKeys = new Set<string>()

    for (const tag of tags) {
      const tagKey = this.getTagKey(tag)
      const keys = await redisClient.get<string[]>(tagKey)
      if (keys) {
        keys.forEach(key => allKeys.add(key))
      }
    }

    const keysArray = Array.from(allKeys)
    if (keysArray.length > 0) {
      await this.invalidateMany(keysArray)
    }

    return keysArray.length
  }

  /**
   * Warm cache with data
   */
  async warm(entries: Array<{ key: string; value: any; options?: CacheOptions }>): Promise<number> {
    let warmed = 0

    for (const entry of entries) {
      const success = await this.set(entry.key, entry.value, entry.options)
      if (success) warmed++
    }

    console.log(`🔥 Cache warmed: ${warmed}/${entries.length} entries`)
    return warmed
  }

  /**
   * Cache key generators for common patterns
   */
  keys = {
    user: (userId: string) => `user:${userId}`,
    userProfile: (userId: string) => `user:${userId}:profile`,
    userSettings: (userId: string) => `user:${userId}:settings`,

    organization: (orgId: string) => `org:${orgId}`,
    orgMembers: (orgId: string) => `org:${orgId}:members`,
    orgBudgets: (orgId: string) => `org:${orgId}:budgets`,
    orgDepartments: (orgId: string) => `org:${orgId}:departments`,

    dashboard: (userId: string, timeframe: string) => `dashboard:${userId}:${timeframe}`,
    dashboardOrg: (orgId: string, timeframe: string) => `dashboard:org:${orgId}:${timeframe}`,

    usage: (userId: string, period: string) => `usage:${userId}:${period}`,
    usageOrg: (orgId: string, period: string) => `usage:org:${orgId}:${period}`,

    analytics: (orgId: string, metric: string, period: string) =>
      `analytics:${orgId}:${metric}:${period}`,

    apiKeys: (userId: string) => `apikeys:${userId}`,

    notifications: (userId: string, filters: string) =>
      `notifications:${userId}:${filters}`,

    alerts: (orgId: string, filter: string) => `alerts:${orgId}:${filter}`,

    budget: (budgetId: string) => `budget:${budgetId}`,

    prediction: (userId: string, period: string) => `prediction:${userId}:${period}`
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return { ...this.stats }
  }

  /**
   * Reset statistics
   */
  resetStats() {
    this.stats = {
      hits: 0,
      misses: 0,
      sets: 0,
      invalidations: 0,
      hitRate: 0
    }
  }

  /**
   * Flush all cache
   */
  async flushAll(): Promise<boolean> {
    const success = await redisClient.flushall()
    if (success) {
      this.resetStats()
    }
    return success
  }

  /**
   * Get cache info
   */
  getInfo() {
    return {
      ...redisClient.getInfo(),
      stats: this.getStats()
    }
  }

  // Private helper methods
  private updateHitRate() {
    const total = this.stats.hits + this.stats.misses
    this.stats.hitRate = total > 0 ? (this.stats.hits / total) * 100 : 0
  }

  private getTagKey(tag: string): string {
    return `tag:${tag}`
  }

  private async storeTags(key: string, tags: string[]) {
    for (const tag of tags) {
      const tagKey = this.getTagKey(tag)
      const existing = await redisClient.get<string[]>(tagKey) || []

      if (!existing.includes(key)) {
        existing.push(key)
        await redisClient.set(tagKey, existing, 86400) // 24 hour TTL for tags
      }
    }
  }
}

// Singleton instance
export const cacheService = new CacheService()

/**
 * Cache decorators for common patterns
 */

/**
 * Decorator for caching function results
 */
export function Cached(keyGenerator: (...args: any[]) => string, options?: CacheOptions) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value

    descriptor.value = async function (...args: any[]) {
      const key = keyGenerator(...args)

      return await cacheService.getOrSet(
        key,
        () => originalMethod.apply(this, args),
        options
      )
    }

    return descriptor
  }
}

/**
 * Invalidation strategies
 */
export const InvalidationStrategies = {
  /**
   * Invalidate user-related caches
   */
  async user(userId: string) {
    return await cacheService.invalidatePattern(`user:${userId}:*`)
  },

  /**
   * Invalidate organization-related caches
   */
  async organization(orgId: string) {
    return await cacheService.invalidatePattern(`org:${orgId}:*`)
  },

  /**
   * Invalidate dashboard caches
   */
  async dashboard(userId: string) {
    return await cacheService.invalidatePattern(`dashboard:${userId}:*`)
  },

  /**
   * Invalidate usage caches
   */
  async usage(userId: string) {
    return await cacheService.invalidatePattern(`usage:${userId}:*`)
  },

  /**
   * Invalidate all analytics
   */
  async analytics(orgId: string) {
    return await cacheService.invalidatePattern(`analytics:${orgId}:*`)
  }
}
