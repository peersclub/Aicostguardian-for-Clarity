// useThreadManager.test.ts - Tests for thread management hook
/// <reference types="jest" />

import { renderHook, act, waitFor } from '@testing-library/react'
import { useThreadManager } from '../useThreadManager'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
// Mock sonner
jest.mock('sonner', () => ({
    toast: {
        success: jest.fn(),
        error: jest.fn(),
    },
}))
import { toast } from 'sonner'
import React from 'react'

// Mock fetch and confirm
const originalFetch = global.fetch
const originalConfirm = global.confirm

beforeAll(() => {
    global.fetch = jest.fn()
    global.confirm = jest.fn(() => true)
})
afterAll(() => {
    global.fetch = originalFetch
    global.confirm = originalConfirm
})

// Wrapper for React Query
const createWrapper = () => {
    const queryClient = new QueryClient({
        defaultOptions: {
            queries: { retry: false },
            mutations: { retry: false },
        },
    })
    const TestWrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client={queryClient}>
            {children}
        </QueryClientProvider>
    )
    return TestWrapper
}

describe('useThreadManager', () => {
    beforeEach(() => {
        jest.clearAllMocks()
            ; (global.fetch as jest.Mock).mockClear()
    })

    it('should pin a thread', async () => {
        ; (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true }),
            headers: { get: () => 'application/json' }
        })

        const { result } = renderHook(() => useThreadManager([], jest.fn(), null, jest.fn()), {
            wrapper: createWrapper(),
        })

        await act(async () => {
            await result.current.pinThread('thread-123')
        })

        expect(global.fetch).toHaveBeenCalledWith(
            '/api/aioptimise/threads/thread-123/pin',
            expect.objectContaining({
                method: 'POST',
            })
        )
    })

    it('should unpin a thread', async () => {
        ; (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true }),
            headers: { get: () => 'application/json' }
        })

        const { result } = renderHook(() => useThreadManager([], jest.fn(), null, jest.fn()), {
            wrapper: createWrapper(),
        })

        await act(async () => {
            await result.current.unpinThread('thread-123')
        })

        expect(global.fetch).toHaveBeenCalledWith(
            '/api/aioptimise/threads/thread-123/pin',
            expect.objectContaining({
                method: 'DELETE',
            })
        )
    })

    it('should delete a thread', async () => {
        ; (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: true,
            json: async () => ({ success: true }),
            headers: { get: () => 'application/json' }
        })

        const { result } = renderHook(() => useThreadManager([], jest.fn(), null, jest.fn()), {
            wrapper: createWrapper(),
        })

        await act(async () => {
            await result.current.deleteThread('thread-123')
        })

        expect(global.fetch).toHaveBeenCalledWith(
            '/api/aioptimise/threads/thread-123',
            expect.objectContaining({
                method: 'DELETE',
            })
        )
    })

    it('should handle errors gracefully', async () => {
        ; (global.fetch as jest.Mock).mockResolvedValueOnce({
            ok: false,
            status: 404,
            json: async () => ({ error: 'Not found' }),
            headers: { get: () => 'application/json' }
        })

        const { result } = renderHook(() => useThreadManager([], jest.fn(), null, jest.fn()), {
            wrapper: createWrapper(),
        })

        await act(async () => {
            try {
                await result.current.deleteThread('thread-404')
            } catch (e) {
                // Ignore expected error if it throws
            }
        })

        // Verify error toast was shown
        // Note: React Query's mutateAsync might throw or not depending on config,
        // but we primarily care that the user is notified
        expect(toast.error).toHaveBeenCalled()
    })
})
