/**
 * Request Correlation IDs (Request Context)
 * 
 * Generates and tracks unique IDs for each request to enable
 * distributed tracing across services and log correlation.
 * 
 * Usage:
 *   // In middleware or API route
 *   const ctx = createRequestContext(request)
 *   logger.info('Processing', { requestId: ctx.requestId })
 *   
 *   // Pass to downstream services
 *   await fetch(url, { headers: { 'X-Request-ID': ctx.requestId } })
 */

import { headers } from 'next/headers'
import { logger } from '@/lib/logger'

export interface RequestContext {
    /** Unique request ID */
    requestId: string
    /** Timestamp when request started */
    startTime: number
    /** User ID if authenticated */
    userId?: string
    /** IP address */
    ip?: string
    /** User agent */
    userAgent?: string
    /** Original path */
    path?: string
}

// AsyncLocalStorage for request context (Node.js 16+)
let asyncLocalStorage: any = null

try {
    const { AsyncLocalStorage } = require('async_hooks')
    asyncLocalStorage = new AsyncLocalStorage()
} catch {
    // AsyncLocalStorage not available
}

/**
 * Generate a unique request ID
 */
export function generateRequestId(): string {
    const timestamp = Date.now().toString(36)
    const random = Math.random().toString(36).slice(2, 10)
    return `req_${timestamp}_${random}`
}

/**
 * Create a request context from a Next.js request
 */
export function createRequestContext(request?: Request): RequestContext {
    const requestId = request?.headers.get('x-request-id')
        || request?.headers.get('x-correlation-id')
        || generateRequestId()

    const ctx: RequestContext = {
        requestId,
        startTime: Date.now(),
        path: request?.url,
        userAgent: request?.headers.get('user-agent') || undefined,
    }

    // Try to get IP from various headers
    if (request) {
        ctx.ip = request.headers.get('x-forwarded-for')?.split(',')[0]
            || request.headers.get('x-real-ip')
            || undefined
    }

    return ctx
}

/**
 * Run a function with request context
 */
export function runWithContext<T>(
    context: RequestContext,
    fn: () => T
): T {
    if (asyncLocalStorage) {
        return asyncLocalStorage.run(context, fn)
    }
    return fn()
}

/**
 * Get current request context
 */
export function getRequestContext(): RequestContext | undefined {
    if (asyncLocalStorage) {
        return asyncLocalStorage.getStore()
    }
    return undefined
}

/**
 * Get current request ID (or generate new one)
 */
export function getRequestId(): string {
    const ctx = getRequestContext()
    return ctx?.requestId || generateRequestId()
}

/**
 * Calculate request duration
 */
export function getRequestDuration(): number | undefined {
    const ctx = getRequestContext()
    if (ctx) {
        return Date.now() - ctx.startTime
    }
    return undefined
}

/**
 * Log with request context automatically included
 */
export function logWithContext(
    level: 'info' | 'warn' | 'error',
    message: string,
    data: Record<string, any> = {}
): void {
    const ctx = getRequestContext()
    const enrichedData = {
        ...data,
        requestId: ctx?.requestId,
        durationMs: ctx ? Date.now() - ctx.startTime : undefined,
        userId: ctx?.userId,
    }

    logger[level](message, enrichedData)
}

/**
 * Middleware helper to add correlation headers to response
 */
export function getCorrelationHeaders(ctx: RequestContext): Record<string, string> {
    return {
        'X-Request-ID': ctx.requestId,
        'X-Response-Time': `${Date.now() - ctx.startTime}ms`,
    }
}
