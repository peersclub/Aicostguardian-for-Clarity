import { rest } from 'msw'
import { DashboardData } from '@/types/dashboard'
import { ApiKeyStatus } from '@/types/api'

// Mock dashboard data
const mockDashboardData: DashboardData = {
    executiveMetrics: {
        totalSpend: 12450,
        spendChange: 12.5,
        activeUsers: 127,
        userChange: 15.7,
        costPerUser: 98.03,
        costPerUserChange: -3.2,
        roi: 3.2,
        roiChange: 5.1,
    },
    businessInsights: [
        {
            title: 'Cost Optimization Opportunity',
            description: 'Switch to Claude 3.5 Sonnet for 40% cost reduction',
            impact: 'High',
            effort: 'medium',
            priority: 'high',
            category: 'cost',
            confidence: 0.85,
            timeframe: '2 weeks',
            action: 'Review and implement',
        },
    ],
    performanceMetrics: {
        latency: 1.2,
        latencyChange: -5.3,
        errorRate: 0.5,
        errorRateChange: -12.1,
        uptime: 99.9,
        uptimeChange: 0.1,
        providers: [
            {
                id: '1',
                name: 'OpenAI',
                spend: 5200,
                share: 41.8,
                change: 5.2,
                trend: 'up',
                status: 'good',
                performance: 95,
                reliability: 99.5,
                costEfficiency: 88,
                recommendation: 'Continue current usage',
            },
        ],
    },
    forecastData: [
        {
            period: 'Jan 2024',
            spend: 10200,
            confidence: 0.85,
            status: 'projected',
        },
    ],
    teamMetrics: {
        totalUsers: 150,
        activeUsers: 127,
        powerUsers: 25,
        avgUsagePerUser: 450,
        topDepartments: [
            {
                id: '1',
                name: 'Engineering',
                spend: 6800,
                budget: 8000,
                utilization: 85,
                userCount: 45,
                topModel: 'GPT-4',
            },
        ],
    },
    alerts: [],
    lastUpdated: new Date().toISOString(),
}

//Mock API key status
const mockApiKeyStatus: ApiKeyStatus = {
    hasKeys: true,
    providers: ['openai', 'anthropic'],
    missing: ['google'],
}

// Mock usage data
const mockUsageData = {
    usage: [
        {
            id: '1',
            timestamp: new Date().toISOString(),
            provider: 'OpenAI',
            model: 'gpt-4',
            tokens: 1500,
            cost: 0.03,
        },
    ],
    totalCost: 245.50,
    totalTokens: 125000,
}

// Mock API keys
const mockApiKeys = [
    {
        id: '1',
        name: 'OpenAI Production Key',
        provider: 'openai',
        keyPreview: 'sk-...abc123',
        createdAt: new Date().toISOString(),
        lastUsed: new Date().toISOString(),
    },
]

// Mock user profile
const mockUserProfile = {
    id: '1',
    name: 'Test User',
    email: 'test@example.com',
    role: 'USER',
    organizationId: 'org-1',
    createdAt: new Date().toISOString(),
}

// Helper to create handlers for multiple base URLs
const BASE_URLS = ['http://localhost:3000', 'http://localhost']

// Helper function to create handlers for both base URLs
function createHandlers() {
    const handlers: ReturnType<typeof rest.get>[] = []

    for (const BASE_URL of BASE_URLS) {
        handlers.push(
            // Dashboard metrics endpoint
            rest.get(`${BASE_URL}/api/dashboard/metrics`, (req, res, ctx) => {
                return res(ctx.json(mockDashboardData))
            }),

            // API key status endpoint
            rest.get(`${BASE_URL}/api/keys/status`, (req, res, ctx) => {
                return res(ctx.json(mockApiKeyStatus))
            }),

            // Usage data endpoint
            rest.get(`${BASE_URL}/api/usage`, (req, res, ctx) => {
                return res(ctx.json(mockUsageData))
            }),

            // API keys list endpoint
            rest.get(`${BASE_URL}/api/keys`, (req, res, ctx) => {
                return res(ctx.json(mockApiKeys))
            }),

            // Create API key endpoint
            rest.post(`${BASE_URL}/api/keys`, async (req, res, ctx) => {
                const body = await req.json()
                return res(
                    ctx.status(201),
                    ctx.json({
                        id: '2',
                        name: body?.name || 'New Key',
                        provider: body?.provider || 'openai',
                        keyPreview: 'sk-...xyz789',
                        createdAt: new Date().toISOString(),
                    })
                )
            }),

            // Delete API key endpoint
            rest.delete(`${BASE_URL}/api/keys/:id`, (req, res, ctx) => {
                return res(ctx.json({ success: true }))
            }),

            // User profile endpoint
            rest.get(`${BASE_URL}/api/user/profile`, (req, res, ctx) => {
                return res(ctx.json(mockUserProfile))
            }),

            // Update user profile endpoint
            rest.patch(`${BASE_URL}/api/user/profile`, async (req, res, ctx) => {
                const body = await req.json()
                return res(
                    ctx.json({
                        ...mockUserProfile,
                        ...body,
                    })
                )
            }),

            // Auth endpoints
            rest.post(`${BASE_URL}/api/auth/signin`, async (req, res, ctx) => {
                const body = await req.json()
                if (body?.email === 'test@example.com') {
                    return res(
                        ctx.json({
                            user: mockUserProfile,
                            token: 'mock-jwt-token',
                        })
                    )
                }
                return res(
                    ctx.status(401),
                    ctx.json({ error: 'Invalid credentials' })
                )
            }),

            // Error scenario for testing
            rest.get(`${BASE_URL}/api/dashboard/metrics/error`, (req, res, ctx) => {
                return res(
                    ctx.status(500),
                    ctx.json({ error: 'Internal server error' })
                )
            }),

            // CO2 live stats endpoint
            rest.get(`${BASE_URL}/api/co2/live-stats`, (req, res, ctx) => {
                return res(ctx.json({
                    today: { savedGrams: 245.5 },
                    week: { savedGrams: 1250.3 },
                    recentUpdates: []
                }))
            })
        )
    }

    // Add catch-all handlers last
    for (const BASE_URL of BASE_URLS) {
        handlers.push(
            rest.get(`${BASE_URL}/api/*`, (req, res, ctx) => {
                console.warn(`Unhandled API request: ${req.url}`)
                return res(ctx.json({}))
            })
        )
    }

    return handlers
}

export const handlers = createHandlers()
