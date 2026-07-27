import { prisma } from '@/lib/prisma'
import { notificationService } from '@/lib/notifications/notification.service'

export class ExportService {
    async createExportRequest(organizationId: string, userId: string, format: 'JSON' | 'CSV' = 'JSON') {
        return prisma.exportRequest.create({
            data: {
                organizationId,
                userId,
                status: 'PENDING',
                format
            }
        })
    }

    async processExport(requestId: string) {
        const request = await prisma.exportRequest.findUnique({
            where: { id: requestId },
            include: { organization: true }
        })

        if (!request) throw new Error('Export request not found')

        await prisma.exportRequest.update({
            where: { id: requestId },
            data: { status: 'PROCESSING' }
        })

        try {
            const data = await this.gatherData(request.organizationId)
            const url = await this.uploadData(data, request.id, request.format)

            await prisma.exportRequest.update({
                where: { id: requestId },
                data: {
                    status: 'COMPLETED',
                    url,
                    completedAt: new Date(),
                    expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
                }
            })

            // Send notification
            const user = await prisma.user.findUnique({ where: { id: request.userId } })
            if (user?.email) {
                await notificationService.sendDirect({
                    id: `export_${requestId}`,
                    userId: request.userId,
                    organizationId: request.organizationId,
                    type: 'WEEKLY_COST_REPORT',
                    priority: 'LOW',
                    title: 'Data Export Ready',
                    message: `Your data export (${request.format}) is ready for download.`,
                    data: { url }
                }, [{ type: 'EMAIL', destination: user.email }])
            }
        } catch (error) {
            console.error('Export failed:', error)
            await prisma.exportRequest.update({
                where: { id: requestId },
                data: { status: 'FAILED' }
            })
            throw error
        }
    }

    private async gatherData(organizationId: string) {
        // Fetch all data for the organization
        // We use a transaction to ensure consistency if needed, but for export a single query is fine
        // Note: For very large orgs, this should be streamed or paginated
        const organization = await prisma.organization.findUnique({
            where: { id: organizationId },
            include: {
                users: {
                    include: {
                        threads: {
                            include: {
                                messages: true
                            }
                        },
                        usageLogs: true,
                        apiKeys: true
                    }
                },
                departments: true,
                apiKeys: true,
                budgets: true,
                usageLogs: true
            }
        })

        return organization
    }

    private async uploadData(data: any, requestId: string, format: string) {
        // Mock upload to S3
        // In production, this would use AWS SDK or similar
        console.log(`Uploading export ${requestId} (${format})...`)

        // Simulate delay
        await new Promise(resolve => setTimeout(resolve, 1000))

        // Return a mock URL
        // In a real app, this would be a signed URL
        return `https://storage.example.com/exports/${requestId}.${format.toLowerCase()}`
    }
}

export const exportService = new ExportService()
