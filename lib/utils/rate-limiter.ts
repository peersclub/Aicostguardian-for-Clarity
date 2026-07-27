/**
 * Rate Limiter per User
 * 
 * In-memory rate limiting with sliding window algorithm.
 * For production, use Redis-based rate limiting (Upstash).
 * 
 * Usage:
 *   import { rateLimiter } from '@/lib/utils/rate-limiter'
 *   
 *   const result = rateLimiter.check('user123', 'api/chat')
 *   if (!result.allowed) {
 *     return Response.json({ error: 'Rate limit exceeded' }, { status: 429 })
 *   }
 */

import { logger } from '@/lib/logger'
import { cache, cacheKeys } from '@/lib/redis'

interface RateLimitConfig {
    /** Max requests in window */
    limit: number
    /** Window size in seconds */
    windowSeconds: number
}

interface RateLimitResult {
    allowed: boolean
    remaining: number
    resetAt: number
    retryAfter?: number
}

class RateLimiter {
    private configs: Map<string, RateLimitConfig> = new Map()

    constructor() {
        // Default rate limits
        this.setConfig('default', { limit: 100, windowSeconds: 60 })
        this.setConfig('api/chat', { limit: 20, windowSeconds: 60 })
        this.setConfig('api/upload', { limit: 10, windowSeconds: 60 })
        this.setConfig('auth/login', { limit: 5, windowSeconds: 300 })
    }

    /**
     * Set rate limit config for an endpoint
     */
    setConfig(endpoint: string, config: RateLimitConfig): void {
        this.configs.set(endpoint, config)
    }

    /**
     * Check if request is allowed (Async)
     */
    async check(identifier: string, endpoint: string = 'default'): Promise<RateLimitResult> {
        const config = this.configs.get(endpoint) || this.configs.get('default')!
        const key = cacheKeys.rateLimit(identifier, endpoint)
        const now = Date.now()

        try {
            // Sliding window approximation using simple counter with TTL
            // For strict sliding window, we'd need Sorted Sets (ZSET), but INCR+EXPIRE is faster/cheaper
            const current = await cache.incr(key)

            // If first request, set expiry
            if (current === 1) {
                await cache.expire(key, config.windowSeconds)
            }

            const ttl = await cache.ttl(key)
            const resetAt = now + (ttl > 0 ? ttl * 1000 : config.windowSeconds * 1000)
            const remaining = Math.max(0, config.limit - current)

            if (current > config.limit) {
                logger.warn('Rate limit exceeded', {
                    identifier: identifier.slice(0, 8) + '...',
                    endpoint,
                    current,
                    limit: config.limit,
                })

                return {
                    allowed: false,
                    remaining: 0,
                    resetAt,
                    retryAfter: Math.ceil((resetAt - now) / 1000),
                }
            }

            return {
                allowed: true,
                remaining,
                resetAt,
            }
        } catch (error) {
            logger.error('Rate limiter error', { error })
            // Fail open on Redis error to avoid blocking active users
            return {
                allowed: true,
                remaining: 1,
                resetAt: now + 1000,
            }
        }
    }

    /**
     * Get rate limit headers for response
     */
    getHeaders(result: RateLimitResult, endpoint: string = 'default'): Record<string, string> {
        const config = this.configs.get(endpoint) || this.configs.get('default')!

        return {
            'X-RateLimit-Limit': String(config.limit),
            'X-RateLimit-Remaining': String(result.remaining),
            'X-RateLimit-Reset': String(Math.ceil(result.resetAt / 1000)),
            ...(result.retryAfter ? { 'Retry-After': String(result.retryAfter) } : {}),
        }
    }

    /**
     * Reset rate limit for identifier
     */
    async reset(identifier: string, endpoint?: string): Promise<void> {
        if (endpoint) {
            await cache.del(cacheKeys.rateLimit(identifier, endpoint))
        } else {
            // Cannot easily delete pattern without SCAN, which is slow.
            // Just delete known endpoints for simplicity or leave to expire.
            const endpoints = Array.from(this.configs.keys())
            for (const ep of endpoints) {
                await cache.del(cacheKeys.rateLimit(identifier, ep))
            }
        }
    }

    /**
     * Get stats (mock for Redis version)
     */
    async getStats(): Promise<{ trackedIdentifiers: number; blockedCount: number }> {
        // Cannot easily count keys in Redis without expensive SCAN
        return {
            trackedIdentifiers: -1, // Unknown
            blockedCount: -1,
        }
    }
}

// Export singleton
export const rateLimiter = new RateLimiter()
export { RateLimiter }
export type { RateLimitConfig, RateLimitResult }
