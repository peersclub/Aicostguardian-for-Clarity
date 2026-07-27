/**
 * Metrics & Performance Monitoring
 * 
 * Lightweight metrics collection for performance tracking.
 * 
 * Usage:
 *   import { metrics } from '@/lib/utils/metrics'
 *   
 *   // Time an operation
 *   const timer = metrics.startTimer('ai.response')
 *   await aiCall()
 *   timer.end()
 *   
 *   // Count events
 *   metrics.increment('messages.sent')
 *   
 *   // Record values
 *   metrics.gauge('queue.size', queue.length)
 */

import { logger } from '@/lib/logger'

interface MetricValue {
    total: number
    count: number
    min: number
    max: number
    lastValue: number
    lastUpdated: number
}

interface Timer {
    end: () => number
}

class MetricsCollector {
    private counters = new Map<string, number>()
    private gauges = new Map<string, MetricValue>()
    private histograms = new Map<string, number[]>()
    private reportInterval: NodeJS.Timeout | null = null
    private startTime = Date.now()

    constructor() {
        // Report metrics every minute
        this.reportInterval = setInterval(() => this.report(), 60000)
    }

    /**
     * Increment a counter
     */
    increment(name: string, value: number = 1): void {
        const current = this.counters.get(name) || 0
        this.counters.set(name, current + value)
    }

    /**
     * Decrement a counter
     */
    decrement(name: string, value: number = 1): void {
        this.increment(name, -value)
    }

    /**
     * Set a gauge value
     */
    gauge(name: string, value: number): void {
        const existing = this.gauges.get(name)

        if (existing) {
            existing.total += value
            existing.count++
            existing.min = Math.min(existing.min, value)
            existing.max = Math.max(existing.max, value)
            existing.lastValue = value
            existing.lastUpdated = Date.now()
        } else {
            this.gauges.set(name, {
                total: value,
                count: 1,
                min: value,
                max: value,
                lastValue: value,
                lastUpdated: Date.now(),
            })
        }
    }

    /**
     * Record a histogram value (for percentiles)
     */
    histogram(name: string, value: number): void {
        const values = this.histograms.get(name) || []
        values.push(value)

        // Keep last 1000 values
        if (values.length > 1000) {
            values.shift()
        }

        this.histograms.set(name, values)
    }

    /**
     * Start a timer
     */
    startTimer(name: string): Timer {
        const start = Date.now()

        return {
            end: () => {
                const duration = Date.now() - start
                this.histogram(name, duration)
                return duration
            }
        }
    }

    /**
     * Time an async function
     */
    async timeAsync<T>(name: string, fn: () => Promise<T>): Promise<T> {
        const timer = this.startTimer(name)
        try {
            return await fn()
        } finally {
            timer.end()
        }
    }

    /**
     * Get all metrics
     */
    getAll(): {
        counters: Record<string, number>
        gauges: Record<string, MetricValue>
        histograms: Record<string, { p50: number; p95: number; p99: number; count: number }>
        uptime: number
    } {
        const histogramStats: Record<string, any> = {}

        this.histograms.forEach((values, name) => {
            const sorted = [...values].sort((a, b) => a - b)
            const len = sorted.length

            histogramStats[name] = {
                count: len,
                p50: sorted[Math.floor(len * 0.5)] || 0,
                p95: sorted[Math.floor(len * 0.95)] || 0,
                p99: sorted[Math.floor(len * 0.99)] || 0,
            }
        })

        return {
            counters: Object.fromEntries(this.counters),
            gauges: Object.fromEntries(this.gauges),
            histograms: histogramStats,
            uptime: Date.now() - this.startTime,
        }
    }

    /**
     * Get counter value
     */
    getCounter(name: string): number {
        return this.counters.get(name) || 0
    }

    /**
     * Get gauge value
     */
    getGauge(name: string): MetricValue | undefined {
        return this.gauges.get(name)
    }

    /**
     * Reset all metrics
     */
    reset(): void {
        this.counters.clear()
        this.gauges.clear()
        this.histograms.clear()
        this.startTime = Date.now()
    }

    /**
     * Report metrics (log summary)
     */
    private report(): void {
        const all = this.getAll()

        // Only log if there's activity
        if (this.counters.size > 0 || this.gauges.size > 0) {
            logger.info('Metrics report', {
                counters: all.counters,
                gauges: Object.fromEntries(
                    Object.entries(all.gauges).map(([k, v]) => [k, v.lastValue])
                ),
                histograms: Object.fromEntries(
                    Object.entries(all.histograms).map(([k, v]) => [k, `p50=${v.p50}ms p95=${v.p95}ms`])
                ),
                uptimeSeconds: Math.floor(all.uptime / 1000),
            })
        }
    }

    /**
     * Stop reporting
     */
    destroy(): void {
        if (this.reportInterval) {
            clearInterval(this.reportInterval)
            this.reportInterval = null
        }
    }
}

// Export singleton
export const metrics = new MetricsCollector()
export { MetricsCollector }
export type { MetricValue, Timer }
