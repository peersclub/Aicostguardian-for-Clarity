'use client';

import { useCallback } from 'react';
import { toast } from 'sonner';
import { useTogglePin, useDeleteThread } from './mutations/useThreadMutations';
import { useAddCollaborator } from './mutations/useCollaboratorMutations';
import { fetchJSON } from '../lib/fetch-json';

export interface ThreadActions {
  pinThread: (threadId: string) => Promise<void>;
  unpinThread: (threadId: string) => Promise<void>;
  deleteThread: (threadId: string) => Promise<void>;
  shareThread: (threadId: string, options?: any) => Promise<{ shareUrl: string }>;
  unshareThread: (threadId: string) => Promise<void>;
  addCollaborator: (threadId: string, email: string, role?: string) => Promise<void>;
  loadThreads: () => Promise<void>;
}

/**
 * Thread manager hook using TanStack Query mutations
 *
 * This hook provides thread management actions with optimistic updates,
 * automatic cache invalidation, and proper error handling.
 *
 * @deprecated This hook is kept for backward compatibility. New code should
 * use the TanStack Query hooks directly (useTogglePin, useDeleteThread, etc.)
 */
export function useThreadManager(
  threads: any[],
  setThreads: (threads: any[]) => void,
  currentThread: any,
  setCurrentThread: (thread: any) => void
): ThreadActions {
  // Use TanStack Query mutations
  const togglePinMutation = useTogglePin({
    onSuccess: () => {
      toast.success('Thread updated successfully');
    },
    onError: (error) => {
      console.error('Failed to toggle pin:', error);
      toast.error('Failed to update thread');
    },
  });

  const deleteThreadMutation = useDeleteThread({
    onSuccess: () => {
      // Clear current thread if it was deleted
      if (currentThread) {
        setCurrentThread(null);
      }
      toast.success('Thread deleted successfully');
    },
    onError: (error) => {
      console.error('Failed to delete thread:', error);
      toast.error('Failed to delete thread');
    },
  });

  const addCollaboratorMutation = useAddCollaborator({
    onSuccess: (_, { input }) => {
      toast.success(`Collaborator ${input.email} added successfully`);
    },
    onError: (error) => {
      console.error('Failed to add collaborator:', error);
      toast.error('Failed to add collaborator');
    },
  });

  const pinThread = useCallback(async (threadId: string) => {
    await togglePinMutation.mutateAsync({ threadId, isPinned: false });
  }, [togglePinMutation]);

  const unpinThread = useCallback(async (threadId: string) => {
    await togglePinMutation.mutateAsync({ threadId, isPinned: true });
  }, [togglePinMutation]);

  const deleteThread = useCallback(async (threadId: string) => {
    // Show confirmation dialog
    if (!confirm('Are you sure you want to delete this thread? This action cannot be undone.')) {
      return;
    }

    await deleteThreadMutation.mutateAsync(threadId);
  }, [deleteThreadMutation]);

  const shareThread = useCallback(async (threadId: string, options?: any) => {
    try {
      const result = await fetchJSON<{ shareUrl: string; thread: any }>(
        `/api/aioptimise/threads/${threadId}/share`,
        {
          method: 'POST',
          body: { options },
        }
      );

      // Update local state (will be overridden by query invalidation)
      setThreads(threads.map(t =>
        t.id === threadId ? { ...t, isShared: true, shareId: result.thread.shareId } : t
      ));

      if (currentThread?.id === threadId) {
        setCurrentThread({ ...currentThread, isShared: true, shareId: result.thread.shareId });
      }

      // Copy share URL to clipboard
      await navigator.clipboard.writeText(result.shareUrl);
      toast.success('Thread shared! Link copied to clipboard');

      return { shareUrl: result.shareUrl };
    } catch (error) {
      console.error('Failed to share thread:', error);
      toast.error('Failed to share thread');
      throw error;
    }
  }, [threads, setThreads, currentThread, setCurrentThread]);

  const unshareThread = useCallback(async (threadId: string) => {
    try {
      await fetchJSON(`/api/aioptimise/threads/${threadId}/share`, {
        method: 'DELETE',
      });

      setThreads(threads.map(t =>
        t.id === threadId ? { ...t, isShared: false, shareId: null } : t
      ));

      if (currentThread?.id === threadId) {
        setCurrentThread({ ...currentThread, isShared: false, shareId: null });
      }

      toast.success('Thread sharing disabled');
    } catch (error) {
      console.error('Failed to unshare thread:', error);
      toast.error('Failed to unshare thread');
    }
  }, [threads, setThreads, currentThread, setCurrentThread]);

  const addCollaborator = useCallback(async (threadId: string, email: string, role: string = 'VIEWER') => {
    await addCollaboratorMutation.mutateAsync({
      threadId,
      input: { email, role: role as any },
    });
  }, [addCollaboratorMutation]);

  const loadThreads = useCallback(async () => {
    try {
      const data = await fetchJSON<{ threads: any[] }>(
        '/api/aioptimise/threads?includeShared=true'
      );
      setThreads(data.threads);
    } catch (error) {
      console.error('Failed to load threads:', error);
      toast.error('Failed to load threads');
    }
  }, [setThreads]);

  return {
    pinThread,
    unpinThread,
    deleteThread,
    shareThread,
    unshareThread,
    addCollaborator,
    loadThreads,
  };
}