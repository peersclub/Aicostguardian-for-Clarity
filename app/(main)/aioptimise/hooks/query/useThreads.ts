import { useQuery, UseQueryOptions } from '@tanstack/react-query'
import { fetchJSON } from '../../lib/fetch-json'
import type { Thread, ThreadsQueryParams } from '@/types/aioptimise'

/**
 * Query key factory for threads
 */
export const threadsKeys = {
  all: ['aioptimise', 'threads'] as const,
  lists: () => [...threadsKeys.all, 'list'] as const,
  list: (params: ThreadsQueryParams) => [...threadsKeys.lists(), params] as const,
  details: () => [...threadsKeys.all, 'detail'] as const,
  detail: (id: string) => [...threadsKeys.details(), id] as const,
}

/**
 * Fetch threads list
 */
async function fetchThreads(
  params: ThreadsQueryParams,
  signal?: AbortSignal
): Promise<Thread[]> {
  const queryParams = new URLSearchParams()

  if (params.userId) queryParams.append('userId', params.userId)
  if (params.organizationId) queryParams.append('organizationId', params.organizationId)
  if (params.threadType) queryParams.append('threadType', params.threadType)
  if (params.isArchived !== undefined) queryParams.append('isArchived', String(params.isArchived))
  if (params.isPinned !== undefined) queryParams.append('isPinned', String(params.isPinned))
  if (params.isStarred !== undefined) queryParams.append('isStarred', String(params.isStarred))
  if (params.search) queryParams.append('search', params.search)
  if (params.limit) queryParams.append('limit', String(params.limit))
  if (params.offset) queryParams.append('offset', String(params.offset))

  const url = `/api/aioptimise/threads${queryParams.toString() ? `?${queryParams.toString()}` : ''}`

  const response = await fetchJSON<{ threads: Thread[] } | Thread[]>(url, { signal })

  // Handle both wrapped { threads: [] } and direct array responses for backwards compatibility
  return Array.isArray(response) ? response : response.threads || []
}

/**
 * Hook to fetch threads list with caching and deduplication
 *
 * @example
 * ```tsx
 * const { data: threads, isLoading } = useThreads({ userId: 'user-123' })
 * ```
 */
export function useThreads(
  params: ThreadsQueryParams = {},
  options?: Omit<UseQueryOptions<Thread[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery<Thread[], Error>({
    queryKey: threadsKeys.list(params),
    queryFn: ({ signal }) => fetchThreads(params, signal),
    // Threads list can be slightly stale (30s) - reduces unnecessary refetches
    staleTime: 30_000,
    // Keep in cache for 5 minutes
    gcTime: 300_000,
    ...options,
  })
}

/**
 * Fetch single thread detail
 */
async function fetchThread(
  threadId: string,
  signal?: AbortSignal
): Promise<Thread> {
  return fetchJSON<Thread>(`/api/aioptimise/threads/${threadId}`, { signal })
}

/**
 * Hook to fetch single thread with caching
 *
 * @example
 * ```tsx
 * const { data: thread, isLoading } = useThread('thread-123')
 * ```
 */
export function useThread(
  threadId: string | undefined,
  options?: Omit<UseQueryOptions<Thread, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery<Thread, Error>({
    queryKey: threadsKeys.detail(threadId!),
    queryFn: ({ signal }) => fetchThread(threadId!, signal),
    // Thread details can be fresh for 20s
    staleTime: 20_000,
    // Only fetch if we have a threadId
    enabled: !!threadId,
    ...options,
  })
}
