import { prisma } from '@/lib/prisma'
import { auditService } from './audit.service'
import { notificationService } from '@/lib/notifications/notification.service'

export class UserService {
    async deleteUser(userId: string, organizationId: string, performedBy: string) {
        // 1. Verify user belongs to organization
        const user = await prisma.user.findUnique({
            where: { id: userId },
            include: { organization: true }
        })

        if (!user || user.organizationId !== organizationId) {
            throw new Error('User not found in organization')
        }

        // 2. Anonymize or Delete?
        // GDPR allows deletion.
        // We need to be careful with referential integrity.
        // Prisma `onDelete: Cascade` handles most, but we might want to keep some logs anonymized.

        // For now, we will perform a hard delete of the user, which cascades to:
        // - Accounts, Sessions, ApiKeys, UsageLogs, Messages, etc.
        // However, some things like `AuditLog` set userId to null (onDelete: SetNull).

        try {
            await prisma.$transaction(async (tx) => {
                // Delete user
                await tx.user.delete({
                    where: { id: userId }
                })

                // Log the action
                await auditService.log({
                    action: 'USER_DELETION',
                    severity: 'CRITICAL',
                    organizationId,
                    targetId: userId,
                    targetType: 'User',
                    metadata: { deletedEmail: user.email },
                    userId: performedBy
                })

                // Notify Admin
                const admin = await prisma.user.findUnique({ where: { id: performedBy } })
                if (admin?.email) {
                    await notificationService.sendDirect({
                        id: `user_del_${userId}`,
                        userId: performedBy,
                        organizationId,
                        type: 'SUSPICIOUS_ACTIVITY',
                        priority: 'HIGH',
                        title: 'User Deleted (GDPR)',
                        message: `User ${user.email} has been permanently deleted from the system.`,
                        data: { deletedUser: user.email }
                    }, [{ type: 'EMAIL', destination: admin.email }])
                }
            })
        } catch (error) {
            console.error('Failed to delete user:', error)
            throw error
        }
    }

    async searchUsers(organizationId: string, query: string) {
        return prisma.user.findMany({
            where: {
                organizationId,
                OR: [
                    { name: { contains: query, mode: 'insensitive' } },
                    { email: { contains: query, mode: 'insensitive' } }
                ]
            },
            select: {
                id: true,
                name: true,
                email: true,
                role: true,
                createdAt: true
            },
            take: 10
        })
    }
}

export const userService = new UserService()
