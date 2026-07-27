/**
 * API Retry Utility with Exponential Backoff
 * 
 * Handles transient failures gracefully with configurable retry logic.
 * 
 * Usage:
 *   import { withRetry, RetryError } from '@/lib/utils/retry'
 *   
 *   const result = await withRetry(
 *     () => openai.chat.completions.create(...),
 *     { maxRetries: 3, baseDelayMs: 500 }
 *   )
 */

import { logger } from '@/lib/logger'

export interface RetryOptions {
    /** Maximum number of retry attempts (default: 3) */
    maxRetries?: number
    /** Base delay in ms, doubles each retry (default: 500) */
    baseDelayMs?: number
    /** Maximum delay cap in ms (default: 10000) */
    maxDelayMs?: number
    /** Add random jitter to prevent thundering herd (default: true) */
    jitter?: boolean
    /** Custom function to determine if error is retryable */
    isRetryable?: (error: any) => boolean
    /** Context for logging */
    context?: string
}

export class RetryError extends Error {
    public readonly attempts: number
    public readonly lastError: Error

    constructor(message: string, attempts: number, lastError: Error) {
        super(message)
        this.name = 'RetryError'
        this.attempts = attempts
        this.lastError = lastError
    }
}

/**
 * Default function to determine if an error is retryable
 */
function defaultIsRetryable(error: any): boolean {
    // Rate limit errors
    if (error?.status === 429) return true
    if (error?.code === 'rate_limit_exceeded') return true

    // Server errors (5xx)
    if (error?.status >= 500 && error?.status < 600) return true

    // Network errors
    if (error?.code === 'ECONNRESET') return true
    if (error?.code === 'ETIMEDOUT') return true
    if (error?.code === 'ENOTFOUND') return true
    if (error?.message?.includes('fetch failed')) return true
    if (error?.message?.includes('network')) return true

    // OpenAI-specific
    if (error?.message?.includes('overloaded')) return true
    if (error?.message?.includes('capacity')) return true

    // Anthropic-specific
    if (error?.message?.includes('overloaded_error')) return true

    return false
}

/**
 * Calculate delay with exponential backoff and optional jitter
 */
function calculateDelay(
    attempt: number,
    baseDelayMs: number,
    maxDelayMs: number,
    jitter: boolean
): number {
    // Exponential backoff: base * 2^attempt
    let delay = baseDelayMs * Math.pow(2, attempt)

    // Cap at max delay
    delay = Math.min(delay, maxDelayMs)

    // Add jitter (±25%)
    if (jitter) {
        const jitterAmount = delay * 0.25
        delay = delay - jitterAmount + (Math.random() * jitterAmount * 2)
    }

    return Math.round(delay)
}

/**
 * Execute a function with retry logic and exponential backoff
 */
export async function withRetry<T>(
    fn: () => Promise<T>,
    options: RetryOptions = {}
): Promise<T> {
    const {
        maxRetries = 3,
        baseDelayMs = 500,
        maxDelayMs = 10000,
        jitter = true,
        isRetryable = defaultIsRetryable,
        context = 'API call',
    } = options

    let lastError: Error | null = null

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn()
        } catch (error: any) {
            lastError = error

            // Check if we should retry
            if (attempt >= maxRetries || !isRetryable(error)) {
                logger.error(`${context} failed after ${attempt + 1} attempt(s)`, {
                    error: error.message,
                    attempts: attempt + 1,
                    willRetry: false,
                })
                throw error
            }

            // Calculate delay
            const delay = calculateDelay(attempt, baseDelayMs, maxDelayMs, jitter)

            logger.warn(`${context} failed, retrying in ${delay}ms`, {
                error: error.message,
                attempt: attempt + 1,
                maxRetries,
                delayMs: delay,
            })

            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, delay))
        }
    }

    // Should never reach here, but TypeScript needs it
    throw new RetryError(
        `${context} failed after ${maxRetries} retries`,
        maxRetries,
        lastError!
    )
}

/**
 * Wrap a function to always use retry logic
 */
export function withRetryWrapper<TArgs extends any[], TResult>(
    fn: (...args: TArgs) => Promise<TResult>,
    options: RetryOptions = {}
): (...args: TArgs) => Promise<TResult> {
    return (...args: TArgs) => withRetry(() => fn(...args), options)
}
