/**
 * AI Response Cache
 * 
 * Caches identical AI queries to reduce costs and latency.
 * Uses hash of prompt + model as cache key.
 * 
 * Usage:
 *   const cache = getResponseCache()
 *   const cacheKey = cache.generateKey(model, messages)
 *   
 *   const cached = cache.get(cacheKey)
 *   if (cached) return cached
 *   
 *   const response = await aiCall()
 *   cache.set(cacheKey, response)
 */

import { logger } from '@/lib/logger'
import { isEnabled } from '@/lib/feature-flags'

interface CachedResponse {
    response: any
    timestamp: number
    hits: number
    model: string
    tokensSaved: number
}

interface ResponseCacheConfig {
    /** Cache TTL in ms (default: 1 hour) */
    ttlMs: number
    /** Max entries to store (default: 1000) */
    maxEntries: number
    /** Min prompt length to cache (default: 10) */
    minPromptLength: number
}

class ResponseCache {
    private cache = new Map<string, CachedResponse>()
    private config: ResponseCacheConfig
    private stats = { hits: 0, misses: 0, tokensSaved: 0 }
    private cleanupInterval: NodeJS.Timeout | null = null

    constructor(config: Partial<ResponseCacheConfig> = {}) {
        this.config = {
            ttlMs: 60 * 60 * 1000,  // 1 hour
            maxEntries: 1000,
            minPromptLength: 10,
            ...config,
        }

        // Start cleanup
        this.cleanupInterval = setInterval(() => this.cleanup(), 5 * 60 * 1000)
    }

    /**
     * Generate cache key from model and messages
     */
    generateKey(model: string, messages: any[]): string {
        // Only cache if feature enabled
        if (!isEnabled('response-caching')) {
            return ''
        }

        // Convert messages to string for hashing
        const content = messages.map(m =>
            typeof m.content === 'string' ? m.content : JSON.stringify(m.content)
        ).join('|')

        // Skip short prompts (likely unique)
        if (content.length < this.config.minPromptLength) {
            return ''
        }

        // Simple hash
        let hash = 0
        const str = `${model}:${content}`
        for (let i = 0; i < str.length; i++) {
            hash = ((hash << 5) - hash) + str.charCodeAt(i)
            hash = hash & hash
        }

        return `cache:${model}:${Math.abs(hash).toString(36)}`
    }

    /**
     * Get cached response
     */
    get(key: string): any | null {
        if (!key) return null

        const cached = this.cache.get(key)
        if (!cached) {
            this.stats.misses++
            return null
        }

        // Check TTL
        if (Date.now() - cached.timestamp > this.config.ttlMs) {
            this.cache.delete(key)
            this.stats.misses++
            return null
        }

        // Update stats
        cached.hits++
        this.stats.hits++
        this.stats.tokensSaved += cached.tokensSaved

        logger.info('Cache hit', {
            key: key.slice(0, 50),
            hits: cached.hits,
            tokensSaved: cached.tokensSaved
        })

        return cached.response
    }

    /**
     * Cache a response
     */
    set(key: string, response: any, tokenCount: number = 0): void {
        if (!key) return

        // Enforce max entries
        if (this.cache.size >= this.config.maxEntries) {
            this.evictOldest()
        }

        this.cache.set(key, {
            response,
            timestamp: Date.now(),
            hits: 0,
            model: key.split(':')[1] || 'unknown',
            tokensSaved: tokenCount,
        })

        logger.debug('Response cached', { key: key.slice(0, 50) })
    }

    /**
     * Evict oldest entries
     */
    private evictOldest(): void {
        let oldestKey: string | null = null
        let oldestTimestamp = Number.POSITIVE_INFINITY

        for (const [key, value] of Array.from(this.cache.entries())) {
            if (value.timestamp < oldestTimestamp) {
                oldestTimestamp = value.timestamp
                oldestKey = key
            }
        }

        if (oldestKey !== null) {
            this.cache.delete(oldestKey)
        }
    }

    /**
     * Clean up expired entries
     */
    private cleanup(): void {
        const now = Date.now()
        let cleaned = 0

        this.cache.forEach((value, key) => {
            if (now - value.timestamp > this.config.ttlMs) {
                this.cache.delete(key)
                cleaned++
            }
        })

        if (cleaned > 0) {
            logger.debug('Response cache cleanup', { cleaned })
        }
    }

    /**
     * Get cache statistics
     */
    getStats(): {
        size: number
        hits: number
        misses: number
        hitRate: number
        tokensSaved: number
    } {
        const total = this.stats.hits + this.stats.misses
        return {
            size: this.cache.size,
            hits: this.stats.hits,
            misses: this.stats.misses,
            hitRate: total > 0 ? (this.stats.hits / total) * 100 : 0,
            tokensSaved: this.stats.tokensSaved,
        }
    }

    /**
     * Clear all cache
     */
    clear(): void {
        this.cache.clear()
        logger.info('Response cache cleared')
    }

    /**
     * Stop cleanup interval
     */
    destroy(): void {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval)
            this.cleanupInterval = null
        }
    }
}

// Global cache instance
let globalCache: ResponseCache | null = null

export function getResponseCache(): ResponseCache {
    if (!globalCache) {
        globalCache = new ResponseCache()
    }
    return globalCache
}

export { ResponseCache }
