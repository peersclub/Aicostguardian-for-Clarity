'use client'

import { useCallback, useRef, useEffect } from 'react'
import { toast } from 'sonner'

interface UseThreadActionsOptions {
    currentThreadId?: string
    threads?: { id: string }[]
    selectThread: (id: string) => void
    togglePin: (id: string) => void
    toggleStar: (id: string) => void
    refetchThreads: () => void
    openShareDialog: () => void
}

/**
 * Hook to encapsulate thread action handlers
 * 
 * This reduces boilerplate in client-enhanced.tsx by providing
 * a single hook with all thread-related actions.
 */
export function useThreadActions({
    currentThreadId,
    threads,
    selectThread,
    togglePin,
    toggleStar,
    refetchThreads,
    openShareDialog,
}: UseThreadActionsOptions) {
    // Use refs to keep latest values without breaking callback memoization
    const threadsRef = useRef(threads)
    const currentThreadIdRef = useRef(currentThreadId)

    useEffect(() => {
        threadsRef.current = threads
        currentThreadIdRef.current = currentThreadId
    }, [threads, currentThreadId])

    const pinThread = useCallback(async (threadId: string) => {
        try {
            togglePin(threadId)
            toast.success('Thread pinned')
        } catch (error) {
            toast.error('Failed to pin thread')
        }
    }, [togglePin])

    const unpinThread = useCallback(async (threadId: string) => {
        try {
            togglePin(threadId)
            toast.success('Thread unpinned')
        } catch (error) {
            toast.error('Failed to unpin thread')
        }
    }, [togglePin])

    const starThread = useCallback(async (threadId: string) => {
        try {
            toggleStar(threadId)
        } catch (error) {
            toast.error('Failed to star thread')
        }
    }, [toggleStar])

    const unstarThread = useCallback(async (threadId: string) => {
        try {
            toggleStar(threadId)
        } catch (error) {
            toast.error('Failed to unstar thread')
        }
    }, [toggleStar])

    const deleteThread = useCallback(async (threadId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}`, {
                method: 'DELETE'
            })

            if (!response.ok) {
                throw new Error('Failed to delete thread')
            }

            refetchThreads()

            // If we deleted the current thread, select the first available
            if (currentThreadIdRef.current === threadId) {
                const nextThread = threadsRef.current?.find(t => t.id !== threadId)
                if (nextThread) {
                    selectThread(nextThread.id)
                } else {
                    selectThread('')
                }
            }

            toast.success('Thread deleted')
        } catch (error) {
            console.error('Error deleting thread:', error)
            toast.error('Failed to delete thread')
        }
    }, [refetchThreads, selectThread])

    const archiveThread = useCallback(async (threadId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isArchived: true }),
            })

            if (!response.ok) {
                throw new Error('Failed to archive thread')
            }

            refetchThreads()
            toast.success('Thread archived')
        } catch (error) {
            console.error('Error archiving thread:', error)
            toast.error('Failed to archive thread')
        }
    }, [refetchThreads])

    const unarchiveThread = useCallback(async (threadId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ isArchived: false }),
            })

            if (!response.ok) {
                throw new Error('Failed to unarchive thread')
            }

            refetchThreads()
            toast.success('Thread unarchived')
        } catch (error) {
            console.error('Error unarchiving thread:', error)
            toast.error('Failed to unarchive thread')
        }
    }, [refetchThreads])

    const shareThread = useCallback(async (threadId: string) => {
        selectThread(threadId)
        openShareDialog()
        return { shareUrl: `/aioptimise/thread/${threadId}` }
    }, [selectThread, openShareDialog])

    const unshareThread = useCallback(async (threadId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}/share`, {
                method: 'DELETE',
            })

            if (!response.ok) {
                throw new Error('Failed to unshare thread')
            }

            refetchThreads()
            toast.success('Thread unshared')
        } catch (error) {
            console.error('Error unsharing thread:', error)
            toast.error('Failed to unshare thread')
        }
    }, [refetchThreads])

    const duplicateThread = useCallback(async (threadId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}/duplicate`, {
                method: 'POST',
            })

            if (!response.ok) {
                throw new Error('Failed to duplicate thread')
            }

            const data = await response.json()
            refetchThreads()
            selectThread(data.thread.id)
            toast.success('Thread duplicated')
        } catch (error) {
            console.error('Error duplicating thread:', error)
            toast.error('Failed to duplicate thread')
        }
    }, [refetchThreads, selectThread])

    const renameThread = useCallback(async (threadId: string, newTitle: string) => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ title: newTitle }),
            })

            if (!response.ok) {
                throw new Error('Failed to rename thread')
            }

            refetchThreads()
            toast.success('Thread renamed')
        } catch (error) {
            console.error('Error renaming thread:', error)
            toast.error('Failed to rename thread')
        }
    }, [refetchThreads])

    const updateThread = useCallback(async (threadId: string, updates: any) => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(updates),
            })

            if (!response.ok) {
                throw new Error('Failed to update thread')
            }

            const updatedThread = await response.json()
            refetchThreads()
            return updatedThread
        } catch (error) {
            console.error('Error updating thread:', error)
            toast.error('Failed to update thread')
            throw error
        }
    }, [refetchThreads])

    const addCollaborator = useCallback(async (threadId: string, userId: string, role: string = 'VIEWER') => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}/collaborators`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId, role }),
            })

            if (!response.ok) {
                throw new Error('Failed to add collaborator')
            }

            refetchThreads()
            toast.success('Collaborator added')
        } catch (error) {
            console.error('Error adding collaborator:', error)
            toast.error('Failed to add collaborator')
        }
    }, [refetchThreads])

    const removeCollaborator = useCallback(async (threadId: string, userId: string) => {
        try {
            const response = await fetch(`/api/aioptimise/threads/${threadId}/collaborators/${userId}`, {
                method: 'DELETE',
            })

            if (!response.ok) {
                throw new Error('Failed to remove collaborator')
            }

            refetchThreads()
            toast.success('Collaborator removed')
        } catch (error) {
            console.error('Error removing collaborator:', error)
            toast.error('Failed to remove collaborator')
        }
    }, [refetchThreads])

    return {
        // Pin/Star actions
        pinThread,
        unpinThread,
        starThread,
        unstarThread,

        // CRUD actions
        updateThread, // Added
        deleteThread,
        archiveThread,
        unarchiveThread,
        renameThread,
        duplicateThread,

        // Sharing
        shareThread,
        unshareThread,

        // Collaboration
        addCollaborator,
        removeCollaborator,
    }
}
