import prisma from '@/lib/prisma'
import { startOfDay, startOfMonth, endOfDay, endOfMonth } from 'date-fns'

export class UsageLimitService {
    /**
     * Check if a user has exceeded their usage limits.
     * Throws an error if limit is exceeded.
     */
    async checkUsageLimit(
        userId: string,
        organizationId: string,
        estimatedCost: number = 0
    ): Promise<void> {
        // 1. Get the user's limits
        const limit = await prisma.memberLimit.findUnique({
            where: {
                organizationId_userId: {
                    organizationId,
                    userId
                }
            }
        })

        // If no limits defined, allow
        if (!limit) return

        // 2. Check Monthly Cost Limit
        if (limit.monthlyCostLimit !== null) {
            const startDate = startOfMonth(new Date())
            const endDate = endOfMonth(new Date())

            const monthlyUsage = await prisma.usageLog.aggregate({
                where: {
                    userId,
                    organizationId,
                    timestamp: {
                        gte: startDate,
                        lte: endDate
                    }
                },
                _sum: {
                    cost: true
                }
            })

            const currentMonthlyCost = monthlyUsage._sum.cost || 0
            if (currentMonthlyCost + estimatedCost > limit.monthlyCostLimit) {
                throw new Error(`Monthly spending limit exceeded. Used: $${currentMonthlyCost.toFixed(2)} / Limit: $${limit.monthlyCostLimit.toFixed(2)}`)
            }
        }

        // 3. Check Daily Cost Limit
        if (limit.dailyCostLimit !== null) {
            const startDate = startOfDay(new Date())
            const endDate = endOfDay(new Date())

            const dailyUsage = await prisma.usageLog.aggregate({
                where: {
                    userId,
                    organizationId,
                    timestamp: {
                        gte: startDate,
                        lte: endDate
                    }
                },
                _sum: {
                    cost: true
                }
            })

            const currentDailyCost = dailyUsage._sum.cost || 0
            if (currentDailyCost + estimatedCost > limit.dailyCostLimit) {
                throw new Error(`Daily spending limit exceeded. Used: $${currentDailyCost.toFixed(2)} / Limit: $${limit.dailyCostLimit.toFixed(2)}`)
            }
        }

        // 4. Check Token Limits (Optional, implementation similar to cost)
        // ...
    }

    /**
     * Get limits and current usage for a user
     */
    async getMemberLimits(userId: string, organizationId: string) {
        const limit = await prisma.memberLimit.findUnique({
            where: {
                organizationId_userId: {
                    organizationId,
                    userId
                }
            }
        })

        // Calculate current usage
        const now = new Date()

        // Monthly
        const monthlyUsage = await prisma.usageLog.aggregate({
            where: {
                userId,
                organizationId,
                timestamp: {
                    gte: startOfMonth(now),
                    lte: endOfMonth(now)
                }
            },
            _sum: { cost: true, totalTokens: true }
        })

        // Daily
        const dailyUsage = await prisma.usageLog.aggregate({
            where: {
                userId,
                organizationId,
                timestamp: {
                    gte: startOfDay(now),
                    lte: endOfDay(now)
                }
            },
            _sum: { cost: true, totalTokens: true }
        })

        return {
            limits: limit,
            usage: {
                dailyCost: dailyUsage._sum.cost || 0,
                monthlyCost: monthlyUsage._sum.cost || 0,
                dailyTokens: dailyUsage._sum.totalTokens || 0,
                monthlyTokens: monthlyUsage._sum.totalTokens || 0
            }
        }
    }

    /**
     * Update limits for a user
     */
    async updateMemberLimits(
        userId: string,
        organizationId: string,
        data: {
            dailyCostLimit?: number | null
            monthlyCostLimit?: number | null
            dailyTokenLimit?: number | null
            monthlyTokenLimit?: number | null
        }
    ) {
        return await prisma.memberLimit.upsert({
            where: {
                organizationId_userId: {
                    organizationId,
                    userId
                }
            },
            create: {
                organizationId,
                userId,
                ...data
            },
            update: data
        })
    }
}

export const usageLimitService = new UsageLimitService()
