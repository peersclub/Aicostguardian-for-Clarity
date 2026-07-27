// API Route Test: /api/dashboard/metrics
/// <reference types="jest" />

import { mockPrisma, mockPrismaUser, mockOrganization, mockUsageLog, mockBudget } from '../__mocks__/prisma'
import { mockSession } from '../__mocks__/auth'
import { mockCacheService, mockBackgroundAnalyticsService, resetServiceMocks } from '../__mocks__/services'

// Mock all dependencies BEFORE imports
jest.mock('@/lib/prisma', () => ({ prisma: mockPrisma }))
jest.mock('@/lib/api/with-auth', () => ({
    // withAuth wraps the handler - we return the handler directly to bypass auth
    withAuth: (handler: any) => handler
}))
jest.mock('@/lib/cache/cache-service', () => ({ cacheService: mockCacheService }))
jest.mock('@/lib/services/background-analytics.service', () => ({
    backgroundAnalyticsService: mockBackgroundAnalyticsService
}))
jest.mock('@/lib/services/executive-metrics.service', () => ({
    executiveMetricsService: {}
}))
jest.mock('@/lib/services/predictive-analytics.service', () => ({
    predictiveAnalyticsService: {}
}))

import { GET as OriginalGET } from '@/app/(main)/api/dashboard/metrics/route'

// Cast GET to accept session as second argument (we bypassed withAuth in mock)
const GET = OriginalGET as (request: any, session: any) => Promise<Response>

// Create a minimal mock request object (NextRequest conflicts with whatwg-fetch polyfill)
const createMockRequest = (path: string = '/api/dashboard/metrics', params: string = '') => ({
    url: `http://localhost${path}${params ? '?' + params : ''}`,
    nextUrl: new URL(`http://localhost${path}${params ? '?' + params : ''}`),
}) as any

describe('GET /api/dashboard/metrics', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        resetServiceMocks()

        // Default: no cache
        mockCacheService.get.mockResolvedValue(null)
        mockCacheService.set.mockResolvedValue(undefined)

        // Restore default mock implementations after reset
        mockBackgroundAnalyticsService.getPrecomputedAnalytics.mockResolvedValue({
            calculatedMetrics: {
                efficiency: 85,
                riskScore: 25,
                forecastAccuracy: 78,
                complianceScore: 92,
                savingsOpportunity: 150,
            },
            performanceMetrics: {
                responseTime: 250,
                availability: 99.9,
                errorRate: 0.1,
                throughput: 100,
            },
            forecasts: [
                { date: '2024-01-16', predictedCost: 95.5, confidence: 85 },
                { date: '2024-01-17', predictedCost: 98.2, confidence: 83 },
            ],
            patterns: [
                {
                    type: 'spike',
                    description: 'Cost spike detected',
                    impact: 'High',
                    confidence: 78,
                },
            ],
            optimizations: [
                {
                    recommendation: 'Optimize model usage',
                    savingsPotential: 125.50,
                    confidence: 0.82,
                },
            ],
        })
        mockBackgroundAnalyticsService.triggerRefresh.mockResolvedValue(undefined)
    })

    describe('Success Cases', () => {
        it('should return dashboard metrics for authenticated users', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([mockUsageLog])
            mockPrisma.budget.findMany.mockResolvedValue([mockBudget])
            mockPrisma.user.count.mockResolvedValue(5)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            const request = createMockRequest()
            const response = await GET(request, mockSession)

            expect(response.status).toBe(200)
            const data = await response.json()
            expect(data).toHaveProperty('executiveMetrics')
            expect(data).toHaveProperty('providers')
        })
    })

    describe('Caching', () => {
        it('should return cached data when available', async () => {
            const cachedData = {
                executiveMetrics: { totalSpend: 1000 },
                providers: [],
                teamMetrics: {},
                forecastData: [],
                businessInsights: [],
                alerts: [],
            }
            mockCacheService.get.mockResolvedValue(cachedData)

            const request = createMockRequest()
            const response = await GET(request, mockSession)
            const data = await response.json()

            expect(response.status).toBe(200)
            expect(data).toEqual(cachedData)
            expect(mockPrisma.user.findUnique).not.toHaveBeenCalled()
        })

        it('should cache response after fetching from database', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([mockUsageLog])
            mockPrisma.budget.findMany.mockResolvedValue([mockBudget])
            mockPrisma.user.count.mockResolvedValue(5)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            const request = createMockRequest('/api/dashboard/metrics', 'timeframe=7d')
            await GET(request, mockSession)

            expect(mockCacheService.set).toHaveBeenCalledWith(
                expect.any(String),
                expect.objectContaining({
                    executiveMetrics: expect.any(Object),
                    providers: expect.any(Array),
                }),
                expect.objectContaining({
                    strategy: 'short', // 7d uses short cache
                    tags: expect.arrayContaining(['dashboard']),
                })
            )
        })

        it('should use different cache strategies for different timeframes', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([])
            mockPrisma.budget.findMany.mockResolvedValue([])
            mockPrisma.user.count.mockResolvedValue(0)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            // 30d should use 'medium' cache
            const request = createMockRequest('/api/dashboard/metrics', 'timeframe=30d')
            await GET(request, mockSession)

            expect(mockCacheService.set).toHaveBeenCalledWith(
                expect.any(String),
                expect.any(Object),
                expect.objectContaining({
                    strategy: 'medium',
                })
            )
        })
    })

    describe('Timeframe Filtering', () => {
        it('should default to 30 days when no timeframe specified', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([])
            mockPrisma.budget.findMany.mockResolvedValue([])
            mockPrisma.user.count.mockResolvedValue(0)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            const request = createMockRequest()
            await GET(request, mockSession)

            const usageQuery = mockPrisma.usageLog.findMany.mock.calls[0][0]
            const startDate = usageQuery.where.timestamp.gte
            const daysDiff = Math.floor((Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24))

            expect(daysDiff).toBeGreaterThanOrEqual(29)
            expect(daysDiff).toBeLessThanOrEqual(31)
        })

        it('should filter by 7 days when timeframe=7d', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([])
            mockPrisma.budget.findMany.mockResolvedValue([])
            mockPrisma.user.count.mockResolvedValue(0)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            const request = createMockRequest('/api/dashboard/metrics', 'timeframe=7d')
            await GET(request, mockSession)

            const usageQuery = mockPrisma.usageLog.findMany.mock.calls[0][0]
            const startDate = usageQuery.where.timestamp.gte
            const daysDiff = Math.floor((Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24))

            expect(daysDiff).toBeGreaterThanOrEqual(6)
            expect(daysDiff).toBeLessThanOrEqual(8)
        })
    })

    describe('Executive Metrics Calculation', () => {
        it('should calculate total spend from usage logs', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([
                { ...mockUsageLog, cost: 50.25 },
                { ...mockUsageLog, cost: 75.50 },
                { ...mockUsageLog, cost: 100.00 },
            ])
            mockPrisma.budget.findMany.mockResolvedValue([mockBudget])
            mockPrisma.user.count.mockResolvedValue(5)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            const request = createMockRequest()
            const response = await GET(request, mockSession)
            const data = await response.json()

            expect(data.executiveMetrics.totalSpend).toBe(225.75)
        })

        it('should calculate budget utilization correctly', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([
                { ...mockUsageLog, cost: 1500 }, // Half of 3000 budget
            ])
            mockPrisma.budget.findMany.mockResolvedValue([
                { ...mockBudget, amount: 3000, period: 'MONTHLY' },
            ])
            mockPrisma.user.count.mockResolvedValue(5)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            const request = createMockRequest()
            const response = await GET(request, mockSession)
            const data = await response.json()

            expect(data.executiveMetrics.budgetUtilization).toBe(50) // 1500/3000 * 100
        })

        it('should aggregate provider breakdown correctly', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([
                { ...mockUsageLog, provider: 'openai', cost: 100, totalTokens: 1000 },
                { ...mockUsageLog, provider: 'openai', cost: 50, totalTokens: 500 },
                { ...mockUsageLog, provider: 'anthropic', cost: 75, totalTokens: 750 },
            ])
            mockPrisma.budget.findMany.mockResolvedValue([])
            mockPrisma.user.count.mockResolvedValue(5)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            const request = createMockRequest()
            const response = await GET(request, mockSession)
            const data = await response.json()

            const openaiProvider = data.providers.find((p: any) => p.name === 'openai')
            const anthropicProvider = data.providers.find((p: any) => p.name === 'anthropic')

            expect(openaiProvider.spend).toBe(150)
            expect(openaiProvider.requests).toBe(2)
            expect(openaiProvider.tokens).toBe(1500)
            expect(anthropicProvider.spend).toBe(75)
            expect(anthropicProvider.requests).toBe(1)
        })
    })

    describe('Pre-computed Analytics', () => {
        it('should use pre-computed analytics when available', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([mockUsageLog])
            mockPrisma.budget.findMany.mockResolvedValue([])
            mockPrisma.user.count.mockResolvedValue(5)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            const request = createMockRequest()
            const response = await GET(request, mockSession)
            const data = await response.json()

            expect(mockBackgroundAnalyticsService.getPrecomputedAnalytics).toHaveBeenCalled()
            expect(data.executiveMetrics.efficiency).toBe(85)
            expect(data.executiveMetrics.riskScore).toBe(25)
        })

        it('should handle skipAnalytics parameter', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organization: mockOrganization,
            })
            mockPrisma.usageLog.findMany.mockResolvedValue([{ ...mockUsageLog, cost: 1000 }])
            mockPrisma.budget.findMany.mockResolvedValue([])
            mockPrisma.user.count.mockResolvedValue(5)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            mockBackgroundAnalyticsService.getPrecomputedAnalytics.mockResolvedValue(null)

            const request = createMockRequest('/api/dashboard/metrics', 'skipAnalytics=true')
            const response = await GET(request, mockSession)
            const data = await response.json()

            // Should return simple estimates
            expect(data.forecastData).toHaveLength(3)
            expect(data.forecastData[0].period).toBe('Next Week')
            expect(data.forecastData[0].spend).toBe(250) // 25% of 1000
        })
    })

    describe('Organization Creation', () => {
        it('should create organization for user without one', async () => {
            mockPrisma.user.findUnique.mockResolvedValue({
                ...mockPrismaUser,
                organizationId: null,
                organization: null,
            })

            mockPrisma.organizationMember.findFirst.mockResolvedValue(null)
            mockPrisma.organization.create.mockResolvedValue(mockOrganization)
            mockPrisma.organizationMember.create.mockResolvedValue({})
            mockPrisma.user.update.mockResolvedValue({
                ...mockPrismaUser,
                organizationId: mockOrganization.id,
            })

            mockPrisma.usageLog.findMany.mockResolvedValue([])
            mockPrisma.budget.findMany.mockResolvedValue([])
            mockPrisma.user.count.mockResolvedValue(1)
            mockPrisma.alert.findMany.mockResolvedValue([])
            mockPrisma.$queryRaw.mockResolvedValue([])

            const request = createMockRequest()
            const response = await GET(request, mockSession)

            expect(response.status).toBe(200)
            expect(mockPrisma.organizationMember.findFirst).toHaveBeenCalled()
            expect(mockPrisma.organization.create).toHaveBeenCalledWith({
                data: expect.objectContaining({
                    name: expect.stringContaining("'s Organization"),
                    domain: 'example.com',
                }),
            })
            expect(mockPrisma.organizationMember.create).toHaveBeenCalled()
            expect(mockPrisma.user.update).toHaveBeenCalled()
        })
    })

    describe('Error Handling', () => {
        it('should return 404 when user not found', async () => {
            mockPrisma.user.findUnique.mockResolvedValue(null)

            const request = createMockRequest()
            const response = await GET(request, mockSession)

            expect(response.status).toBe(404)
            const data = await response.json()
            expect(data.error).toBe('User not found')
        })

        it('should return 500 on database error', async () => {
            mockPrisma.user.findUnique.mockRejectedValue(new Error('Database connection failed'))

            const request = createMockRequest()
            const response = await GET(request, mockSession)

            expect(response.status).toBe(500)
            const data = await response.json()
            expect(data.error).toBe('Failed to fetch dashboard metrics')
        })
    })
})
