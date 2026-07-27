/**
 * @jest-environment jsdom
 */
import { renderHook, act, waitFor } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import React from 'react'

// Mock next/navigation
jest.mock('next/navigation', () => ({
    useRouter: () => ({
        replace: jest.fn(),
        push: jest.fn(),
    }),
}))

// Mock sonner toast
jest.mock('sonner', () => ({
    toast: {
        success: jest.fn(),
        error: jest.fn(),
        info: jest.fn(),
    },
}))

// Mock the query hooks
jest.mock('../query/useThreads', () => ({
    useThreads: jest.fn(() => ({
        data: [],
        isLoading: false,
        error: null,
        refetch: jest.fn(),
    })),
    useThread: jest.fn(() => ({
        data: null,
        isLoading: false,
        error: null,
    })),
}))

jest.mock('../query/useMessages', () => ({
    useMessages: jest.fn(() => ({
        data: { pages: [] },
        isLoading: false,
        error: null,
        fetchNextPage: jest.fn(),
        hasNextPage: false,
        isFetchingNextPage: false,
        refetch: jest.fn(),
    })),
}))

jest.mock('../query/useCollaborators', () => ({
    useCollaborators: jest.fn(() => ({
        data: [],
        isLoading: false,
        refetch: jest.fn(),
    })),
}))

jest.mock('../mutations/useThreadMutations', () => ({
    useToggleStar: jest.fn(() => ({
        mutate: jest.fn(),
        isPending: false,
    })),
    useTogglePin: jest.fn(() => ({
        mutate: jest.fn(),
        isPending: false,
    })),
}))

// Import after mocks
import { useAIOptimiseClient } from '../useAIOptimiseClient'
import { useThreads, useThread } from '../query/useThreads'
import { useMessages } from '../query/useMessages'
import { useToggleStar, useTogglePin } from '../mutations/useThreadMutations'

const mockUseThreads = useThreads as jest.Mock
const mockUseThread = useThread as jest.Mock
const mockUseMessages = useMessages as jest.Mock
const mockToggleStar = useToggleStar as jest.Mock
const mockTogglePin = useTogglePin as jest.Mock

describe('useAIOptimiseClient', () => {
    const mockThreads = [
        { id: 'thread-1', title: 'First Thread', isStarred: false, isPinned: false },
        { id: 'thread-2', title: 'Second Thread', isStarred: true, isPinned: false },
    ]

    const mockMessages = [
        { id: 'msg-1', role: 'user', content: 'Hello', timestamp: new Date().toISOString() },
        { id: 'msg-2', role: 'assistant', content: 'Hi there!', timestamp: new Date().toISOString() },
    ]

    let queryClient: QueryClient

    beforeEach(() => {
        jest.clearAllMocks()
        queryClient = new QueryClient({
            defaultOptions: {
                queries: { retry: false },
            },
        })

        // Reset mock implementations
        mockUseThreads.mockReturnValue({
            data: mockThreads,
            isLoading: false,
            error: null,
            refetch: jest.fn(),
        })

        mockUseThread.mockReturnValue({
            data: null,
            isLoading: false,
            error: null,
        })

        mockUseMessages.mockReturnValue({
            data: { pages: [{ messages: mockMessages }] },
            isLoading: false,
            error: null,
            fetchNextPage: jest.fn(),
            hasNextPage: false,
            isFetchingNextPage: false,
            refetch: jest.fn(),
        })

        mockToggleStar.mockReturnValue({
            mutate: jest.fn(),
            isPending: false,
        })

        mockTogglePin.mockReturnValue({
            mutate: jest.fn(),
            isPending: false,
        })
    })

    const wrapper = ({ children }: { children: React.ReactNode }) => (
        <QueryClientProvider client= { queryClient } > { children } </QueryClientProvider>
  )

const renderUseAIOptimiseClient = (userId: string, initialThreadId?: string) => {
    return renderHook(() => useAIOptimiseClient(userId, initialThreadId), { wrapper })
}

it('should return threads from query', () => {
    const { result } = renderUseAIOptimiseClient('user-123')

    expect(result.current.threads).toEqual(mockThreads)
    expect(result.current.threadsLoading).toBe(false)
})

it('should return flattened messages from paginated query', () => {
    const { result } = renderUseAIOptimiseClient('user-123')

    expect(result.current.messages).toEqual(mockMessages)
    expect(result.current.messagesLoading).toBe(false)
})

it('should call useThreads with userId', () => {
    renderUseAIOptimiseClient('user-123')

    expect(mockUseThreads).toHaveBeenCalledWith(
        { userId: 'user-123' },
        expect.objectContaining({ enabled: true })
    )
})

describe('selectThread', () => {
    it('should provide selectThread function', () => {
        const { result } = renderUseAIOptimiseClient('user-123')

        expect(typeof result.current.selectThread).toBe('function')
    })
})

describe('toggleStar', () => {
    it('should call mutation with correct parameters', () => {
        const mockMutate = jest.fn()
        mockToggleStar.mockReturnValue({
            mutate: mockMutate,
            isPending: false,
        })

        const { result } = renderUseAIOptimiseClient('user-123')

        act(() => {
            result.current.toggleStar('thread-1')
        })

        expect(mockMutate).toHaveBeenCalledWith({
            threadId: 'thread-1',
            isStarred: false, // Current state before toggle
        })
    })
})

describe('togglePin', () => {
    it('should call mutation with correct parameters', () => {
        const mockMutate = jest.fn()
        mockTogglePin.mockReturnValue({
            mutate: mockMutate,
            isPending: false,
        })

        const { result } = renderUseAIOptimiseClient('user-123')

        act(() => {
            result.current.togglePin('thread-1')
        })

        expect(mockMutate).toHaveBeenCalledWith({
            threadId: 'thread-1',
            isPinned: false, // Current state before toggle
        })
    })
})

describe('initial thread loading', () => {
    it('should call useThread when initialThreadId is provided', () => {
        renderUseAIOptimiseClient('user-123', 'thread-123')

        expect(mockUseThread).toHaveBeenCalledWith('thread-123', expect.objectContaining({
            enabled: true,
        }))
    })

    it('should not call useThread when no initialThreadId', () => {
        renderUseAIOptimiseClient('user-123')

        expect(mockUseThread).toHaveBeenCalledWith(undefined, expect.objectContaining({
            enabled: false,
        }))
    })

    it('should merge specific thread into threads list', () => {
        const specificThread = { id: 'thread-specific', title: 'Specific Thread' }
        mockUseThread.mockReturnValue({
            data: specificThread,
            isLoading: false,
            error: null,
        })

        const { result } = renderUseAIOptimiseClient('user-123', 'thread-specific')

        // Should have the specific thread at the beginning
        expect(result.current.threads[0]).toEqual(specificThread)
    })
})

describe('error handling', () => {
    it('should expose errors from queries', () => {
        const mockError = new Error('Thread loading failed')
        mockUseThreads.mockReturnValue({
            data: null,
            isLoading: false,
            error: mockError,
            refetch: jest.fn(),
        })

        const { result } = renderUseAIOptimiseClient('user-123')

        expect(result.current.hasErrors).toBe(true)
        expect(result.current.errors).toContain(mockError)
    })
})

describe('refetchAll', () => {
    it('should provide refetchAll function', () => {
        const { result } = renderUseAIOptimiseClient('user-123')

        expect(typeof result.current.refetchAll).toBe('function')
    })
})

describe('mutation states', () => {
    it('should expose starring state', () => {
        mockToggleStar.mockReturnValue({
            mutate: jest.fn(),
            isPending: true,
        })

        const { result } = renderUseAIOptimiseClient('user-123')

        expect(result.current.isStarring).toBe(true)
    })

    it('should expose pinning state', () => {
        mockTogglePin.mockReturnValue({
            mutate: jest.fn(),
            isPending: true,
        })

        const { result } = renderUseAIOptimiseClient('user-123')

        expect(result.current.isPinning).toBe(true)
    })
})
})
