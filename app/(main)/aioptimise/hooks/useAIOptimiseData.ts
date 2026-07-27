'use client'

import { useMemo } from 'react'
import { useThreads, useThread } from './query/useThreads'
import { useMessages } from './query/useMessages'
import { useCollaborators } from './query/useCollaborators'
import { useToggleStar, useTogglePin } from './mutations/useThreadMutations'
import type { Thread } from '@/types/aioptimise'

/**
 * Optimized hook for AIOptimise client component
 *
 * This hook combines multiple TanStack Query hooks and provides
 * a clean interface matching the component's expectations.
 *
 * Benefits over manual fetching:
 * - Automatic request deduplication
 * - Background cache updates
 * - Optimistic UI updates
 * - No manual loading state management
 * - Automatic retry on errors
 */
export function useAIOptimiseData(userId: string, currentThreadId?: string) {
  // ============================================================================
  // Threads Query
  // ============================================================================
  const {
    data: threadsData,
    isLoading: threadsLoading,
    error: threadsError,
    refetch: refetchThreads,
  } = useThreads(
    {
      userId,
    },
    {
      // Threads don't change very often
      staleTime: 30_000,
      // Keep in cache for quick navigation
      gcTime: 300_000,
    }
  )

  // Provide threads array (empty array if no data)
  const threads = useMemo(() => threadsData ?? [], [threadsData])

  // ============================================================================
  // Current Thread Detail
  // ============================================================================
  const {
    data: currentThread,
    isLoading: currentThreadLoading,
    error: currentThreadError,
  } = useThread(currentThreadId, {
    // Only fetch if we have a threadId
    enabled: !!currentThreadId,
    staleTime: 20_000,
  })

  // ============================================================================
  // Messages Query (Infinite Scroll)
  // ============================================================================
  const {
    data: messagesData,
    isLoading: messagesLoading,
    error: messagesError,
    fetchNextPage: loadOlderMessages,
    hasNextPage: hasMoreOlderMessages,
    isFetchingNextPage: isLoadingOlderMessages,
    refetch: refetchMessages,
  } = useMessages(
    currentThreadId,
    { limit: 50 },
    {
      enabled: !!currentThreadId,
      staleTime: 10_000, // Messages update frequently
    }
  )

  // Flatten all message pages into a single array
  const messages = useMemo(() => {
    if (!messagesData) return []
    return messagesData.pages.flatMap((page) => page.messages)
  }, [messagesData])

  // ============================================================================
  // Collaborators Query
  // ============================================================================
  const {
    data: collaboratorsData,
    isLoading: collaboratorsLoading,
    error: collaboratorsError,
    refetch: refetchCollaborators,
  } = useCollaborators(currentThreadId, {
    enabled: !!currentThreadId,
    staleTime: 30_000,
  })

  const collaborators = useMemo(() => collaboratorsData ?? [], [collaboratorsData])

  // ============================================================================
  // Mutations
  // ============================================================================
  const toggleStar = useToggleStar()
  const togglePin = useTogglePin()

  // ============================================================================
  // Combined Loading States
  // ============================================================================
  const isInitialLoading = threadsLoading && !threads.length
  const isThreadLoading = currentThreadLoading && !!currentThreadId
  const isMessagesLoading = messagesLoading && !!currentThreadId

  // ============================================================================
  // Error Handling
  // ============================================================================
  const errors = useMemo(() => {
    const errorList: Error[] = []
    if (threadsError) errorList.push(threadsError as Error)
    if (currentThreadError) errorList.push(currentThreadError as Error)
    if (messagesError) errorList.push(messagesError as Error)
    if (collaboratorsError) errorList.push(collaboratorsError as Error)
    return errorList
  }, [threadsError, currentThreadError, messagesError, collaboratorsError])

  // ============================================================================
  // Return Interface
  // ============================================================================
  return {
    // Threads
    threads,
    threadsLoading,
    currentThread,
    refetchThreads,

    // Messages
    messages,
    messagesLoading: isMessagesLoading,
    loadOlderMessages,
    hasMoreOlderMessages: hasMoreOlderMessages ?? false,
    isLoadingOlderMessages,
    refetchMessages,

    // Collaborators
    collaborators,
    collaboratorsLoading,
    refetchCollaborators,

    // Mutations (optimistic updates built-in)
    toggleStar: (threadId: string) => {
      const thread = threads.find(t => t.id === threadId)
      if (thread) {
        toggleStar.mutate({ threadId, isStarred: thread.isStarred ?? false })
      }
    },
    togglePin: (threadId: string) => {
      const thread = threads.find(t => t.id === threadId)
      if (thread) {
        togglePin.mutate({ threadId, isPinned: thread.isPinned ?? false })
      }
    },
    isStarring: toggleStar.isPending,
    isPinning: togglePin.isPending,

    // Overall state
    isInitialLoading,
    isThreadLoading,
    errors,
    hasErrors: errors.length > 0,

    // Refetch all
    refetchAll: () => {
      refetchThreads()
      refetchMessages()
      refetchCollaborators()
    },
  }
}

/**
 * Hook for organization members (used in share dialog)
 */
export function useOrganizationMembers() {
  // This would use a proper query hook when the API is available
  // For now, returning a placeholder that matches current behavior
  return {
    members: [],
    isLoading: false,
    error: null,
  }
}
