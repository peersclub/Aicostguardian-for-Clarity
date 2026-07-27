/**
 * Audit Trail Service
 * 
 * Records all important user actions for compliance and debugging.
 * 
 * Usage:
 *   import { audit } from '@/lib/services/audit.service'
 *   
 *   await audit.log({
 *     userId: user.id,
 *     action: 'MESSAGE_SENT',
 *     resource: 'thread',
 *     resourceId: threadId,
 *     metadata: { model: 'gpt-4o' }
 *   })
 */

import prisma from '@/lib/prisma'
import { logger } from '@/lib/logger'

// Action types for type safety
export type AuditAction =
    // Auth
    | 'USER_LOGIN'
    | 'USER_LOGOUT'
    | 'USER_REGISTER'
    | 'PASSWORD_CHANGE'
    | 'MFA_ENABLED'
    | 'MFA_DISABLED'
    // Threads
    | 'THREAD_CREATED'
    | 'THREAD_DELETED'
    | 'THREAD_SHARED'
    | 'THREAD_UNSHARED'
    // Messages
    | 'MESSAGE_SENT'
    | 'MESSAGE_EDITED'
    | 'MESSAGE_DELETED'
    | 'MESSAGE_REACTION'
    // Files
    | 'FILE_UPLOADED'
    | 'FILE_DELETED'
    | 'FILE_DOWNLOADED'
    // Settings
    | 'API_KEY_ADDED'
    | 'API_KEY_DELETED'
    | 'SETTINGS_CHANGED'
    // Admin
    | 'ADMIN_ACTION'
    | 'DATA_EXPORT'
    | 'DATA_DELETE'

export type AuditResource =
    | 'user'
    | 'thread'
    | 'message'
    | 'file'
    | 'api_key'
    | 'settings'
    | 'system'

interface AuditLogEntry {
    userId: string
    action: AuditAction
    resource: AuditResource
    resourceId?: string
    metadata?: Record<string, any>
    ipAddress?: string
    userAgent?: string
}

interface AuditQueryOptions {
    userId?: string
    action?: AuditAction
    resource?: AuditResource
    resourceId?: string
    startDate?: Date
    endDate?: Date
    limit?: number
    offset?: number
}

class AuditService {
    private batchQueue: AuditLogEntry[] = []
    private batchTimeout: NodeJS.Timeout | null = null
    private readonly BATCH_SIZE = 50
    private readonly BATCH_DELAY_MS = 5000

    /**
     * Log an audit event
     */
    async log(entry: AuditLogEntry): Promise<void> {
        try {
            // Add to batch queue for efficiency
            this.batchQueue.push(entry)

            // Process immediately if batch is full
            if (this.batchQueue.length >= this.BATCH_SIZE) {
                await this.flush()
            } else if (!this.batchTimeout) {
                // Schedule batch processing
                this.batchTimeout = setTimeout(() => this.flush(), this.BATCH_DELAY_MS)
            }

            // Also log to structured logger for real-time visibility
            logger.info('Audit event', {
                action: entry.action,
                resource: entry.resource,
                resourceId: entry.resourceId,
                userId: entry.userId.slice(0, 8) + '...',
            })
        } catch (error) {
            logger.error('Failed to queue audit log', { error, entry })
        }
    }

    /**
     * Flush pending audit logs to database
     */
    private async flush(): Promise<void> {
        if (this.batchTimeout) {
            clearTimeout(this.batchTimeout)
            this.batchTimeout = null
        }

        if (this.batchQueue.length === 0) return

        const entries = [...this.batchQueue]
        this.batchQueue = []

        try {
            // Try to insert into AuditLog table
            // If table doesn't exist, just log (schema might not be updated)
            await (prisma as any).auditLog?.createMany({
                data: entries.map(e => ({
                    userId: e.userId,
                    action: e.action,
                    resource: e.resource,
                    resourceId: e.resourceId,
                    metadata: e.metadata || {},
                    ipAddress: e.ipAddress,
                    userAgent: e.userAgent,
                    createdAt: new Date(),
                })),
                skipDuplicates: true,
            }).catch(() => {
                // Table might not exist yet, log to console
                logger.debug('AuditLog table not available, logging to console only')
            })
        } catch (error) {
            logger.error('Failed to flush audit logs', {
                error,
                count: entries.length
            })
        }
    }

    /**
     * Query audit logs
     */
    async query(options: AuditQueryOptions): Promise<any[]> {
        try {
            const where: any = {}

            if (options.userId) where.userId = options.userId
            if (options.action) where.action = options.action
            if (options.resource) where.resource = options.resource
            if (options.resourceId) where.resourceId = options.resourceId

            if (options.startDate || options.endDate) {
                where.createdAt = {}
                if (options.startDate) where.createdAt.gte = options.startDate
                if (options.endDate) where.createdAt.lte = options.endDate
            }

            return await (prisma as any).auditLog?.findMany({
                where,
                orderBy: { createdAt: 'desc' },
                take: options.limit || 100,
                skip: options.offset || 0,
            }) || []
        } catch (error) {
            logger.error('Failed to query audit logs', { error })
            return []
        }
    }

    /**
     * Get user activity summary
     */
    async getUserActivity(userId: string, days: number = 30): Promise<{
        totalActions: number
        byAction: Record<string, number>
        byResource: Record<string, number>
    }> {
        try {
            const startDate = new Date()
            startDate.setDate(startDate.getDate() - days)

            const logs = await this.query({
                userId,
                startDate,
                limit: 10000,
            })

            const byAction: Record<string, number> = {}
            const byResource: Record<string, number> = {}

            logs.forEach((log: any) => {
                byAction[log.action] = (byAction[log.action] || 0) + 1
                byResource[log.resource] = (byResource[log.resource] || 0) + 1
            })

            return {
                totalActions: logs.length,
                byAction,
                byResource,
            }
        } catch (error) {
            logger.error('Failed to get user activity', { error })
            return { totalActions: 0, byAction: {}, byResource: {} }
        }
    }
}

// Export singleton
export const audit = new AuditService()
export { AuditService }
