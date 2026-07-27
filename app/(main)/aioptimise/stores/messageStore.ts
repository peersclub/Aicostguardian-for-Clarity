/**
 * Message Store - Manages messages for the current thread
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { Message, ModelOption } from '@/types/aioptimise'

interface MessageState {
    // Messages for current thread
    messages: Message[]

    // Streaming state
    isStreaming: boolean
    streamingMessageId: string | null

    // Loading states
    isLoading: boolean
    isLoadingOlder: boolean
    error: string | null

    // Pagination
    hasMore: boolean
    cursor: string | null

    // Editing
    editingMessageId: string | null
    editingContent: string
}

interface SendMessageOptions {
    threadId: string
    content: string
    mode: string
    model?: ModelOption
    attachments?: any[]
}

interface MessageActions {
    // Fetch messages
    fetchMessages: (threadId: string) => Promise<void>
    fetchOlderMessages: (threadId: string) => Promise<void>

    // Message operations
    addMessage: (message: Message) => void
    updateMessage: (id: string, updates: Partial<Message>) => void
    deleteMessage: (id: string) => Promise<void>

    // Streaming
    setStreamingMessageId: (id: string | null) => void
    appendToStreamingMessage: (content: string) => void
    finalizeStreamingMessage: (updates: Partial<Message>) => void

    // Editing
    startEditing: (messageId: string, content: string) => void
    updateEditingContent: (content: string) => void
    cancelEditing: () => void
    saveEdit: (threadId: string) => Promise<void>

    // Message actions
    pinMessage: (id: string) => Promise<void>
    saveMessage: (id: string) => Promise<void>
    addReaction: (id: string, emoji: string) => Promise<void>

    // Helpers
    getMessageById: (id: string) => Message | undefined

    // Reset
    reset: () => void
    clearMessages: () => void
}

type MessageStore = MessageState & MessageActions

const initialState: MessageState = {
    messages: [],
    isStreaming: false,
    streamingMessageId: null,
    isLoading: false,
    isLoadingOlder: false,
    error: null,
    hasMore: false,
    cursor: null,
    editingMessageId: null,
    editingContent: '',
}

export const useMessageStore = create<MessageStore>()(
    devtools(
        (set, get) => ({
            ...initialState,

            // Fetch messages for a thread
            fetchMessages: async (threadId) => {
                set({ isLoading: true, error: null })
                try {
                    const res = await fetch(`/api/aioptimise/threads/${threadId}/messages`)
                    if (!res.ok) throw new Error('Failed to fetch messages')
                    const data = await res.json()
                    set({
                        messages: data.messages || [],
                        hasMore: data.hasMore || false,
                        cursor: data.cursor || null,
                        isLoading: false,
                    })
                } catch (error) {
                    set({ error: (error as Error).message, isLoading: false })
                }
            },

            // Fetch older messages (pagination)
            fetchOlderMessages: async (threadId) => {
                const { cursor, hasMore } = get()
                if (!hasMore || !cursor) return

                set({ isLoadingOlder: true })
                try {
                    const res = await fetch(
                        `/api/aioptimise/threads/${threadId}/messages?cursor=${cursor}`
                    )
                    if (!res.ok) throw new Error('Failed to fetch older messages')
                    const data = await res.json()
                    set((state) => ({
                        messages: [...(data.messages || []), ...state.messages],
                        hasMore: data.hasMore || false,
                        cursor: data.cursor || null,
                        isLoadingOlder: false,
                    }))
                } catch (error) {
                    set({ error: (error as Error).message, isLoadingOlder: false })
                }
            },

            // Add a new message (local optimistic update)
            addMessage: (message) => {
                set((state) => ({
                    messages: [...state.messages, message],
                }))
            },

            // Update an existing message
            updateMessage: (id, updates) => {
                set((state) => ({
                    messages: state.messages.map((m) =>
                        m.id === id ? { ...m, ...updates } : m
                    ),
                }))
            },

            // Delete a message
            deleteMessage: async (id) => {
                const message = get().getMessageById(id)
                if (!message?.threadId) return

                // Optimistic update
                set((state) => ({
                    messages: state.messages.filter((m) => m.id !== id),
                }))

                try {
                    const res = await fetch(`/api/aioptimise/messages/${id}`, {
                        method: 'DELETE',
                    })
                    if (!res.ok) throw new Error('Failed to delete message')
                } catch (error) {
                    // Revert on error
                    if (message) {
                        get().addMessage(message)
                    }
                    set({ error: (error as Error).message })
                }
            },

            // Streaming operations
            setStreamingMessageId: (id) => {
                set({ streamingMessageId: id, isStreaming: id !== null })
            },

            appendToStreamingMessage: (content) => {
                const { streamingMessageId } = get()
                if (!streamingMessageId) return

                set((state) => ({
                    messages: state.messages.map((m) =>
                        m.id === streamingMessageId
                            ? { ...m, content: m.content + content }
                            : m
                    ),
                }))
            },

            finalizeStreamingMessage: (updates) => {
                const { streamingMessageId } = get()
                if (!streamingMessageId) return

                set((state) => ({
                    messages: state.messages.map((m) =>
                        m.id === streamingMessageId
                            ? { ...m, ...updates, status: 'complete' as const }
                            : m
                    ),
                    streamingMessageId: null,
                    isStreaming: false,
                }))
            },

            // Editing operations
            startEditing: (messageId, content) => {
                set({ editingMessageId: messageId, editingContent: content })
            },

            updateEditingContent: (content) => {
                set({ editingContent: content })
            },

            cancelEditing: () => {
                set({ editingMessageId: null, editingContent: '' })
            },

            saveEdit: async (threadId) => {
                const { editingMessageId, editingContent } = get()
                if (!editingMessageId) return

                try {
                    const res = await fetch(`/api/aioptimise/messages/${editingMessageId}`, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ content: editingContent }),
                    })
                    if (!res.ok) throw new Error('Failed to save edit')

                    get().updateMessage(editingMessageId, { content: editingContent })
                    get().cancelEditing()
                } catch (error) {
                    set({ error: (error as Error).message })
                }
            },

            // Message actions
            pinMessage: async (id) => {
                try {
                    const res = await fetch(`/api/aioptimise/messages/${id}/pin`, {
                        method: 'POST',
                    })
                    if (!res.ok) throw new Error('Failed to pin message')
                    get().updateMessage(id, { isPinned: true })
                } catch (error) {
                    set({ error: (error as Error).message })
                }
            },

            saveMessage: async (id) => {
                try {
                    const res = await fetch('/api/users/saved-messages', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ messageId: id }),
                    })
                    if (!res.ok) throw new Error('Failed to save message')
                } catch (error) {
                    set({ error: (error as Error).message })
                }
            },

            addReaction: async (id, emoji) => {
                try {
                    // Optimistic update could go here
                    const res = await fetch(`/api/aioptimise/messages/${id}/reactions`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ emoji }),
                    })
                    if (!res.ok) throw new Error('Failed to add reaction')
                } catch (error) {
                    set({ error: (error as Error).message })
                }
            },

            // Helpers
            getMessageById: (id) => get().messages.find((m) => m.id === id),

            // Reset
            reset: () => set(initialState),
            clearMessages: () => set({ messages: [], hasMore: false, cursor: null }),
        }),
        { name: 'MessageStore' }
    )
)

// Derived selectors
export const selectUserMessages = (state: MessageStore) =>
    state.messages.filter((m) => m.role === 'user')

export const selectAssistantMessages = (state: MessageStore) =>
    state.messages.filter((m) => m.role === 'assistant')

export const selectPinnedMessages = (state: MessageStore) =>
    state.messages.filter((m) => m.isPinned)
