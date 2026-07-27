/**
 * Collaboration Store - Manages real-time collaboration state
 */

import { create } from 'zustand'
import { devtools } from 'zustand/middleware'
import type { OnlineUser, TypingUser } from '@/types/aioptimise'

interface CollaborationState {
    // Connection state
    isConnected: boolean
    connectionError: string | null

    // Online users in current thread
    onlineUsers: OnlineUser[]

    // Typing users in current thread
    typingUsers: TypingUser[]

    // Current user's typing state
    isTyping: boolean
    typingTimeout: NodeJS.Timeout | null
}

interface CollaborationActions {
    // Connection
    setConnected: (connected: boolean) => void
    setConnectionError: (error: string | null) => void

    // Online users
    setOnlineUsers: (users: OnlineUser[]) => void
    addOnlineUser: (user: OnlineUser) => void
    removeOnlineUser: (userId: string) => void
    updateOnlineUser: (userId: string, updates: Partial<OnlineUser>) => void

    // Typing
    setTypingUsers: (users: TypingUser[]) => void
    addTypingUser: (user: TypingUser) => void
    removeTypingUser: (userId: string) => void

    // Current user typing
    startTyping: () => void
    stopTyping: () => void

    // Reset
    reset: () => void
}

type CollaborationStore = CollaborationState & CollaborationActions

const TYPING_TIMEOUT_MS = 3000

const initialState: CollaborationState = {
    isConnected: false,
    connectionError: null,
    onlineUsers: [],
    typingUsers: [],
    isTyping: false,
    typingTimeout: null,
}

export const useCollaborationStore = create<CollaborationStore>()(
    devtools(
        (set, get) => ({
            ...initialState,

            // Connection actions
            setConnected: (connected) => set({ isConnected: connected }),
            setConnectionError: (error) => set({ connectionError: error }),

            // Online users actions
            setOnlineUsers: (users) => set({ onlineUsers: users }),

            addOnlineUser: (user) => {
                set((state) => {
                    // Avoid duplicates
                    if (state.onlineUsers.some((u) => u.userId === user.userId)) {
                        return state
                    }
                    return { onlineUsers: [...state.onlineUsers, user] }
                })
            },

            removeOnlineUser: (userId) => {
                set((state) => ({
                    onlineUsers: state.onlineUsers.filter((u) => u.userId !== userId),
                }))
            },

            updateOnlineUser: (userId, updates) => {
                set((state) => ({
                    onlineUsers: state.onlineUsers.map((u) =>
                        u.userId === userId ? { ...u, ...updates } : u
                    ),
                }))
            },

            // Typing users actions
            setTypingUsers: (users) => set({ typingUsers: users }),

            addTypingUser: (user) => {
                set((state) => {
                    // Avoid duplicates
                    if (state.typingUsers.some((u) => u.userId === user.userId)) {
                        return state
                    }
                    return { typingUsers: [...state.typingUsers, user] }
                })

                // Auto-remove after timeout (in case stop event is missed)
                setTimeout(() => {
                    get().removeTypingUser(user.userId)
                }, TYPING_TIMEOUT_MS)
            },

            removeTypingUser: (userId) => {
                set((state) => ({
                    typingUsers: state.typingUsers.filter((u) => u.userId !== userId),
                }))
            },

            // Current user typing actions
            startTyping: () => {
                const state = get()

                // Clear existing timeout
                if (state.typingTimeout) {
                    clearTimeout(state.typingTimeout)
                }

                // Set typing state with new timeout
                const timeout = setTimeout(() => {
                    get().stopTyping()
                }, TYPING_TIMEOUT_MS)

                set({ isTyping: true, typingTimeout: timeout })
            },

            stopTyping: () => {
                const { typingTimeout } = get()
                if (typingTimeout) {
                    clearTimeout(typingTimeout)
                }
                set({ isTyping: false, typingTimeout: null })
            },

            // Reset
            reset: () => {
                const { typingTimeout } = get()
                if (typingTimeout) {
                    clearTimeout(typingTimeout)
                }
                set(initialState)
            },
        }),
        { name: 'CollaborationStore' }
    )
)

// Derived selectors
export const selectActiveTypingUsers = (state: CollaborationStore) =>
    state.typingUsers.filter((u) => u.userId !== undefined)

export const selectOnlineCount = (state: CollaborationStore) =>
    state.onlineUsers.length
