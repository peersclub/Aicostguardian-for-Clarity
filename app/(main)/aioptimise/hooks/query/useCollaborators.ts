import { useQuery, UseQueryOptions } from '@tanstack/react-query'
import { fetchJSON } from '../../lib/fetch-json'
import type { Collaborator } from '@/types/aioptimise'

/**
 * Query key factory for collaborators
 */
export const collaboratorsKeys = {
  all: ['aioptimise', 'collaborators'] as const,
  lists: () => [...collaboratorsKeys.all, 'list'] as const,
  list: (threadId: string) => [...collaboratorsKeys.lists(), threadId] as const,
}

/**
 * Fetch collaborators for a thread
 */
async function fetchCollaborators(
  threadId: string,
  signal?: AbortSignal
): Promise<Collaborator[]> {
  return fetchJSON<Collaborator[]>(
    `/api/aioptimise/threads/${threadId}/collaborators`,
    { signal }
  )
}

/**
 * Hook to fetch thread collaborators with caching
 *
 * @example
 * ```tsx
 * const { data: collaborators, isLoading } = useCollaborators('thread-123')
 * ```
 */
export function useCollaborators(
  threadId: string | undefined,
  options?: Omit<UseQueryOptions<Collaborator[], Error>, 'queryKey' | 'queryFn'>
) {
  return useQuery<Collaborator[], Error>({
    queryKey: collaboratorsKeys.list(threadId!),
    queryFn: ({ signal }) => fetchCollaborators(threadId!, signal),
    // Collaborators don't change often - can be stale for 30s
    staleTime: 30_000,
    // Keep in cache for 5 minutes
    gcTime: 300_000,
    // Only fetch if we have a threadId
    enabled: !!threadId,
    ...options,
  })
}
