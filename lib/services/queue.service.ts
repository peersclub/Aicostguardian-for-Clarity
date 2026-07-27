/**
 * Message Queue Service
 * 
 * Lightweight in-memory queue for async processing.
 * For production, upgrade to BullMQ with Redis.
 * 
 * Usage:
 *   import { queue, JobHandler } from '@/lib/services/queue.service'
 *   
 *   // Register handler
 *   queue.register('send-email', async (data) => {
 *     await sendEmail(data.to, data.subject, data.body)
 *   })
 *   
 *   // Add job
 *   queue.add('send-email', { to: 'user@example.com', subject: 'Hello' })
 */

import { logger } from '@/lib/logger'

interface Job<T = any> {
    id: string
    type: string
    data: T
    attempts: number
    maxAttempts: number
    createdAt: number
    scheduledAt?: number
    status: 'pending' | 'processing' | 'completed' | 'failed'
    error?: string
}

interface JobOptions {
    /** Max retry attempts (default: 3) */
    maxAttempts?: number
    /** Delay before processing in ms */
    delay?: number
    /** Priority (lower = higher priority) */
    priority?: number
}

type JobHandler<T = any> = (data: T) => Promise<void>

class QueueService {
    private queues = new Map<string, Job[]>()
    private handlers = new Map<string, JobHandler>()
    private processing = new Map<string, boolean>()
    private processInterval: NodeJS.Timeout | null = null
    private stats = {
        processed: 0,
        failed: 0,
        retried: 0,
    }

    constructor() {
        // Start processing loop
        this.processInterval = setInterval(() => this.processAll(), 1000)
    }

    /**
     * Register a job handler
     */
    register<T>(type: string, handler: JobHandler<T>): void {
        this.handlers.set(type, handler)
        if (!this.queues.has(type)) {
            this.queues.set(type, [])
        }
        logger.debug('Job handler registered', { type })
    }

    /**
     * Add a job to the queue
     */
    add<T>(type: string, data: T, options: JobOptions = {}): string {
        if (!this.handlers.has(type)) {
            throw new Error(`No handler registered for job type: ${type}`)
        }

        const job: Job<T> = {
            id: this.generateId(),
            type,
            data,
            attempts: 0,
            maxAttempts: options.maxAttempts ?? 3,
            createdAt: Date.now(),
            scheduledAt: options.delay ? Date.now() + options.delay : undefined,
            status: 'pending',
        }

        const queue = this.queues.get(type) || []
        queue.push(job)
        this.queues.set(type, queue)

        logger.debug('Job added', { type, jobId: job.id })

        // Process immediately if no delay
        if (!options.delay) {
            this.processQueue(type)
        }

        return job.id
    }

    /**
     * Process all queues
     */
    private async processAll(): Promise<void> {
        for (const type of Array.from(this.queues.keys())) {
            if (!this.processing.get(type)) {
                this.processQueue(type)
            }
        }
    }

    /**
     * Process a specific queue
     */
    private async processQueue(type: string): Promise<void> {
        if (this.processing.get(type)) return

        const queue = this.queues.get(type)
        const handler = this.handlers.get(type)

        if (!queue || !handler || queue.length === 0) return

        this.processing.set(type, true)

        try {
            // Get next pending job
            const jobIndex = queue.findIndex(j => {
                if (j.status !== 'pending') return false
                if (j.scheduledAt && j.scheduledAt > Date.now()) return false
                return true
            })

            if (jobIndex === -1) {
                this.processing.set(type, false)
                return
            }

            const job = queue[jobIndex]
            job.status = 'processing'
            job.attempts++

            try {
                await handler(job.data)
                job.status = 'completed'
                this.stats.processed++

                // Remove completed job
                queue.splice(jobIndex, 1)

                logger.debug('Job completed', { type, jobId: job.id })
            } catch (error: any) {
                if (job.attempts < job.maxAttempts) {
                    // Retry with exponential backoff
                    job.status = 'pending'
                    job.scheduledAt = Date.now() + (1000 * Math.pow(2, job.attempts))
                    job.error = error.message
                    this.stats.retried++

                    logger.warn('Job failed, will retry', {
                        type,
                        jobId: job.id,
                        attempt: job.attempts,
                        maxAttempts: job.maxAttempts,
                        error: error.message,
                    })
                } else {
                    job.status = 'failed'
                    job.error = error.message
                    this.stats.failed++

                    // Move to dead letter (keep for debugging)
                    logger.error('Job failed permanently', {
                        type,
                        jobId: job.id,
                        attempts: job.attempts,
                        error: error.message,
                    })
                }
            }
        } finally {
            this.processing.set(type, false)
        }

        // Process next job if any
        if (queue.some(j => j.status === 'pending')) {
            setImmediate(() => this.processQueue(type))
        }
    }

    /**
     * Get queue statistics
     */
    getStats(): {
        processed: number
        failed: number
        retried: number
        pending: number
        byType: Record<string, { pending: number; failed: number }>
    } {
        const byType: Record<string, { pending: number; failed: number }> = {}
        let totalPending = 0

        this.queues.forEach((queue, type) => {
            const pending = queue.filter(j => j.status === 'pending').length
            const failed = queue.filter(j => j.status === 'failed').length
            totalPending += pending
            byType[type] = { pending, failed }
        })

        return {
            ...this.stats,
            pending: totalPending,
            byType,
        }
    }

    /**
     * Get failed jobs (dead letter queue)
     */
    getFailedJobs(type?: string): Job[] {
        const failed: Job[] = []

        this.queues.forEach((queue, queueType) => {
            if (type && queueType !== type) return
            failed.push(...queue.filter(j => j.status === 'failed'))
        })

        return failed
    }

    /**
     * Retry a failed job
     */
    retry(jobId: string): boolean {
        for (const queue of Array.from(this.queues.values())) {
            const job = queue.find((j: Job) => j.id === jobId && j.status === 'failed')
            if (job) {
                job.status = 'pending'
                job.attempts = 0
                job.error = undefined
                logger.info('Job manually retried', { jobId })
                return true
            }
        }
        return false
    }

    /**
     * Generate unique job ID
     */
    private generateId(): string {
        return `job_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`
    }

    /**
     * Stop the queue processor
     */
    destroy(): void {
        if (this.processInterval) {
            clearInterval(this.processInterval)
            this.processInterval = null
        }
    }
}

// Export singleton
export const queue = new QueueService()
export { QueueService }
export type { Job, JobHandler, JobOptions }
