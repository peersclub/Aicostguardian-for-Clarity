/**
 * AI Optimise Stores
 * 
 * Zustand stores for state management.
 * Import from this file for cleaner imports.
 */

export { useUIStore, type ModalType } from './uiStore'
export {
    useThreadStore,
    selectFilteredThreads,
    selectPinnedThreads,
    selectStarredThreads
} from './threadStore'
export {
    useMessageStore,
    selectUserMessages,
    selectAssistantMessages,
    selectPinnedMessages
} from './messageStore'
export {
    useCollaborationStore,
    selectActiveTypingUsers,
    selectOnlineCount
} from './collaborationStore'
