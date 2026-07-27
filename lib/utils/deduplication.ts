/**
 * Request Deduplication
 * 
 * Prevents duplicate requests (e.g., double-clicks, network retries)
 * by tracking recent request hashes and returning cached responses.
 * 
 * Usage:
 *   const dedup = new RequestDeduplicator()
 *   const key = dedup.generateKey(userId, action, payload)
 *   
 *   if (dedup.isDuplicate(key)) {
 *     return dedup.getCachedResponse(key)
 *   }
 *   
 *   const response = await processRequest()
 *   dedup.cacheResponse(key, response)
 */

import { logger } from '@/lib/logger'

interface CachedRequest {
    response: any
    timestamp: number
    inProgress: boolean
}

interface DeduplicationConfig {
    /** Time to keep requests in cache (default: 5 minutes) */
    ttlMs: number
    /** Whether to block while request is in progress (default: true) */
    waitForInProgress: boolean
    /** Max time to wait for in-progress request (default: 30s) */
    maxWaitMs: number
}

class RequestDeduplicator {
    private cache = new Map<string, CachedRequest>()
    private config: DeduplicationConfig
    private cleanupInterval: NodeJS.Timeout | null = null

    constructor(config: Partial<DeduplicationConfig> = {}) {
        this.config = {
            ttlMs: 5 * 60 * 1000,  // 5 minutes
            waitForInProgress: true,
            maxWaitMs: 30000,
            ...config,
        }

        // Start cleanup interval
        this.cleanupInterval = setInterval(() => this.cleanup(), 60000)
    }

    /**
     * Generate a unique key for a request
     */
    generateKey(userId: string, action: string, payload: any): string {
        const payloadStr = typeof payload === 'string'
            ? payload
            : JSON.stringify(payload)

        // Simple hash of payload
        let hash = 0
        for (let i = 0; i < payloadStr.length; i++) {
            const char = payloadStr.charCodeAt(i)
            hash = ((hash << 5) - hash) + char
            hash = hash & hash // Convert to 32bit integer
        }

        return `${userId}:${action}:${hash}`
    }

    /**
     * Check if request is a duplicate
     */
    isDuplicate(key: string): boolean {
        const cached = this.cache.get(key)
        if (!cached) return false

        // Check if within TTL
        if (Date.now() - cached.timestamp > this.config.ttlMs) {
            this.cache.delete(key)
            return false
        }

        return true
    }

    /**
     * Check if request is currently in progress
     */
    isInProgress(key: string): boolean {
        const cached = this.cache.get(key)
        return cached?.inProgress ?? false
    }

    /**
     * Mark request as in progress (for blocking duplicates)
     */
    markInProgress(key: string): void {
        this.cache.set(key, {
            response: null,
            timestamp: Date.now(),
            inProgress: true,
        })
    }

    /**
     * Get cached response
     */
    getCachedResponse(key: string): any | null {
        const cached = this.cache.get(key)
        if (!cached || cached.inProgress) return null
        return cached.response
    }

    /**
     * Cache a response
     */
    cacheResponse(key: string, response: any): void {
        this.cache.set(key, {
            response,
            timestamp: Date.now(),
            inProgress: false,
        })

        logger.debug('Request cached for deduplication', { key })
    }

    /**
     * Mark request as complete (removes in-progress flag)
     */
    complete(key: string): void {
        const cached = this.cache.get(key)
        if (cached) {
            cached.inProgress = false
        }
    }

    /**
     * Remove a key from cache
     */
    remove(key: string): void {
        this.cache.delete(key)
    }

    /**
     * Wait for an in-progress request to complete
     */
    async waitForCompletion(key: string): Promise<any | null> {
        const startTime = Date.now()

        while (Date.now() - startTime < this.config.maxWaitMs) {
            const cached = this.cache.get(key)

            if (!cached) return null
            if (!cached.inProgress) return cached.response

            // Wait 100ms before checking again
            await new Promise(resolve => setTimeout(resolve, 100))
        }

        logger.warn('Timeout waiting for in-progress request', { key })
        return null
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
            logger.debug('Deduplication cache cleanup', { cleaned })
        }
    }

    /**
     * Get cache stats for monitoring
     */
    getStats(): { size: number; inProgress: number } {
        let inProgress = 0
        this.cache.forEach(v => {
            if (v.inProgress) inProgress++
        })
        return { size: this.cache.size, inProgress }
    }

    /**
     * Stop the cleanup interval
     */
    destroy(): void {
        if (this.cleanupInterval) {
            clearInterval(this.cleanupInterval)
            this.cleanupInterval = null
        }
    }
}

// Global deduplicator instance
let globalDeduplicator: RequestDeduplicator | null = null

export function getDeduplicator(): RequestDeduplicator {
    if (!globalDeduplicator) {
        globalDeduplicator = new RequestDeduplicator()
    }
    return globalDeduplicator
}

export { RequestDeduplicator }
