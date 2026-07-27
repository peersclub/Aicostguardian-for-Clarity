import { ApiClient } from '@/lib/api-client'
import { server } from '../mocks/server'
import { rest } from 'msw'

// Enable API mocking before tests
beforeAll(() => server.listen())

// Reset any request handlers that we may add during the tests,
// so they don't affect other tests
afterEach(() => server.resetHandlers())

// Clean up after the tests are finished
afterAll(() => server.close())

describe('ApiClient', () => {
    describe('getDashboardData', () => {
        it('should fetch dashboard data successfully', async () => {
            const data = await ApiClient.getDashboardData()

            expect(data).toBeDefined()
            expect(data.executiveMetrics).toBeDefined()
            expect(data.executiveMetrics.totalSpend).toBe(12450)
            expect(data.businessInsights).toHaveLength(1)
        })

        it('should throw error on failed request', async () => {
            // Override the handler for this test
            server.use(
                rest.get('/api/dashboard/metrics', (req, res, ctx) => {
                    return res(
                        ctx.status(500),
                        ctx.json({ error: 'Internal server error' })
                    )
                })
            )

            await expect(ApiClient.getDashboardData()).rejects.toThrow()
        })
    })

    describe('getApiKeyStatus', () => {
        it('should fetch API key status successfully', async () => {
            const status = await ApiClient.getApiKeyStatus()

            expect(status).toBeDefined()
            expect(status.hasKeys).toBe(true)
            expect(status.providers).toContain('openai')
            expect(status.providers).toContain('anthropic')
            expect(status.missing).toContain('google')
        })

        it('should handle network errors', async () => {
            server.use(
                rest.get('/api/keys/status', (req, res, ctx) => {
                    return res(ctx.status(500))
                })
            )

            await expect(ApiClient.getApiKeyStatus()).rejects.toThrow()
        })
    })
})
