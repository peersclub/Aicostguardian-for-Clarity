/**
 * @jest-environment jsdom
 */
import { renderHook, act, waitFor } from '@testing-library/react'
import { useDraftManager } from '../useDraftManager'

const mockDrafts = [
    {
        id: 'draft-1',
        content: 'Test draft content',
        threadId: 'thread-123',
        isReminded: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
    {
        id: 'draft-2',
        content: 'Another draft',
        threadId: null,
        isReminded: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
    },
]

let fetchSpy: jest.SpyInstance

beforeEach(() => {
    jest.clearAllMocks()
    jest.useFakeTimers()

    // Use spyOn for window.fetch (JSDOM env)
    fetchSpy = jest.spyOn(window, 'fetch').mockResolvedValue({
        ok: true,
        json: async () => ({ drafts: mockDrafts }),
    } as Response)
})

afterEach(() => {
    jest.useRealTimers()
    fetchSpy.mockRestore()
})

const renderUseDraftManager = (threadId?: string) => {
    return renderHook(() => useDraftManager(threadId))
}

it('should return initial state', () => {
    const { result } = renderUseDraftManager()

    expect(result.current.currentDraft).toBe('')
    expect(result.current.isAutoSaving).toBe(false)
    expect(typeof result.current.loadDrafts).toBe('function')
    expect(typeof result.current.saveDraft).toBe('function')
    expect(typeof result.current.deleteDraft).toBe('function')
    expect(typeof result.current.setCurrentDraft).toBe('function')
    expect(typeof result.current.clearCurrentDraft).toBe('function')
    expect(typeof result.current.restoreDraft).toBe('function')
})

describe('loadDrafts', () => {
    it('should load drafts on mount', async () => {
        const { result } = renderUseDraftManager()

        await waitFor(() => {
            expect(fetchSpy).toHaveBeenCalledWith('/api/aioptimise/drafts')
        })

        await waitFor(() => {
            expect(result.current.drafts).toEqual(mockDrafts)
        })
    })

    it('should handle load errors gracefully', async () => {
        fetchSpy.mockRejectedValueOnce(new Error('Network error'))

        const { result } = renderUseDraftManager()

        await waitFor(() => {
            expect(fetchSpy).toHaveBeenCalled()
        })

        // Should not crash, drafts should be empty (or keep previous state if any)
        // Since this is initial load, it should remain empty array
        await waitFor(() => {
            expect(result.current.drafts).toEqual([])
        })
    })
})

describe('setCurrentDraft', () => {
    it('should update current draft value', async () => {
        const { result } = renderUseDraftManager()

        await act(async () => {
            result.current.setCurrentDraft('New draft content')
        })

        expect(result.current.currentDraft).toBe('New draft content')
    })

    it('should trigger auto-save after 3 seconds', async () => {
        fetchSpy.mockImplementation(async (url, options) => {
            // Check if it's the load call (GET)
            if (!options || !options.method || options.method === 'GET') {
                return {
                    ok: true,
                    json: async () => ({ drafts: mockDrafts }),
                } as Response
            }
            // POST or others
            return {
                ok: true,
                json: async () => ({ draft: { id: 'new-draft', content: 'Auto save test content' } }),
            } as Response
        })

        const { result } = renderUseDraftManager('thread-123')

        // Wait for load first to be safe
        await waitFor(() => {
            expect(result.current.drafts).toEqual(mockDrafts)
        })

        await act(async () => {
            result.current.setCurrentDraft('Auto save test content')
        })

        // Advance timers by 3 seconds
        await act(async () => {
            jest.advanceTimersByTime(3000)
        })

        await waitFor(() => {
            expect(fetchSpy).toHaveBeenCalledWith('/api/aioptimise/drafts', expect.objectContaining({
                method: 'POST',
                body: expect.stringContaining('"content":"Auto save test content"'),
            }))
        })
    })
})

describe('saveDraft', () => {
    it('should save draft to API', async () => {
        fetchSpy.mockImplementation(async (url, options) => {
            // If checking for load
            if (!options || options.method === 'GET' || !options.method) {
                return {
                    ok: true,
                    json: async () => ({ drafts: mockDrafts }),
                } as Response
            }
            // If POST
            return {
                ok: true,
                json: async () => ({ draft: { id: 'saved-draft', content: 'Test content' } }),
            } as Response
        })

        const { result } = renderUseDraftManager('thread-123')

        // Wait for load
        await waitFor(() => {
            expect(result.current.drafts).toEqual(mockDrafts)
        })

        await act(async () => {
            await result.current.saveDraft('Test content', undefined, { immediate: true })
        })

        expect(fetchSpy).toHaveBeenCalledWith('/api/aioptimise/drafts', expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        }))
    })

    it('should not save empty content', async () => {
        const { result } = renderUseDraftManager()

        // Wait for initial load
        await waitFor(() => {
            expect(fetchSpy).toHaveBeenCalledWith('/api/aioptimise/drafts')
        })

        fetchSpy.mockClear()

        await act(async () => {
            await result.current.saveDraft('', undefined, { immediate: true })
        })

        // Should be 0 calls since we cleared and empty save returns early
        expect(fetchSpy).toHaveBeenCalledTimes(0)
    })
})

describe('deleteDraft', () => {
    it('should delete draft from API', async () => {
        // Mock loading response first
        fetchSpy.mockResolvedValue({
            ok: true,
            json: async () => ({ drafts: mockDrafts }),
        } as Response)

        const { result } = renderUseDraftManager()

        // Wait for drafts to load first
        await waitFor(() => {
            expect(result.current.drafts).toHaveLength(2)
        })

        // Now delete
        fetchSpy.mockResolvedValueOnce({ ok: true } as Response)

        await act(async () => {
            await result.current.deleteDraft('draft-1')
        })

        expect(fetchSpy).toHaveBeenCalledWith('/api/aioptimise/drafts?id=draft-1', expect.objectContaining({
            method: 'DELETE',
        }))
    })
})

describe('restoreDraft', () => {
    it('should restore draft content to current draft', async () => {
        const { result } = renderUseDraftManager()

        // Wait for initial load
        await waitFor(() => {
            expect(result.current.drafts).toHaveLength(2)
        })

        await act(async () => {
            result.current.restoreDraft('draft-1')
        })

        expect(result.current.currentDraft).toBe('Test draft content')
    })
})
