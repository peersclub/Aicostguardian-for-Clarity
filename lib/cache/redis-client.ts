/**
 * Redis Client Configuration
 * Provides connection pooling and error handling for Redis
 */

import { Redis } from '@upstash/redis'

export interface RedisConfig {
  url?: string
  token?: string
  enableAutoPipelining?: boolean
  enableOfflineQueue?: boolean
}

class RedisClient {
  private client: Redis | null = null
  private isConfigured: boolean = false
  private useInMemoryFallback: boolean = false
  private inMemoryCache: Map<string, { value: any; expiresAt: number }> = new Map()

  constructor() {
    this.initializeClient()
  }

  /**
   * Initialize Redis client with Upstash configuration
   */
  private initializeClient() {
    const url = process.env.REDIS_URL || process.env.UPSTASH_REDIS_REST_URL
    const token = process.env.REDIS_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN

    if (url && token) {
      try {
        this.client = new Redis({
          url,
          token,
          enableAutoPipelining: true
        })
        this.isConfigured = true
        console.log('✅ Redis client initialized successfully')
      } catch (error) {
        console.error('❌ Redis initialization error:', error)
        this.enableInMemoryFallback()
      }
    } else {
      console.warn('⚠️  Redis not configured - using in-memory cache fallback')
      this.enableInMemoryFallback()
    }
  }

  /**
   * Enable in-memory cache as fallback
   */
  private enableInMemoryFallback() {
    this.useInMemoryFallback = true
    this.isConfigured = false

    // Clean up expired entries every 5 minutes
    setInterval(() => {
      const now = Date.now()
      for (const [key, entry] of Array.from(this.inMemoryCache.entries())) {
        if (entry.expiresAt < now) {
          this.inMemoryCache.delete(key)
        }
      }
    }, 5 * 60 * 1000)
  }

  /**
   * Get value from cache
   */
  async get<T = any>(key: string): Promise<T | null> {
    try {
      if (this.useInMemoryFallback) {
        return this.inMemoryGet<T>(key)
      }

      if (!this.client) return null

      const value = await this.client.get<T>(key)
      return value
    } catch (error) {
      console.error('Redis GET error:', error)
      return null
    }
  }

  /**
   * Set value in cache with TTL
   */
  async set(key: string, value: any, ttlSeconds?: number): Promise<boolean> {
    try {
      if (this.useInMemoryFallback) {
        return this.inMemorySet(key, value, ttlSeconds)
      }

      if (!this.client) return false

      if (ttlSeconds) {
        await this.client.setex(key, ttlSeconds, JSON.stringify(value))
      } else {
        await this.client.set(key, JSON.stringify(value))
      }

      return true
    } catch (error) {
      console.error('Redis SET error:', error)
      return false
    }
  }

  /**
   * Delete value from cache
   */
  async del(key: string | string[]): Promise<boolean> {
    try {
      if (this.useInMemoryFallback) {
        return this.inMemoryDel(key)
      }

      if (!this.client) return false

      if (Array.isArray(key)) {
        await this.client.del(...key)
      } else {
        await this.client.del(key)
      }

      return true
    } catch (error) {
      console.error('Redis DEL error:', error)
      return false
    }
  }

  /**
   * Check if key exists
   */
  async exists(key: string): Promise<boolean> {
    try {
      if (this.useInMemoryFallback) {
        const entry = this.inMemoryCache.get(key)
        if (!entry) return false
        if (entry.expiresAt < Date.now()) {
          this.inMemoryCache.delete(key)
          return false
        }
        return true
      }

      if (!this.client) return false

      const exists = await this.client.exists(key)
      return exists > 0
    } catch (error) {
      console.error('Redis EXISTS error:', error)
      return false
    }
  }

  /**
   * Get multiple values at once
   */
  async mget<T = any>(keys: string[]): Promise<(T | null)[]> {
    try {
      if (this.useInMemoryFallback) {
        return keys.map(key => this.inMemoryGet<T>(key))
      }

      if (!this.client) return keys.map(() => null)

      const values = await this.client.mget<T[]>(...keys)
      return values
    } catch (error) {
      console.error('Redis MGET error:', error)
      return keys.map(() => null)
    }
  }

  /**
   * Set multiple values at once
   */
  async mset(entries: Record<string, any>): Promise<boolean> {
    try {
      if (this.useInMemoryFallback) {
        for (const [key, value] of Object.entries(entries)) {
          this.inMemorySet(key, value)
        }
        return true
      }

      if (!this.client) return false

      // Convert values to JSON strings
      const stringified: Record<string, string> = {}
      for (const [key, value] of Object.entries(entries)) {
        stringified[key] = JSON.stringify(value)
      }

      await this.client.mset(stringified)
      return true
    } catch (error) {
      console.error('Redis MSET error:', error)
      return false
    }
  }

  /**
   * Increment value
   */
  async incr(key: string): Promise<number> {
    try {
      if (this.useInMemoryFallback) {
        const current = this.inMemoryGet<number>(key) || 0
        const newValue = current + 1
        this.inMemorySet(key, newValue)
        return newValue
      }

      if (!this.client) return 0

      return await this.client.incr(key)
    } catch (error) {
      console.error('Redis INCR error:', error)
      return 0
    }
  }

  /**
   * Get keys matching pattern
   */
  async keys(pattern: string): Promise<string[]> {
    try {
      if (this.useInMemoryFallback) {
        const regex = new RegExp(pattern.replace('*', '.*'))
        return Array.from(this.inMemoryCache.keys()).filter(key => regex.test(key))
      }

      if (!this.client) return []

      const keys = await this.client.keys(pattern)
      return keys
    } catch (error) {
      console.error('Redis KEYS error:', error)
      return []
    }
  }

  /**
   * Flush all cache
   */
  async flushall(): Promise<boolean> {
    try {
      if (this.useInMemoryFallback) {
        this.inMemoryCache.clear()
        return true
      }

      if (!this.client) return false

      await this.client.flushall()
      return true
    } catch (error) {
      console.error('Redis FLUSHALL error:', error)
      return false
    }
  }

  /**
   * Get cache info
   */
  getInfo(): { configured: boolean; fallback: boolean; cacheSize: number } {
    return {
      configured: this.isConfigured,
      fallback: this.useInMemoryFallback,
      cacheSize: this.inMemoryCache.size
    }
  }

  // In-memory cache methods
  private inMemoryGet<T>(key: string): T | null {
    const entry = this.inMemoryCache.get(key)
    if (!entry) return null

    if (entry.expiresAt < Date.now()) {
      this.inMemoryCache.delete(key)
      return null
    }

    return entry.value as T
  }

  private inMemorySet(key: string, value: any, ttlSeconds?: number): boolean {
    const expiresAt = ttlSeconds
      ? Date.now() + ttlSeconds * 1000
      : Date.now() + 24 * 60 * 60 * 1000 // 24 hours default

    this.inMemoryCache.set(key, { value, expiresAt })
    return true
  }

  private inMemoryDel(key: string | string[]): boolean {
    if (Array.isArray(key)) {
      key.forEach(k => this.inMemoryCache.delete(k))
    } else {
      this.inMemoryCache.delete(key)
    }
    return true
  }
}

// Singleton instance
export const redisClient = new RedisClient()
