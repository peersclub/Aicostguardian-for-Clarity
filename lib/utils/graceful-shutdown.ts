/**
 * Graceful Shutdown Handler
 * 
 * Ensures in-flight requests complete before server shuts down.
 * Prevents data loss during deployments.
 * 
 * Usage:
 *   import { gracefulShutdown } from '@/lib/utils/graceful-shutdown'
 *   
 *   // In instrumentation.ts or server startup
 *   gracefulShutdown.register()
 *   
 *   // Track request lifecycle
 *   gracefulShutdown.onRequestStart()
 *   // ... process request
 *   gracefulShutdown.onRequestEnd()
 */

import { logger } from '@/lib/logger'

interface ShutdownConfig {
    /** Max time to wait for requests in ms (default: 30s) */
    timeoutMs: number
    /** Interval to check request count (default: 100ms) */
    checkIntervalMs: number
}

type ShutdownHandler = () => Promise<void>

class GracefulShutdown {
    private config: ShutdownConfig
    private activeRequests = 0
    private isShuttingDown = false
    private shutdownPromise: Promise<void> | null = null
    private handlers: ShutdownHandler[] = []
    private registered = false

    constructor(config: Partial<ShutdownConfig> = {}) {
        this.config = {
            timeoutMs: 30000,
            checkIntervalMs: 100,
            ...config,
        }
    }

    /**
     * Register shutdown handlers
     */
    register(): void {
        if (this.registered) return
        this.registered = true

        // Only register in Node.js environment
        if (typeof process !== 'undefined') {
            process.on('SIGTERM', () => this.shutdown('SIGTERM'))
            process.on('SIGINT', () => this.shutdown('SIGINT'))

            // Handle uncaught errors gracefully
            process.on('uncaughtException', (error) => {
                logger.error('Uncaught exception', { error: error.message })
                this.shutdown('uncaughtException')
            })

            process.on('unhandledRejection', (reason) => {
                logger.error('Unhandled rejection', { reason: String(reason) })
            })

            logger.info('Graceful shutdown handlers registered')
        }
    }

    /**
     * Add a shutdown handler (e.g., close database connections)
     */
    addHandler(handler: ShutdownHandler): void {
        this.handlers.push(handler)
    }

    /**
     * Call when request starts
     */
    onRequestStart(): void {
        this.activeRequests++
    }

    /**
     * Call when request ends
     */
    onRequestEnd(): void {
        this.activeRequests = Math.max(0, this.activeRequests - 1)
    }

    /**
     * Check if server is shutting down
     */
    isShutdown(): boolean {
        return this.isShuttingDown
    }

    /**
     * Get active request count
     */
    getActiveRequests(): number {
        return this.activeRequests
    }

    /**
     * Initiate graceful shutdown
     */
    async shutdown(signal: string): Promise<void> {
        if (this.shutdownPromise) {
            return this.shutdownPromise
        }

        this.isShuttingDown = true

        logger.info('Graceful shutdown initiated', {
            signal,
            activeRequests: this.activeRequests
        })

        this.shutdownPromise = this.performShutdown()
        return this.shutdownPromise
    }

    private async performShutdown(): Promise<void> {
        const startTime = Date.now()

        // Wait for active requests to complete
        while (this.activeRequests > 0) {
            if (Date.now() - startTime > this.config.timeoutMs) {
                logger.warn('Shutdown timeout, forcing exit', {
                    remainingRequests: this.activeRequests,
                })
                break
            }

            await new Promise(resolve =>
                setTimeout(resolve, this.config.checkIntervalMs)
            )
        }

        // Run shutdown handlers
        for (const handler of this.handlers) {
            try {
                await handler()
            } catch (error: any) {
                logger.error('Shutdown handler error', { error: error.message })
            }
        }

        logger.info('Graceful shutdown complete', {
            durationMs: Date.now() - startTime,
            droppedRequests: this.activeRequests,
        })

        // Exit process
        if (typeof process !== 'undefined') {
            process.exit(this.activeRequests > 0 ? 1 : 0)
        }
    }
}

// Export singleton
export const gracefulShutdown = new GracefulShutdown()
export { GracefulShutdown }
export type { ShutdownConfig }
