import { renderHook, waitFor } from '@testing-library/react'
import { useApiKeys } from '../../hooks/use-api-keys'
import { act } from 'react'

// Mock fetch

describe('useApiKeys', () => {
    beforeEach(() => {
        jest.clearAllMocks()
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: async () => ({ keys: [] }),
            })
        ) as jest.Mock
    })

    it('should handle unmounting gracefully during fetch', async () => {
        // Mock a slow fetch
        ; (global.fetch as jest.Mock).mockImplementation(
            () =>
                new Promise((resolve) => {
                    setTimeout(() => {
                        resolve({
                            ok: true,
                            json: async () => ({ keys: [] }),
                        })
                    }, 100)
                })
        )

        const { unmount } = renderHook(() => useApiKeys())

        // Unmount immediately
        unmount()

        // Wait for the timeout to pass
        await new Promise((resolve) => setTimeout(resolve, 150))

        // If no error is thrown, the test passes (console.error would fail the test in some setups, but here we just want to ensure no crash)
    })

    it('should fetch keys on mount', async () => {
        const { result } = renderHook(() => useApiKeys())

        expect(result.current.isLoading).toBe(true)

        await waitFor(() => {
            expect(result.current.isLoading).toBe(false)
        })

        expect(global.fetch).toHaveBeenCalledWith('/api/api-keys', expect.anything())
    })
})
