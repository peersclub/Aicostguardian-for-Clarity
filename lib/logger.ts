/**
 * Structured Logger Service
 * 
 * Outputs JSON-formatted logs for Vercel log filtering and aggregation.
 * Integrates with Sentry for error tracking.
 * 
 * Usage:
 *   import { logger } from '@/lib/logger'
 *   logger.info('Message sent', { threadId, userId, model })
 *   logger.error('API failed', { error, endpoint })
 */

import * as Sentry from '@sentry/nextjs'

type LogLevel = 'debug' | 'info' | 'warn' | 'error'

interface LogContext {
    [key: string]: any
}

interface LogEntry {
    timestamp: string
    level: LogLevel
    message: string
    service: string
    environment: string
    requestId?: string
    context?: LogContext
}

class Logger {
    private service: string
    private environment: string

    constructor(service: string = 'aioptimise') {
        this.service = service
        this.environment = process.env.NODE_ENV || 'development'
    }

    private formatEntry(level: LogLevel, message: string, context?: LogContext): LogEntry {
        return {
            timestamp: new Date().toISOString(),
            level,
            message,
            service: this.service,
            environment: this.environment,
            ...(context && { context }),
        }
    }

    private output(entry: LogEntry): void {
        // In production, output as JSON for log aggregation
        if (this.environment === 'production') {
            const output = JSON.stringify(entry)
            switch (entry.level) {
                case 'debug':
                    console.debug(output)
                    break
                case 'info':
                    console.info(output)
                    break
                case 'warn':
                    console.warn(output)
                    break
                case 'error':
                    console.error(output)
                    break
            }
        } else {
            // In development, use readable format
            const prefix = `[${entry.level.toUpperCase()}] [${this.service}]`
            const ctx = entry.context ? ` ${JSON.stringify(entry.context)}` : ''
            console.log(`${prefix} ${entry.message}${ctx}`)
        }
    }

    debug(message: string, context?: LogContext): void {
        this.output(this.formatEntry('debug', message, context))
    }

    info(message: string, context?: LogContext): void {
        this.output(this.formatEntry('info', message, context))
    }

    warn(message: string, context?: LogContext): void {
        this.output(this.formatEntry('warn', message, context))
    }

    error(message: string, context?: LogContext): void {
        const entry = this.formatEntry('error', message, context)
        this.output(entry)

        // Also report to Sentry
        if (context?.error instanceof Error) {
            Sentry.captureException(context.error, {
                extra: { ...context, message },
            })
        } else {
            Sentry.captureMessage(message, {
                level: 'error',
                extra: context,
            })
        }
    }

    /**
     * Create a child logger with additional context
     */
    child(context: LogContext): ChildLogger {
        return new ChildLogger(this, context)
    }
}

class ChildLogger {
    constructor(
        private parent: Logger,
        private baseContext: LogContext
    ) { }

    debug(message: string, context?: LogContext): void {
        this.parent.debug(message, { ...this.baseContext, ...context })
    }

    info(message: string, context?: LogContext): void {
        this.parent.info(message, { ...this.baseContext, ...context })
    }

    warn(message: string, context?: LogContext): void {
        this.parent.warn(message, { ...this.baseContext, ...context })
    }

    error(message: string, context?: LogContext): void {
        this.parent.error(message, { ...this.baseContext, ...context })
    }
}

// Export singleton instance
export const logger = new Logger()

// Export class for custom instances
export { Logger, ChildLogger }
export type { LogLevel, LogContext, LogEntry }
