import { useMutation, useQueryClient, UseMutationOptions } from '@tanstack/react-query'
import { fetchJSON } from '../../lib/fetch-json'
import { threadsKeys } from '../query/useThreads'
import type { Thread, UpdateThreadInput } from '@/types/aioptimise'

/**
 * Toggle star on a thread
 */
async function toggleStar({ threadId, isStarred }: { threadId: string; isStarred: boolean }): Promise<Thread> {
  if (isStarred) {
    // If already starred, unstar it (DELETE)
    return fetchJSON<Thread>(`/api/aioptimise/threads/${threadId}/star`, {
      method: 'DELETE',
    })
  } else {
    // If not starred, star it (POST)
    return fetchJSON<Thread>(`/api/aioptimise/threads/${threadId}/star`, {
      method: 'POST',
    })
  }
}

/**
 * Toggle pin on a thread
 */
async function togglePin({ threadId, isPinned }: { threadId: string; isPinned: boolean }): Promise<Thread> {
  if (isPinned) {
    // If already pinned, unpin it (DELETE)
    return fetchJSON<Thread>(`/api/aioptimise/threads/${threadId}/pin`, {
      method: 'DELETE',
    })
  } else {
    // If not pinned, pin it (POST)
    return fetchJSON<Thread>(`/api/aioptimise/threads/${threadId}/pin`, {
      method: 'POST',
    })
  }
}

/**
 * Archive a thread
 */
async function archiveThread(threadId: string): Promise<Thread> {
  return fetchJSON<Thread>(`/api/aioptimise/threads/${threadId}`, {
    method: 'PATCH',
    body: { isArchived: true },
  })
}

/**
 * Unarchive a thread
 */
async function unarchiveThread(threadId: string): Promise<Thread> {
  return fetchJSON<Thread>(`/api/aioptimise/threads/${threadId}`, {
    method: 'PATCH',
    body: { isArchived: false },
  })
}

/**
 * Update thread metadata
 */
async function updateThread(threadId: string, updates: UpdateThreadInput): Promise<Thread> {
  return fetchJSON<Thread>(`/api/aioptimise/threads/${threadId}`, {
    method: 'PATCH',
    body: updates,
  })
}

/**
 * Delete a thread
 */
async function deleteThread(threadId: string): Promise<void> {
  return fetchJSON<void>(`/api/aioptimise/threads/${threadId}`, {
    method: 'DELETE',
  })
}

/**
 * Hook to toggle star with optimistic update
 */
export function useToggleStar(
  options?: UseMutationOptions<Thread, Error, { threadId: string; isStarred: boolean }>
) {
  const queryClient = useQueryClient()

  return useMutation<Thread, Error, { threadId: string; isStarred: boolean }>({
    mutationFn: toggleStar,
    onMutate: async ({ threadId, isStarred }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: threadsKeys.all })

      // Snapshot previous value
      const previousThreads = queryClient.getQueryData(threadsKeys.lists())
      const previousThread = queryClient.getQueryData(threadsKeys.detail(threadId))

      // Optimistically update thread in list
      queryClient.setQueriesData<Thread[]>(
        { queryKey: threadsKeys.lists() },
        (old) => {
          if (!old) return old
          return old.map((thread) =>
            thread.id === threadId
              ? { ...thread, isStarred: !isStarred }
              : thread
          )
        }
      )

      // Optimistically update thread detail
      queryClient.setQueryData<Thread>(
        threadsKeys.detail(threadId),
        (old) => old ? { ...old, isStarred: !isStarred } : old
      )

      // Return context for rollback
      return { previousThreads, previousThread }
    },
    onError: (err, { threadId }, context: any) => {
      // Rollback on error
      if (context?.previousThreads) {
        queryClient.setQueryData(threadsKeys.lists(), context.previousThreads)
      }
      if (context?.previousThread) {
        queryClient.setQueryData(threadsKeys.detail(threadId), context.previousThread)
      }
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: threadsKeys.all })
    },
    ...options,
  })
}

/**
 * Hook to toggle pin with optimistic update
 */
export function useTogglePin(
  options?: UseMutationOptions<Thread, Error, { threadId: string; isPinned: boolean }>
) {
  const queryClient = useQueryClient()

  return useMutation<Thread, Error, { threadId: string; isPinned: boolean }>({
    mutationFn: togglePin,
    onMutate: async ({ threadId, isPinned }) => {
      await queryClient.cancelQueries({ queryKey: threadsKeys.all })

      const previousThreads = queryClient.getQueryData(threadsKeys.lists())
      const previousThread = queryClient.getQueryData(threadsKeys.detail(threadId))

      queryClient.setQueriesData<Thread[]>(
        { queryKey: threadsKeys.lists() },
        (old) => {
          if (!old) return old
          return old.map((thread) =>
            thread.id === threadId
              ? { ...thread, isPinned: !isPinned }
              : thread
          )
        }
      )

      queryClient.setQueryData<Thread>(
        threadsKeys.detail(threadId),
        (old) => old ? { ...old, isPinned: !isPinned } : old
      )

      return { previousThreads, previousThread }
    },
    onError: (err, { threadId }, context: any) => {
      if (context?.previousThreads) {
        queryClient.setQueryData(threadsKeys.lists(), context.previousThreads)
      }
      if (context?.previousThread) {
        queryClient.setQueryData(threadsKeys.detail(threadId), context.previousThread)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: threadsKeys.all })
    },
    ...options,
  })
}

/**
 * Hook to archive thread with optimistic update
 */
export function useArchiveThread(
  options?: UseMutationOptions<Thread, Error, string>
) {
  const queryClient = useQueryClient()

  return useMutation<Thread, Error, string>({
    mutationFn: archiveThread,
    onMutate: async (threadId) => {
      await queryClient.cancelQueries({ queryKey: threadsKeys.all })

      const previousThreads = queryClient.getQueryData(threadsKeys.lists())
      const previousThread = queryClient.getQueryData(threadsKeys.detail(threadId))

      queryClient.setQueriesData<Thread[]>(
        { queryKey: threadsKeys.lists() },
        (old) => {
          if (!old) return old
          return old.map((thread) =>
            thread.id === threadId
              ? { ...thread, isArchived: true }
              : thread
          )
        }
      )

      queryClient.setQueryData<Thread>(
        threadsKeys.detail(threadId),
        (old) => old ? { ...old, isArchived: true } : old
      )

      return { previousThreads, previousThread }
    },
    onError: (err, threadId, context: any) => {
      if (context?.previousThreads) {
        queryClient.setQueryData(threadsKeys.lists(), context.previousThreads)
      }
      if (context?.previousThread) {
        queryClient.setQueryData(threadsKeys.detail(threadId), context.previousThread)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: threadsKeys.all })
    },
    ...options,
  })
}

/**
 * Hook to update thread with optimistic update
 */
export function useUpdateThread(
  options?: UseMutationOptions<Thread, Error, { threadId: string; updates: UpdateThreadInput }>
) {
  const queryClient = useQueryClient()

  return useMutation<Thread, Error, { threadId: string; updates: UpdateThreadInput }>({
    mutationFn: ({ threadId, updates }) => updateThread(threadId, updates),
    onMutate: async ({ threadId, updates }) => {
      await queryClient.cancelQueries({ queryKey: threadsKeys.all })

      const previousThreads = queryClient.getQueryData(threadsKeys.lists())
      const previousThread = queryClient.getQueryData(threadsKeys.detail(threadId))

      queryClient.setQueriesData<Thread[]>(
        { queryKey: threadsKeys.lists() },
        (old) => {
          if (!old) return old
          return old.map((thread) =>
            thread.id === threadId
              ? { ...thread, ...updates }
              : thread
          )
        }
      )

      queryClient.setQueryData<Thread>(
        threadsKeys.detail(threadId),
        (old) => old ? { ...old, ...updates } : old
      )

      return { previousThreads, previousThread }
    },
    onError: (err, { threadId }, context: any) => {
      if (context?.previousThreads) {
        queryClient.setQueryData(threadsKeys.lists(), context.previousThreads)
      }
      if (context?.previousThread) {
        queryClient.setQueryData(threadsKeys.detail(threadId), context.previousThread)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: threadsKeys.all })
    },
    ...options,
  })
}

/**
 * Hook to delete thread
 */
export function useDeleteThread(
  options?: UseMutationOptions<void, Error, string>
) {
  const queryClient = useQueryClient()

  return useMutation<void, Error, string>({
    mutationFn: deleteThread,
    onSuccess: (_, threadId) => {
      // Remove thread from cache
      queryClient.removeQueries({ queryKey: threadsKeys.detail(threadId) })
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: threadsKeys.lists() })
    },
    ...options,
  })
}
