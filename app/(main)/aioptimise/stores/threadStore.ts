/**
 * Thread Store - Manages thread list and current thread state
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Thread, CreateThreadInput, UpdateThreadInput } from '@/types/aioptimise'

interface Section {
    id: string
    name: string
    emoji: string
    order: number
    threadIds: string[]
}

interface ThreadState {
    // Thread list
    threads: Thread[]
    sections: Section[]

    // Current thread
    currentThreadId: string | null
    currentThread: Thread | null

    // Loading states
    isLoading: boolean
    isCreating: boolean
    error: string | null

    // Filters
    showArchived: boolean
    searchQuery: string
}

interface ThreadActions {
    // Fetch threads
    fetchThreads: () => Promise<void>
    fetchSections: () => Promise<void>

    // Thread selection
    setCurrentThreadId: (id: string | null) => void
    selectThread: (threadId: string) => Promise<void>

    // CRUD operations
    createThread: (input: CreateThreadInput) => Promise<Thread | null>
    updateThread: (id: string, input: UpdateThreadInput) => Promise<void>
    deleteThread: (id: string) => Promise<void>

    // Quick actions
    archiveThread: (id: string) => Promise<void>
    unarchiveThread: (id: string) => Promise<void>
    pinThread: (id: string) => Promise<void>
    unpinThread: (id: string) => Promise<void>
    starThread: (id: string) => Promise<void>
    unstarThread: (id: string) => Promise<void>

    // Filters
    setShowArchived: (show: boolean) => void
    setSearchQuery: (query: string) => void

    // Helpers
    getThreadById: (id: string) => Thread | undefined

    // Reset
    reset: () => void
}

type ThreadStore = ThreadState & ThreadActions

const initialState: ThreadState = {
    threads: [],
    sections: [],
    currentThreadId: null,
    currentThread: null,
    isLoading: false,
    isCreating: false,
    error: null,
    showArchived: false,
    searchQuery: '',
}

export const useThreadStore = create<ThreadStore>()(
    devtools(
        (set, get) => ({
            ...initialState,

            // Fetch all threads
            fetchThreads: async () => {
                set({ isLoading: true, error: null })
                try {
                    const res = await fetch('/api/aioptimise/threads')
                    if (!res.ok) throw new Error('Failed to fetch threads')
                    const data = await res.json()
                    set({ threads: data.threads || [], isLoading: false })
                } catch (error) {
                    set({ error: (error as Error).message, isLoading: false })
                }
            },

            // Fetch sections
            fetchSections: async () => {
                try {
                    const res = await fetch('/api/aioptimise/sections')
                    if (!res.ok) return
                    const data = await res.json()
                    set({ sections: data.sections || [] })
                } catch (error) {
                    console.error('Failed to fetch sections:', error)
                }
            },

            // Set current thread ID
            setCurrentThreadId: (id) => {
                const thread = id ? get().getThreadById(id) || null : null
                set({ currentThreadId: id, currentThread: thread })
            },

            // Select and load a thread
            selectThread: async (threadId) => {
                set({ currentThreadId: threadId, isLoading: true })
                try {
                    const res = await fetch(`/api/aioptimise/threads/${threadId}`)
                    if (!res.ok) throw new Error('Failed to fetch thread')
                    const data = await res.json()
                    set({ currentThread: data.thread, isLoading: false })
                } catch (error) {
                    set({ error: (error as Error).message, isLoading: false })
                }
            },

            // Create a new thread
            createThread: async (input) => {
                set({ isCreating: true, error: null })
                try {
                    const res = await fetch('/api/aioptimise/threads', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(input),
                    })
                    if (!res.ok) throw new Error('Failed to create thread')
                    const data = await res.json()
                    const newThread = data.thread
                    set((state) => ({
                        threads: [newThread, ...state.threads],
                        currentThreadId: newThread.id,
                        currentThread: newThread,
                        isCreating: false,
                    }))
                    return newThread
                } catch (error) {
                    set({ error: (error as Error).message, isCreating: false })
                    return null
                }
            },

            // Update a thread
            updateThread: async (id, input) => {
                try {
                    const res = await fetch(`/api/aioptimise/threads/${id}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(input),
                    })
                    if (!res.ok) throw new Error('Failed to update thread')
                    const data = await res.json()
                    set((state) => ({
                        threads: state.threads.map((t) => (t.id === id ? { ...t, ...data.thread } : t)),
                        currentThread: state.currentThreadId === id ? { ...state.currentThread, ...data.thread } : state.currentThread,
                    }))
                } catch (error) {
                    set({ error: (error as Error).message })
                }
            },

            // Delete a thread
            deleteThread: async (id) => {
                try {
                    const res = await fetch(`/api/aioptimise/threads/${id}`, { method: 'DELETE' })
                    if (!res.ok) throw new Error('Failed to delete thread')
                    set((state) => ({
                        threads: state.threads.filter((t) => t.id !== id),
                        currentThreadId: state.currentThreadId === id ? null : state.currentThreadId,
                        currentThread: state.currentThreadId === id ? null : state.currentThread,
                    }))
                } catch (error) {
                    set({ error: (error as Error).message })
                }
            },

            // Archive/unarchive
            archiveThread: async (id) => get().updateThread(id, { isArchived: true }),
            unarchiveThread: async (id) => get().updateThread(id, { isArchived: false }),

            // Pin/unpin
            pinThread: async (id) => get().updateThread(id, { isPinned: true }),
            unpinThread: async (id) => get().updateThread(id, { isPinned: false }),

            // Star/unstar
            starThread: async (id) => get().updateThread(id, { isStarred: true }),
            unstarThread: async (id) => get().updateThread(id, { isStarred: false }),

            // Filters
            setShowArchived: (show) => set({ showArchived: show }),
            setSearchQuery: (query) => set({ searchQuery: query }),

            // Helpers
            getThreadById: (id) => get().threads.find((t) => t.id === id),

            // Reset
            reset: () => set(initialState),
        }),
        { name: 'ThreadStore' }
    )
)

// Derived selectors (can be used with shallow comparison)
export const selectFilteredThreads = (state: ThreadStore) => {
    let threads = state.threads

    if (!state.showArchived) {
        threads = threads.filter((t) => !t.isArchived)
    }

    if (state.searchQuery) {
        const query = state.searchQuery.toLowerCase()
        threads = threads.filter(
            (t) =>
                t.title.toLowerCase().includes(query) ||
                t.topic?.toLowerCase().includes(query)
        )
    }

    return threads
}

export const selectPinnedThreads = (state: ThreadStore) =>
    state.threads.filter((t) => t.isPinned && !t.isArchived)

export const selectStarredThreads = (state: ThreadStore) =>
    state.threads.filter((t) => t.isStarred && !t.isArchived)
