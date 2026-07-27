/**
 * Request Timeout Utility
 * 
 * Wraps async operations with configurable timeouts to prevent hanging.
 * 
 * Usage:
 *   const result = await withTimeout(
 *     () => openai.chat.completions.create(...),
 *     30000,  // 30 seconds
 *     'OpenAI API call'
 *   )
 */

import { logger } from '@/lib/logger'

export class TimeoutError extends Error {
    constructor(message: string, public readonly timeoutMs: number) {
        super(message)
        this.name = 'TimeoutError'
    }
}

/**
 * Execute a promise with a timeout
 */
export async function withTimeout<T>(
    fn: () => Promise<T>,
    timeoutMs: number,
    operationName: string = 'Operation'
): Promise<T> {
    return new Promise((resolve, reject) => {
        const timeoutId = setTimeout(() => {
            logger.warn('Operation timed out', { operationName, timeoutMs })
            reject(new TimeoutError(
                `${operationName} timed out after ${timeoutMs}ms`,
                timeoutMs
            ))
        }, timeoutMs)

        fn()
            .then(result => {
                clearTimeout(timeoutId)
                resolve(result)
            })
            .catch(error => {
                clearTimeout(timeoutId)
                reject(error)
            })
    })
}

/**
 * Default timeouts for different operation types
 */
export const DEFAULT_TIMEOUTS = {
    /** AI API calls (streaming can take a while) */
    AI_API: 120000,  // 2 minutes
    /** Database queries */
    DATABASE: 30000,  // 30 seconds
    /** External API calls */
    EXTERNAL_API: 30000,  // 30 seconds
    /** File operations */
    FILE_IO: 60000,  // 1 minute
    /** Quick operations */
    QUICK: 5000,  // 5 seconds
}

/**
 * Fetch with timeout
 */
export async function fetchWithTimeout(
    url: string,
    options: RequestInit = {},
    timeoutMs: number = DEFAULT_TIMEOUTS.EXTERNAL_API
): Promise<Response> {
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs)

    try {
        const response = await fetch(url, {
            ...options,
            signal: controller.signal,
        })
        clearTimeout(timeoutId)
        return response
    } catch (error: any) {
        clearTimeout(timeoutId)
        if (error.name === 'AbortError') {
            throw new TimeoutError(`Fetch to ${url} timed out after ${timeoutMs}ms`, timeoutMs)
        }
        throw error
    }
}
