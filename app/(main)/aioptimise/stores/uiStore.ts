/**
 * UI Store - Manages UI state like modals, panels, and tabs
 * 
 * This is the simplest store and a good starting point for migration.
 */

import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

export type ModalType =
    | 'search'
    | 'share'
    | 'projectSettings'
    | 'threadManagement'
    | 'contextViewer'
    | 'huddleManager'
    | 'savedItems'
    | 'statusPicker'
    | 'threadCreation'
    | 'reminder'
    | 'attachmentPanel'

interface UIState {
    // Sidebar
    sidebarOpen: boolean
    sidebarSection: 'threads' | 'channels' | 'dms'

    // Active tab
    activeTab: 'chat' | 'canvas'

    // Info panel
    infoPanelOpen: boolean

    // Input mode
    useAdvancedInput: boolean

    // Modals - using a Set-like approach for multiple modals
    openModals: Set<ModalType>

    // Loading states
    isLoadingThread: boolean
    isLoadingMessages: boolean
    isStreaming: boolean

    // Highlighted message (for search results, mentions, etc.)
    highlightedMessageId: string | null
}

interface UIActions {
    // Sidebar
    toggleSidebar: () => void
    setSidebarOpen: (open: boolean) => void
    setSidebarSection: (section: 'threads' | 'channels' | 'dms') => void

    // Tab
    setActiveTab: (tab: 'chat' | 'canvas') => void

    // Info panel
    toggleInfoPanel: () => void
    setInfoPanelOpen: (open: boolean) => void

    // Input mode
    setUseAdvancedInput: (use: boolean) => void

    // Modals
    openModal: (modal: ModalType) => void
    closeModal: (modal: ModalType) => void
    toggleModal: (modal: ModalType) => void
    isModalOpen: (modal: ModalType) => boolean
    closeAllModals: () => void

    // Loading
    setIsLoadingThread: (loading: boolean) => void
    setIsLoadingMessages: (loading: boolean) => void
    setIsStreaming: (streaming: boolean) => void

    // Highlighted message
    setHighlightedMessageId: (id: string | null) => void
    clearHighlight: () => void

    // Reset
    reset: () => void
}

type UIStore = UIState & UIActions

const initialState: UIState = {
    sidebarOpen: true,
    sidebarSection: 'threads',
    activeTab: 'chat',
    infoPanelOpen: false,
    useAdvancedInput: false,
    openModals: new Set(),
    isLoadingThread: false,
    isLoadingMessages: false,
    isStreaming: false,
    highlightedMessageId: null,
}

export const useUIStore = create<UIStore>()(
    devtools(
        (set, get) => ({
            ...initialState,

            // Sidebar actions
            toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
            setSidebarOpen: (open) => set({ sidebarOpen: open }),
            setSidebarSection: (section) => set({ sidebarSection: section }),

            // Tab actions
            setActiveTab: (tab) => set({ activeTab: tab }),

            // Info panel actions
            toggleInfoPanel: () => set((state) => ({ infoPanelOpen: !state.infoPanelOpen })),
            setInfoPanelOpen: (open) => set({ infoPanelOpen: open }),

            // Input mode actions
            setUseAdvancedInput: (use) => set({ useAdvancedInput: use }),

            // Modal actions
            openModal: (modal) => set((state) => {
                const newModals = new Set(state.openModals)
                newModals.add(modal)
                return { openModals: newModals }
            }),
            closeModal: (modal) => set((state) => {
                const newModals = new Set(state.openModals)
                newModals.delete(modal)
                return { openModals: newModals }
            }),
            toggleModal: (modal) => {
                const state = get()
                if (state.openModals.has(modal)) {
                    state.closeModal(modal)
                } else {
                    state.openModal(modal)
                }
            },
            isModalOpen: (modal) => get().openModals.has(modal),
            closeAllModals: () => set({ openModals: new Set() }),

            // Loading actions
            setIsLoadingThread: (loading) => set({ isLoadingThread: loading }),
            setIsLoadingMessages: (loading) => set({ isLoadingMessages: loading }),
            setIsStreaming: (streaming) => set({ isStreaming: streaming }),

            // Highlighted message actions
            setHighlightedMessageId: (id) => set({ highlightedMessageId: id }),
            clearHighlight: () => set({ highlightedMessageId: null }),

            // Reset
            reset: () => set(initialState),
        }),
        { name: 'UIStore' }
    )
)
