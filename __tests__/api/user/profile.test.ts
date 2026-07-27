// API Route Test: /api/user/profile
/// <reference types="jest" />

import { mockPrisma, mockPrismaUser, mockOrganization, mockApiKey } from '../__mocks__/prisma'
import { mockSession } from '../__mocks__/auth'

// Mock dependencies FIRST before any imports
jest.mock('@/lib/prisma', () => ({
    prisma: mockPrisma,
}))

// Get the mocked getServerSession from jest.setup.js
import { getServerSession } from 'next-auth'
import { GET } from '@/app/(main)/api/user/profile/route'

const mockGetServerSession = getServerSession as jest.MockedFunction<typeof getServerSession>

// Create a minimal mock request object (NextRequest conflicts with whatwg-fetch polyfill)
const createMockRequest = () => ({
    url: 'http://localhost:3000/api/user/profile',
    nextUrl: new URL('http://localhost:3000/api/user/profile'),
}) as any

describe('GET /api/user/profile', () => {
    beforeEach(() => {
        jest.clearAllMocks()
    })

    describe('Authentication', () => {
        it('should return 401 for unauthenticated requests', async () => {
            mockGetServerSession.mockResolvedValue(null)

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })

        it('should return 401 when session has no email', async () => {
            mockGetServerSession.mockResolvedValue({ user: {} } as any)

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(401)
            expect(data.error).toBe('Unauthorized')
        })
    })

    describe('Success Cases', () => {
        it('should return complete user profile with all fields', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
                apiKeys: [{ ...mockApiKey, isActive: true }],
            })

            // Mock usage aggregations
            mockPrisma.usageLog.aggregate
                .mockResolvedValueOnce({ _sum: { cost: 25.50 } }) // Daily
                .mockResolvedValueOnce({ _sum: { cost: 450.75 } }) // Monthly

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data).toMatchObject({
                id: mockPrismaUser.id,
                name: mockPrismaUser.name,
                email: mockPrismaUser.email,
                hasApiKeys: true,
                subscription: mockOrganization.subscription,
                limits: {
                    dailyUsed: 25.50,
                    dailyLimit: 100,
                    monthlyUsed: 450.75,
                    monthlyLimit: mockOrganization.spendLimit,
                },
            })
        })

        it('should mark hasApiKeys as false when no active keys', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
                apiKeys: [{ ...mockApiKey, isActive: false }], // Inactive key
            })

            mockPrisma.usageLog.aggregate
                .mockResolvedValueOnce({ _sum: { cost: 0 } })
                .mockResolvedValueOnce({ _sum: { cost: 0 } })

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.hasApiKeys).toBe(false)
        })

        it('should handle null usage sums gracefully', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
                apiKeys: [],
            })

            // Mock null usage (no usage logs)
            mockPrisma.usageLog.aggregate
                .mockResolvedValueOnce({ _sum: { cost: null } })
                .mockResolvedValueOnce({ _sum: { cost: null } })

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.limits.dailyUsed).toBe(0)
            expect(data.limits.monthlyUsed).toBe(0)
        })

        it('should use default subscription when organization has none', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: { ...mockOrganization, subscription: null },
                apiKeys: [],
            })

            mockPrisma.usageLog.aggregate
                .mockResolvedValue({ _sum: { cost: 0 } })

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.subscription).toBe('FREE')
        })

        it('should handle missing organization gracefully', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: null,
                apiKeys: [],
            })

            mockPrisma.usageLog.aggregate
                .mockResolvedValue({ _sum: { cost: 0 } })

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.limits.monthlyLimit).toBe(3000) // Default when no org
        })
    })

    describe('Error Cases', () => {
        it('should return 404 when user not found', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)
            mockPrisma.user.findUnique.mockResolvedValue(null)

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(404)
            expect(data.error).toBe('User not found')
        })

        it('should return 500 on database error', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)
            mockPrisma.user.findUnique.mockRejectedValue(new Error('Database error'))

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(500)
            expect(data.error).toBe('Internal server error')
        })

        it('should continue with defaults if usage query fails', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
                apiKeys: [],
            })

            // Usage query fails but doesn't crash
            mockPrisma.usageLog.aggregate.mockRejectedValue(new Error('Usage query failed'))

            const response = await GET(createMockRequest())
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data.limits.dailyUsed).toBe(0)
            expect(data.limits.monthlyUsed).toBe(0)
        })
    })

    describe('Database Queries', () => {
        it('should include organization and apiKeys in user query', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
                apiKeys: [],
            })

            mockPrisma.usageLog.aggregate.mockResolvedValue({ _sum: { cost: 0 } })

            await GET(createMockRequest())

            expect(mockPrisma.user.findUnique).toHaveBeenCalledWith({
                where: { email: mockSession.user.email },
                include: {
                    organization: true,
                    apiKeys: {
                        select: {
                            id: true,
                            provider: true,
                            isActive: true,
                        },
                    },
                },
            })
        })

        it('should query daily usage starting from midnight today', async () => {
            mockGetServerSession.mockResolvedValue(mockSession)

            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
                apiKeys: [],
            })

            mockPrisma.usageLog.aggregate.mockResolvedValue({ _sum: { cost: 0 } })

            await GET(createMockRequest())

            const dailyCall = mockPrisma.usageLog.aggregate.mock.calls[0][0]
            const todayMidnight = new Date(new Date().setHours(0, 0, 0, 0))

            expect(dailyCall.where.timestamp.gte.getTime()).toBeGreaterThanOrEqual(todayMidnight.getTime() - 1000)
            expect(dailyCall.where.timestamp.gte.getTime()).toBeLessThanOrEqual(todayMidnight.getTime() + 1000)
        })
    })
})
