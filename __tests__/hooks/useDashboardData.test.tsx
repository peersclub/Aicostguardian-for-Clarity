import { renderHook, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useDashboardData, useApiKeyStatus } from '@/hooks/useDashboardData'
import { server } from '../mocks/server'
import { rest } from 'msw'

// Note: MSW server is set up globally in jest.setup.js

// Helper to create a wrapper with QueryClient
function createWrapper() {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: {
                retry: false,
            },
        },
    })
    return ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
}

describe('useDashboardData', () => {
    it('should fetch dashboard data successfully', async () => {
        const { result } = renderHook(() => useDashboardData(), {
            wrapper: createWrapper(),
        })

        // Initially loading
        expect(result.current.isLoading).toBe(true)

        // Wait for the data to be fetched
        await waitFor(() => expect(result.current.isSuccess).toBe(true))

        expect(result.current.data).toBeDefined()
        expect(result.current.data?.executiveMetrics.totalSpend).toBe(12450)
        expect(result.current.error).toBeNull()
    })

    it('should handle errors', async () => {
        // Override handlers for both URL patterns
        server.use(
            rest.get('http://localhost:3000/api/dashboard/metrics', (req, res, ctx) => {
                return res(
                    ctx.status(500),
                    ctx.json({ error: 'Server error' })
                )
            }),
            rest.get('http://localhost/api/dashboard/metrics', (req, res, ctx) => {
                return res(
                    ctx.status(500),
                    ctx.json({ error: 'Server error' })
                )
            })
        )

        const { result } = renderHook(() => useDashboardData(), {
            wrapper: createWrapper(),
        })

        await waitFor(() => expect(result.current.isError).toBe(true))

        expect(result.current.error).toBeDefined()
        expect(result.current.data).toBeUndefined()
    })
})

describe('useApiKeyStatus', () => {
    it('should fetch API key status successfully', async () => {
        const { result } = renderHook(() => useApiKeyStatus(), {
            wrapper: createWrapper(),
        })

        await waitFor(() => expect(result.current.isSuccess).toBe(true))

        expect(result.current.data).toBeDefined()
        expect(result.current.data?.hasKeys).toBe(true)
        expect(result.current.data?.providers).toContain('openai')
    })

    it('should refetch data correctly', async () => {
        const { result } = renderHook(() => useApiKeyStatus(), {
            wrapper: createWrapper(),
        })

        await waitFor(() => expect(result.current.isSuccess).toBe(true))

        // Trigger refetch
        result.current.refetch()

        await waitFor(() => expect(result.current.isFetching).toBe(false))

        expect(result.current.data).toBeDefined()
    })
})
