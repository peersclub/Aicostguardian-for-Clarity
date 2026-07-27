import { useMutation, useQueryClient, UseMutationOptions } from '@tanstack/react-query'
import { fetchJSON } from '../../lib/fetch-json'
import { collaboratorsKeys } from '../query/useCollaborators'
import { threadsKeys } from '../query/useThreads'
import type { Collaborator, AddCollaboratorInput, UpdateCollaboratorInput } from '@/types/aioptimise'

/**
 * Add a collaborator to a thread
 */
async function addCollaborator(
  threadId: string,
  input: AddCollaboratorInput
): Promise<Collaborator> {
  return fetchJSON<Collaborator>(`/api/aioptimise/threads/${threadId}/collaborators`, {
    method: 'POST',
    body: input,
  })
}

/**
 * Remove a collaborator from a thread
 */
async function removeCollaborator(
  threadId: string,
  collaboratorId: string
): Promise<void> {
  return fetchJSON<void>(
    `/api/aioptimise/threads/${threadId}/collaborators/${collaboratorId}`,
    { method: 'DELETE' }
  )
}

/**
 * Update collaborator role
 */
async function updateCollaboratorRole(
  threadId: string,
  collaboratorId: string,
  input: UpdateCollaboratorInput
): Promise<Collaborator> {
  return fetchJSON<Collaborator>(
    `/api/aioptimise/threads/${threadId}/collaborators/${collaboratorId}`,
    {
      method: 'PATCH',
      body: input,
    }
  )
}

/**
 * Hook to add collaborator with cache invalidation
 */
export function useAddCollaborator(
  options?: UseMutationOptions<
    Collaborator,
    Error,
    { threadId: string; input: AddCollaboratorInput }
  >
) {
  const queryClient = useQueryClient()

  return useMutation<
    Collaborator,
    Error,
    { threadId: string; input: AddCollaboratorInput }
  >({
    mutationFn: ({ threadId, input }) => addCollaborator(threadId, input),
    onSuccess: (newCollaborator, { threadId }) => {
      // Optimistically add to cache
      queryClient.setQueryData<Collaborator[]>(
        collaboratorsKeys.list(threadId),
        (old) => (old ? [...old, newCollaborator] : [newCollaborator])
      )

      // Invalidate to ensure consistency
      queryClient.invalidateQueries({ queryKey: collaboratorsKeys.list(threadId) })
      // Also invalidate thread (to update hasExternalUsers, etc.)
      queryClient.invalidateQueries({ queryKey: threadsKeys.detail(threadId) })
    },
    ...options,
  })
}

/**
 * Hook to remove collaborator with optimistic update
 */
export function useRemoveCollaborator(
  options?: UseMutationOptions<
    void,
    Error,
    { threadId: string; collaboratorId: string }
  >
) {
  const queryClient = useQueryClient()

  return useMutation<void, Error, { threadId: string; collaboratorId: string }>({
    mutationFn: ({ threadId, collaboratorId }) =>
      removeCollaborator(threadId, collaboratorId),
    onMutate: async ({ threadId, collaboratorId }) => {
      // Cancel queries
      await queryClient.cancelQueries({ queryKey: collaboratorsKeys.list(threadId) })

      // Snapshot
      const previousCollaborators = queryClient.getQueryData(
        collaboratorsKeys.list(threadId)
      )

      // Optimistically remove
      queryClient.setQueryData<Collaborator[]>(
        collaboratorsKeys.list(threadId),
        (old) => (old ? old.filter((c) => c.id !== collaboratorId) : old)
      )

      return { previousCollaborators }
    },
    onError: (err, { threadId }, context: any) => {
      // Rollback
      if (context?.previousCollaborators) {
        queryClient.setQueryData(
          collaboratorsKeys.list(threadId),
          context.previousCollaborators
        )
      }
    },
    onSettled: (_, __, { threadId }) => {
      // Refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: collaboratorsKeys.list(threadId) })
      queryClient.invalidateQueries({ queryKey: threadsKeys.detail(threadId) })
    },
    ...options,
  })
}

/**
 * Hook to update collaborator role with optimistic update
 */
export function useUpdateCollaboratorRole(
  options?: UseMutationOptions<
    Collaborator,
    Error,
    { threadId: string; collaboratorId: string; input: UpdateCollaboratorInput }
  >
) {
  const queryClient = useQueryClient()

  return useMutation<
    Collaborator,
    Error,
    { threadId: string; collaboratorId: string; input: UpdateCollaboratorInput }
  >({
    mutationFn: ({ threadId, collaboratorId, input }) =>
      updateCollaboratorRole(threadId, collaboratorId, input),
    onMutate: async ({ threadId, collaboratorId, input }) => {
      await queryClient.cancelQueries({ queryKey: collaboratorsKeys.list(threadId) })

      const previousCollaborators = queryClient.getQueryData(
        collaboratorsKeys.list(threadId)
      )

      // Optimistically update
      queryClient.setQueryData<Collaborator[]>(
        collaboratorsKeys.list(threadId),
        (old) =>
          old
            ? old.map((c) =>
                c.id === collaboratorId ? { ...c, ...input } : c
              )
            : old
      )

      return { previousCollaborators }
    },
    onError: (err, { threadId }, context: any) => {
      if (context?.previousCollaborators) {
        queryClient.setQueryData(
          collaboratorsKeys.list(threadId),
          context.previousCollaborators
        )
      }
    },
    onSettled: (_, __, { threadId }) => {
      queryClient.invalidateQueries({ queryKey: collaboratorsKeys.list(threadId) })
    },
    ...options,
  })
}
