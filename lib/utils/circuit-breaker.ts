/**
 * Circuit Breaker Pattern
 * 
 * Automatically disables failing services to prevent cascade failures.
 * 
 * States:
 * - CLOSED: Normal operation, requests flow through
 * - OPEN: Service is failing, reject requests immediately
 * - HALF_OPEN: Testing if service recovered, allow 1 request
 * 
 * Usage:
 *   const breaker = getCircuitBreaker('openai')
 *   if (breaker.isOpen()) throw new Error('Service unavailable')
 *   try { await apiCall() } 
 *   catch { breaker.recordFailure() }
 */

import { logger } from '@/lib/logger'
import { cache } from '@/lib/redis'

type CircuitState = 'CLOSED' | 'OPEN' | 'HALF_OPEN'

interface CircuitBreakerConfig {
    /** Number of failures before opening circuit (default: 5) */
    failureThreshold: number
    /** Time window for counting failures in ms (default: 60000) */
    failureWindowMs: number
    /** Time to wait before testing recovery in ms (default: 30000) */
    resetTimeoutMs: number
    /** Name for logging */
    name: string
}

class CircuitBreaker {
    private config: CircuitBreakerConfig

    constructor(config: Partial<CircuitBreakerConfig> & { name: string }) {
        this.config = {
            failureThreshold: 5,
            failureWindowMs: 60000,  // 1 minute
            resetTimeoutMs: 30000,   // 30 seconds
            ...config,
        }
    }

    private getKey(suffix: string): string {
        return `circuit:${this.config.name}:${suffix}`
    }

    /**
     * Check if circuit is open (should reject requests)
     * Async for Redis
     */
    async isOpen(): Promise<boolean> {
        try {
            const state = await cache.get(this.getKey('state')) as CircuitState
            const lastChange = await cache.get(this.getKey('last_change')) as number

            if (state === 'OPEN') {
                const now = Date.now()
                // Check if we should try HALF_OPEN (timeout expired)
                if (lastChange && (now - lastChange >= this.config.resetTimeoutMs)) {
                    // We don't change state in Redis yet, just allow this request locally
                    // If it succeeds, recordSuccess will close the circuit
                    logger.info(`Circuit breaker ${this.config.name} testing recovery (HALF_OPEN check)`)
                    return false
                }
                return true
            }

            return false
        } catch (error) {
            // Fail open (allow requests) if Redis fails
            logger.error('Circuit breaker error checking state', { error })
            return false
        }
    }

    /**
     * Record a successful request
     */
    async recordSuccess(): Promise<void> {
        try {
            const state = await cache.get(this.getKey('state')) as CircuitState

            // If we were OPEN (testing recovery) or HALF_OPEN equivalent
            if (state === 'OPEN') {
                await this.transitionTo('CLOSED')
                logger.info(`Circuit breaker ${this.config.name} recovered`, {
                    previousState: 'OPEN',
                    newState: 'CLOSED',
                })
            }

            // Reset failure count
            await cache.del(this.getKey('failures'))
        } catch (error) {
            logger.error('Circuit breaker error recording success', { error })
        }
    }

    /**
     * Record a failed request
     */
    async recordFailure(): Promise<void> {
        try {
            const now = Date.now()
            const keyFailures = this.getKey('failures')

            // Add failure
            const failures = await cache.incr(keyFailures)

            // Set expiry on first failure
            if (failures === 1) {
                await cache.expire(keyFailures, this.config.failureWindowMs / 1000)
            }

            const state = await cache.get(this.getKey('state')) as CircuitState

            if (state !== 'OPEN' && failures >= this.config.failureThreshold) {
                await this.transitionTo('OPEN')
                logger.warn(`Circuit breaker ${this.config.name} opened`, {
                    failures,
                    threshold: this.config.failureThreshold,
                })
            }
        } catch (error) {
            logger.error('Circuit breaker error recording failure', { error })
        }
    }

    private async transitionTo(newState: CircuitState): Promise<void> {
        await cache.set(this.getKey('state'), newState)
        await cache.set(this.getKey('last_change'), Date.now())
        if (newState === 'CLOSED') {
            await cache.del(this.getKey('failures'))
        }
    }

    /**
     * Get current state for monitoring
     */
    async getState(): Promise<{ state: CircuitState; failures: number; lastChange: number }> {
        const state = (await cache.get(this.getKey('state'))) as CircuitState || 'CLOSED'
        const failures = (await cache.get(this.getKey('failures'))) as number || 0
        const lastChange = (await cache.get(this.getKey('last_change'))) as number || 0

        return {
            state,
            failures: Number(failures),
            lastChange: Number(lastChange),
        }
    }

    /**
     * Force reset (for admin override)
     */
    async reset(): Promise<void> {
        await this.transitionTo('CLOSED')
        logger.info(`Circuit breaker ${this.config.name} manually reset`)
    }
}

// Global circuit breakers for each provider
const circuitBreakers = new Map<string, CircuitBreaker>()

/**
 * Get or create a circuit breaker for a provider
 */
export function getCircuitBreaker(provider: string): CircuitBreaker {
    if (!circuitBreakers.has(provider)) {
        circuitBreakers.set(provider, new CircuitBreaker({
            name: provider,
            failureThreshold: 5,
            failureWindowMs: 60000,
            resetTimeoutMs: 30000,
        }))
    }
    return circuitBreakers.get(provider)!
}

/**
 * Get all circuit breaker states (for monitoring)
 */
export async function getAllCircuitBreakerStates(): Promise<Record<string, { state: CircuitState; failures: number; lastChange: number }>> {
    const states: Record<string, any> = {}
    const entries = Array.from(circuitBreakers.entries())
    for (const [name, breaker] of entries) {
        states[name] = await breaker.getState()
    }
    return states
}

/**
 * Reset all circuit breakers
 */
export async function resetAllCircuitBreakers(): Promise<void> {
    const processes = []
    const breakers = Array.from(circuitBreakers.values())
    for (const breaker of breakers) {
        processes.push(breaker.reset())
    }
    await Promise.all(processes)
}

export { CircuitBreaker }

