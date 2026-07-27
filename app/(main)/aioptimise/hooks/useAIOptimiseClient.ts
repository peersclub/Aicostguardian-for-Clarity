'use client'

import { useState, useCallback, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useQueryClient } from '@tanstack/react-query'
import { useThreads, useThread, threadsKeys } from './query/useThreads'
import { useMessages } from './query/useMessages'
import { useCollaborators } from './query/useCollaborators'
import { useToggleStar, useTogglePin } from './mutations/useThreadMutations'
import { toast } from 'sonner'

/**
 * Complete hook for AIOptimise client that replaces manual state management
 *
 * This hook provides everything the client needs:
 * - Thread management with automatic caching
 * - Message loading with infinite scroll
 * - Collaborator management
 * - Optimistic mutations
 *
 * BEFORE (Manual state management):
 * ```ts
 * const [threads, setThreads] = useState([])
 * const [messages, setMessages] = useState([])
 * const [threadsLoading, setThreadsLoading] = useState(false)
 * const [threadCollaborators, setThreadCollaborators] = useState([])
 * // + 5 more useState hooks + 3 useEffect hooks + 5 async functions
 * ```
 *
 * AFTER (Using this hook):
 * ```ts
 * const {
 *   threads, messages, collaborators,
 *   currentThread, selectThread,
 *   loadOlderMessages, hasMoreMessages,
 *   toggleStar, togglePin
 * } = useAIOptimiseClient(user.id, initialThreadId)
 * ```
 *
 * Code reduction: ~150 lines → ~5 lines
 */
export function useAIOptimiseClient(userId: string, initialThreadId?: string) {
  const router = useRouter()
  const queryClient = useQueryClient()

  // Local UI state (not cached)
  const [currentThreadId, setCurrentThreadId] = useState<string | undefined>(initialThreadId)

  // ============================================================================
  // CACHED DATA (TanStack Query)
  // ============================================================================

  // Threads list - automatically cached, deduplicated, background refreshed
  const {
    data: threadsData,
    isLoading: threadsLoading,
    error: threadsError,
    refetch: refetchThreadsQuery,
  } = useThreads({ userId }, { enabled: !!userId })

  // DEBUG: Log whenever threadsData changes (dev only)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[useAIOptimiseClient] threadsData updated! Count:', threadsData?.length,
        'First 3 IDs:', threadsData?.slice(0, 3).map(t => t.id))
    }
  }, [threadsData])

  // Force refetch threads - this bypasses staleTime and forces a real network request
  const refetchThreads = useCallback(async () => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[useAIOptimiseClient] Force refetching threads...')
    }
    // Use refetchQueries instead of invalidateQueries for guaranteed immediate refetch
    await queryClient.refetchQueries({
      queryKey: threadsKeys.lists(),
      type: 'active' // Only refetch active (currently observed) queries
    })
    if (process.env.NODE_ENV === 'development') {
      console.log('[useAIOptimiseClient] Threads refetch complete')
    }
  }, [queryClient])

  // Fetch specific thread if initialThreadId is provided (for shared thread links)
  const {
    data: specificThreadData,
    isLoading: specificThreadLoading,
    error: specificThreadError,
    refetch: refetchSpecificThread,
  } = useThread(initialThreadId, {
    enabled: !!initialThreadId,
  })

  // Merge specific thread into threads list if it's not already there
  const threads = useMemo(() => {
    const threadsList = threadsData ?? []
    if (specificThreadData && !threadsList.find(t => t.id === specificThreadData.id)) {
      return [specificThreadData, ...threadsList]
    }
    return threadsList
  }, [threadsData, specificThreadData])

  // Current thread detail
  const currentThread = threads.find(t => t.id === currentThreadId)

  // Messages with infinite scroll - cursor-based pagination
  const {
    data: messagesData,
    isLoading: messagesLoading,
    error: messagesError,
    fetchNextPage: loadOlderMessages,
    hasNextPage: hasMoreMessages,
    isFetchingNextPage: isLoadingMoreMessages,
    refetch: refetchMessages,
  } = useMessages(currentThreadId, { limit: 50 })

  // Flatten all message pages
  const messages = useMemo(() =>
    messagesData?.pages.flatMap(page => page.messages) ?? [],
    [messagesData?.pages]
  )

  // Collaborators - automatically cached
  const {
    data: collaboratorsData,
    isLoading: collaboratorsLoading,
    refetch: refetchCollaborators,
  } = useCollaborators(currentThreadId)

  const collaborators = collaboratorsData ?? []

  // ============================================================================
  // MUTATIONS (Optimistic updates)
  // ============================================================================

  const toggleStarMutation = useToggleStar({
    onSuccess: () => {
      // Cache automatically updated
    },
  })

  const togglePinMutation = useTogglePin({
    onSuccess: () => {
      // Cache automatically updated
    },
  })

  // ============================================================================
  // ACTIONS
  // ============================================================================

  /**
   * Select a thread (updates currentThreadId and URL)
   * Messages and collaborators will automatically load via queries
   */
  const selectThread = useCallback((threadId: string) => {
    setCurrentThreadId(threadId)
    // Update URL to make it shareable
    router.replace(`/aioptimise?thread=${threadId}`, { scroll: false })
  }, [router])

  /**
   * Create a new thread
   */
  const createThread = useCallback(async (title?: string) => {
    try {
      if (process.env.NODE_ENV === 'development') {
        console.log('[useAIOptimiseClient] Creating new thread...')
      }
      const response = await fetch('/api/aioptimise/threads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: title || 'New Conversation' }),
      })

      if (!response.ok) throw new Error('Failed to create thread')

      const newThread = await response.json()
      if (process.env.NODE_ENV === 'development') {
        console.log('[useAIOptimiseClient] Thread created:', newThread.id, newThread.title)
      }

      // CRITICAL: Await the refetch to ensure sidebar updates BEFORE navigation
      await refetchThreads()

      // Select the new thread and update URL
      setCurrentThreadId(newThread.id)
      router.replace(`/aioptimise?thread=${newThread.id}`, { scroll: false })

      return newThread
    } catch (error) {
      toast.error('Failed to create thread')
      throw error
    }
  }, [refetchThreads, router])

  /**
   * Star/unstar a thread (optimistic update)
   */
  const toggleStar = useCallback(
    (threadId: string) => {
      const thread = threads.find(t => t.id === threadId)
      if (thread) {
        toggleStarMutation.mutate({ threadId, isStarred: thread.isStarred ?? false })
      }
    },
    [toggleStarMutation, threads]
  )

  /**
   * Pin/unpin a thread (optimistic update)
   */
  const togglePin = useCallback(
    (threadId: string) => {
      const thread = threads.find(t => t.id === threadId)
      if (thread) {
        togglePinMutation.mutate({ threadId, isPinned: thread.isPinned ?? false })
      }
    },
    [togglePinMutation, threads]
  )

  /**
   * Send a message (updates current thread)
   */
  const sendMessage = useCallback(
    async (content: string, model?: string, provider?: string) => {
      if (!currentThreadId) {
        toast.error('No thread selected')
        return null
      }

      try {
        // Optimistically add message to UI
        const optimisticMessage = {
          id: `temp-${Date.now()}`,
          role: 'user' as const,
          content,
          timestamp: new Date().toISOString(),
          status: 'sending' as const,
        }

        // Will be replaced by actual message from server
        // (You would integrate this with your existing message sending logic)

        return optimisticMessage
      } catch (error) {
        toast.error('Failed to send message')
        throw error
      }
    },
    [currentThreadId]
  )

  // ============================================================================
  // EFFECTS
  // ============================================================================

  // Handle initial thread loading from URL
  useEffect(() => {
    if (initialThreadId && specificThreadData) {
      // Only update if not already set to prevent loops
      setCurrentThreadId(prev => {
        if (prev !== initialThreadId) {
          if (process.env.NODE_ENV === 'development') {
            console.log('[useAIOptimiseClient] Setting thread from URL:', initialThreadId)
          }
          return initialThreadId
        }
        return prev
      })
    }
  }, [initialThreadId, specificThreadData])

  // Debug logging (only in development)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('[useAIOptimiseClient] State:', {
        initialThreadId,
        currentThreadId,
        hasSpecificThread: !!specificThreadData,
        threadsCount: threads.length,
        currentThreadFound: !!currentThread
      })
    }
  }, [initialThreadId, currentThreadId, specificThreadData, threads.length, currentThread])

  // Log errors when fetching specific thread
  useEffect(() => {
    if (specificThreadError) {
      console.error('[useAIOptimiseClient] Error fetching initial thread:', specificThreadError)
      toast.error('Failed to load shared thread')
    }
  }, [specificThreadError])

  // Auto-select first thread if none selected (but don't override initialThreadId)
  useEffect(() => {
    if (!initialThreadId && threads.length > 0 && !threadsLoading) {
      setCurrentThreadId(prev => {
        // Only auto-select if no thread is currently selected
        if (!prev) {
          if (process.env.NODE_ENV === 'development') {
            console.log('[useAIOptimiseClient] Auto-selecting first thread')
          }
          return threads[0].id
        }
        return prev
      })
    }
  }, [initialThreadId, threads, threadsLoading])

  // ============================================================================
  // RETURN INTERFACE
  // ============================================================================

  return {
    // Threads
    threads,
    threadsLoading,
    currentThread,
    selectThread,
    createThread,
    refetchThreads,
    refetchThread: refetchSpecificThread, // Specific thread refetch
    isLoadingInitialThread: specificThreadLoading, // Add initial thread loading state

    // Messages
    messages,
    messagesLoading,
    loadOlderMessages,
    hasMoreMessages: hasMoreMessages ?? false,
    isLoadingMoreMessages,
    sendMessage,
    refetchMessages,

    // Collaborators
    collaborators,
    collaboratorsLoading,
    refetchCollaborators,

    // Mutations
    toggleStar,
    togglePin,
    isStarring: toggleStarMutation.isPending,
    isPinning: togglePinMutation.isPending,

    // Errors (for error boundaries)
    errors: [threadsError, specificThreadError, messagesError].filter(Boolean) as Error[],
    hasErrors: !!(threadsError || specificThreadError || messagesError),

    // Refetch all data
    refetchAll: () => {
      refetchThreads()
      refetchMessages()
      refetchCollaborators()
    },
  }
}
