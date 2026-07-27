import { useQuery, UseQueryOptions } from '@tanstack/react-query'
import { fetchJSON } from '../../lib/fetch-json'
import type { ContextData, ContextMetadata, ContextCompression } from '@/types/aioptimise'

/**
 * Query key factory for context
 */
export const contextKeys = {
  all: ['aioptimise', 'context'] as const,
  lists: () => [...contextKeys.all, 'list'] as const,
  list: (threadId: string) => [...contextKeys.lists(), threadId] as const,
  metadata: (threadId: string) => [...contextKeys.all, 'metadata', threadId] as const,
  compression: (threadId: string) => [...contextKeys.all, 'compression', threadId] as const,
}

/**
 * Fetch context data for a thread
 */
async function fetchContext(
  threadId: string,
  signal?: AbortSignal
): Promise<ContextData[]> {
  return fetchJSON<ContextData[]>(
    `/api/aioptimise/threads/${threadId}/context`,
    { signal }
  )
}

/**
 * Fetch context metadata for a thread
 */
async function fetchContextMetadata(
  threadId: string,
  signal?: AbortSignal
): Promise<ContextMetadata> {
  return fetchJSON<ContextMetadata>(
    `/api/aioptimise/context/metadata?threadId=${threadId}`,
    { signal }
  )
}

/**
 * Fetch context compression for a thread
 */
async function fetchContextCompression(
  threadId: string,
  signal?: AbortSignal
): Promise<ContextCompression> {
  return fetchJSON<ContextCompression>(
    `/api/aioptimise/threads/${threadId}/context/compress`,
    { signal }
  )
}

/**
 * Hook to fetch thread context with caching
 *
 * @example
 * ```tsx
 * const { data: contextItems, isLoading } = useContext('thread-123')
 * ```
 */
export function useContext(
  threadId: string | undefined,
  options?: Omit<UseQueryOptions<ContextData[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ContextData[], Error>({
    queryKey: contextKeys.list(threadId!),
    queryFn: ({ signal }) => fetchContext(threadId!, signal),
    // Context can be cached for longer (60s) if it's not frequently changing
    staleTime: 60_000,
    // Keep in cache for 10 minutes
    gcTime: 600_000,
    // Only fetch if we have a threadId
    enabled: !!threadId,
    ...options,
  })
}

/**
 * Hook to fetch context metadata with caching
 *
 * @example
 * ```tsx
 * const { data: metadata, isLoading } = useContextMetadata('thread-123')
 * ```
 */
export function useContextMetadata(
  threadId: string | undefined,
  options?: Omit<UseQueryOptions<ContextMetadata, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ContextMetadata, Error>({
    queryKey: contextKeys.metadata(threadId!),
    queryFn: ({ signal }) => fetchContextMetadata(threadId!, signal),
    staleTime: 30_000,
    enabled: !!threadId,
    ...options,
  })
}

/**
 * Hook to fetch context compression with caching
 *
 * @example
 * ```tsx
 * const { data: compression, isLoading } = useContextCompression('thread-123')
 * ```
 */
export function useContextCompression(
  threadId: string | undefined,
  options?: Omit<UseQueryOptions<ContextCompression, Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery<ContextCompression, Error>({
    queryKey: contextKeys.compression(threadId!),
    queryFn: ({ signal }) => fetchContextCompression(threadId!, signal),
    // Compression is expensive - cache for longer (2 minutes)
    staleTime: 120_000,
    enabled: !!threadId,
    ...options,
  })
}
