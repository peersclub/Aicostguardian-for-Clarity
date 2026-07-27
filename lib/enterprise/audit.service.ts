import { prisma } from '@/lib/prisma'
import { notificationService } from '@/lib/notifications/notification.service'

export class AuditService {
    async log(data: {
        action: string
        severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
        userId?: string
        organizationId?: string
        targetId?: string
        targetType?: string
        metadata?: any
        ipAddress?: string
        userAgent?: string
        success?: boolean
        errorMessage?: string
    }) {
        try {
            await prisma.auditLog.create({
                data: {
                    action: data.action,
                    severity: data.severity,
                    userId: data.userId,
                    organizationId: data.organizationId,
                    targetId: data.targetId,
                    targetType: data.targetType,
                    metadata: data.metadata,
                    ipAddress: data.ipAddress,
                    userAgent: data.userAgent,
                    success: data.success ?? true,
                    errorMessage: data.errorMessage
                }
            })

            // Trigger notification for CRITICAL events
            if (data.severity === 'CRITICAL' && data.organizationId) {
                // Find organization admins
                const admins = await prisma.user.findMany({
                    where: {
                        organizationId: data.organizationId,
                        role: { in: ['ADMIN', 'SUPER_ADMIN'] }
                    }
                })

                for (const admin of admins) {
                    if (admin.email) {
                        await notificationService.sendDirect({
                            id: `audit_${Date.now()}`,
                            userId: admin.id,
                            organizationId: data.organizationId,
                            type: 'SUSPICIOUS_ACTIVITY',
                            priority: 'CRITICAL',
                            title: `Critical Security Event: ${data.action}`,
                            message: `A critical security event occurred. Action: ${data.action}. User: ${data.userId || 'System'}.`,
                            data: { ...data }
                        }, [{ type: 'EMAIL', destination: admin.email }])
                    }
                }
            }

        } catch (error) {
            console.error('Failed to create audit log:', error)
        }
    }

    async getLogs(organizationId: string, limit = 100) {
        return prisma.auditLog.findMany({
            where: { organizationId },
            orderBy: { createdAt: 'desc' },
            take: limit,
            include: { user: { select: { name: true, email: true } } }
        })
    }
}

export const auditService = new AuditService()
