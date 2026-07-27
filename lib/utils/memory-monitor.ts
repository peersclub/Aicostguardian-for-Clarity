/**
 * Memory Monitoring
 * 
 * Tracks memory usage and alerts on potential leaks.
 * 
 * Usage:
 *   import { memoryMonitor } from '@/lib/utils/memory-monitor'
 *   
 *   memoryMonitor.start()
 *   const usage = memoryMonitor.getUsage()
 */

import { logger } from '@/lib/logger'

interface MemoryUsage {
    heapUsed: number
    heapTotal: number
    external: number
    rss: number
    arrayBuffers: number
    timestamp: number
}

interface MemoryAlert {
    type: 'warning' | 'critical'
    message: string
    usage: MemoryUsage
    threshold: number
}

class MemoryMonitor {
    private history: MemoryUsage[] = []
    private alerts: MemoryAlert[] = []
    private monitorInterval: NodeJS.Timeout | null = null
    private config = {
        /** Interval to check memory in ms */
        checkIntervalMs: 30000,
        /** Warning threshold (percentage of heap) */
        warningThreshold: 0.7,
        /** Critical threshold (percentage of heap) */
        criticalThreshold: 0.85,
        /** Max history entries to keep */
        maxHistory: 100,
        /** Max heap in bytes (default 512MB for Vercel) */
        maxHeapBytes: 512 * 1024 * 1024,
    }

    /**
     * Start monitoring
     */
    start(): void {
        if (this.monitorInterval) return

        this.monitorInterval = setInterval(() => {
            this.check()
        }, this.config.checkIntervalMs)

        // Initial check
        this.check()

        logger.info('Memory monitoring started')
    }

    /**
     * Stop monitoring
     */
    stop(): void {
        if (this.monitorInterval) {
            clearInterval(this.monitorInterval)
            this.monitorInterval = null
        }
    }

    /**
     * Get current memory usage
     */
    getUsage(): MemoryUsage | null {
        if (typeof process === 'undefined') return null

        try {
            const mem = process.memoryUsage()
            return {
                heapUsed: mem.heapUsed,
                heapTotal: mem.heapTotal,
                external: mem.external,
                rss: mem.rss,
                arrayBuffers: mem.arrayBuffers,
                timestamp: Date.now(),
            }
        } catch {
            return null
        }
    }

    /**
     * Format bytes for display
     */
    private formatBytes(bytes: number): string {
        if (bytes < 1024) return `${bytes}B`
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`
        if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)}MB`
        return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)}GB`
    }

    /**
     * Check memory and alert if needed
     */
    private check(): void {
        const usage = this.getUsage()
        if (!usage) return

        // Add to history
        this.history.push(usage)
        if (this.history.length > this.config.maxHistory) {
            this.history.shift()
        }

        // Calculate usage percentage
        const heapPercentage = usage.heapUsed / this.config.maxHeapBytes

        // Check thresholds
        if (heapPercentage >= this.config.criticalThreshold) {
            const alert: MemoryAlert = {
                type: 'critical',
                message: `Critical memory usage: ${this.formatBytes(usage.heapUsed)} (${(heapPercentage * 100).toFixed(1)}%)`,
                usage,
                threshold: this.config.criticalThreshold,
            }
            this.alerts.push(alert)
            logger.error('Memory critical', {
                heapUsed: this.formatBytes(usage.heapUsed),
                heapTotal: this.formatBytes(usage.heapTotal),
                percentage: `${(heapPercentage * 100).toFixed(1)}%`,
            })
        } else if (heapPercentage >= this.config.warningThreshold) {
            const alert: MemoryAlert = {
                type: 'warning',
                message: `High memory usage: ${this.formatBytes(usage.heapUsed)} (${(heapPercentage * 100).toFixed(1)}%)`,
                usage,
                threshold: this.config.warningThreshold,
            }
            this.alerts.push(alert)
            logger.warn('Memory warning', {
                heapUsed: this.formatBytes(usage.heapUsed),
                heapTotal: this.formatBytes(usage.heapTotal),
                percentage: `${(heapPercentage * 100).toFixed(1)}%`,
            })
        }

        // Keep last 10 alerts
        if (this.alerts.length > 10) {
            this.alerts = this.alerts.slice(-10)
        }
    }

    /**
     * Get memory trend (is it growing?)
     */
    getTrend(): 'stable' | 'growing' | 'decreasing' | 'unknown' {
        if (this.history.length < 5) return 'unknown'

        const recent = this.history.slice(-5)
        const first = recent[0].heapUsed
        const last = recent[recent.length - 1].heapUsed
        const change = (last - first) / first

        if (change > 0.1) return 'growing'
        if (change < -0.1) return 'decreasing'
        return 'stable'
    }

    /**
     * Get stats
     */
    getStats(): {
        current: MemoryUsage | null
        trend: string
        alerts: MemoryAlert[]
        history: MemoryUsage[]
    } {
        return {
            current: this.getUsage(),
            trend: this.getTrend(),
            alerts: this.alerts,
            history: this.history.slice(-10),
        }
    }

    /**
     * Force garbage collection (if available)
     */
    forceGC(): boolean {
        if (typeof global !== 'undefined' && (global as any).gc) {
            (global as any).gc()
            logger.info('Forced garbage collection')
            return true
        }
        return false
    }
}

// Export singleton
export const memoryMonitor = new MemoryMonitor()
export { MemoryMonitor }
export type { MemoryUsage, MemoryAlert }
