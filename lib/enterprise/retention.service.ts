import { prisma } from '@/lib/prisma'

export class RetentionService {
    async getPolicy(organizationId: string) {
        return prisma.retentionPolicy.findUnique({
            where: { organizationId }
        })
    }

    async updatePolicy(organizationId: string, policy: { messagesDays: number, logsDays: number, backupsDays: number }) {
        return prisma.retentionPolicy.upsert({
            where: { organizationId },
            update: policy,
            create: {
                organizationId,
                ...policy
            }
        })
    }

    async runRetentionPolicy(organizationId: string) {
        const policy = await this.getPolicy(organizationId)
        if (!policy) return

        const now = new Date()

        // 1. Clean up messages
        if (policy.messagesDays > 0) {
            const cutoff = new Date(now.getTime() - policy.messagesDays * 24 * 60 * 60 * 1000)
            await prisma.message.deleteMany({
                where: {
                    thread: { organizationId },
                    createdAt: { lt: cutoff }
                }
            })
        }

        // 2. Clean up logs
        if (policy.logsDays > 0) {
            const cutoff = new Date(now.getTime() - policy.logsDays * 24 * 60 * 60 * 1000)
            await prisma.usageLog.deleteMany({
                where: {
                    organizationId,
                    timestamp: { lt: cutoff }
                }
            })
        }

        // 3. Clean up backups
        if (policy.backupsDays > 0) {
            const cutoff = new Date(now.getTime() - policy.backupsDays * 24 * 60 * 60 * 1000)
            await prisma.backup.deleteMany({
                where: {
                    organizationId,
                    createdAt: { lt: cutoff }
                }
            })
        }
    }
}

export const retentionService = new RetentionService()
