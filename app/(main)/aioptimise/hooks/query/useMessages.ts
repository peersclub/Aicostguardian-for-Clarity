import { useInfiniteQuery, type UseInfiniteQueryOptions, type InfiniteData } from '@tanstack/react-query'
import { fetchJSON } from '../../lib/fetch-json'
import type { Message, MessagesResponse, MessagesQueryParams } from '@/types/aioptimise'

/**
 * Query key factory for messages
 */
export const messagesKeys = {
  all: ['aioptimise', 'messages'] as const,
  lists: () => [...messagesKeys.all, 'list'] as const,
  list: (threadId: string) => [...messagesKeys.lists(), threadId] as const,
}

/**
 * Fetch messages for a thread with pagination
 */
async function fetchMessages(
  params: MessagesQueryParams,
  signal?: AbortSignal
): Promise<MessagesResponse> {
  const queryParams = new URLSearchParams()

  if (params.cursor) queryParams.append('cursor', params.cursor)
  if (params.limit) queryParams.append('limit', String(params.limit))
  if (params.before) queryParams.append('before', params.before)
  if (params.after) queryParams.append('after', params.after)

  const url = `/api/aioptimise/threads/${params.threadId}/messages${
    queryParams.toString() ? `?${queryParams.toString()}` : ''
  }`

  return fetchJSON<MessagesResponse>(url, { signal })
}

/**
 * Hook to fetch paginated messages with infinite scroll support
 *
 * Features:
 * - Cursor-based pagination
 * - Automatic next page loading
 * - Keeps previous pages in memory
 * - Deduplicates requests
 *
 * @example
 * ```tsx
 * const {
 *   data,
 *   fetchNextPage,
 *   hasNextPage,
 *   isFetchingNextPage,
 * } = useMessages('thread-123', { limit: 50 })
 *
 * // Access all messages across pages
 * const allMessages = data?.pages.flatMap(page => page.messages) ?? []
 *
 * // Load more
 * if (hasNextPage) {
 *   fetchNextPage()
 * }
 * ```
 */
export function useMessages(
  threadId: string | undefined,
  params: Omit<MessagesQueryParams, 'threadId'> = { limit: 50 },
  options?: any
) {
  return useInfiniteQuery({
    queryKey: messagesKeys.list(threadId!),
    queryFn: ({ signal, pageParam }) =>
      fetchMessages(
        {
          threadId: threadId!,
          ...params,
          cursor: pageParam as string | undefined,
        },
        signal
      ),
    // Get the cursor for the next page
    getNextPageParam: (lastPage) => {
      return lastPage.hasMore ? lastPage.cursor : undefined
    },
    // Start with no cursor
    initialPageParam: undefined,
    // Messages should be relatively fresh (10s)
    staleTime: 10_000,
    // Only fetch if we have a threadId
    enabled: !!threadId,
    ...options,
  })
}
