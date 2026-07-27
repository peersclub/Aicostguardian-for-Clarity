/**
 * AI Optimise Hooks
 * 
 * Export hooks from this file for cleaner imports.
 * Hooks are organized by category.
 */

// ============================================================================
// Data Fetching & API
// ============================================================================
export { useAIOptimiseClient } from './useAIOptimiseClient'
export { useAIOptimiseData } from './useAIOptimiseData'
export { useThreadManager } from './useThreadManager'
export { useDraftManager } from './useDraftManager'

// ============================================================================
// Thread Actions
// ============================================================================
export { useThreadActions } from './useThreadActions'

// ============================================================================
// Message Actions
// ============================================================================
export { useMessageActions } from './useMessageActions'
export { useSendMessage } from './useSendMessage'
export { useFileUpload } from './useFileUpload'

// ============================================================================
// Real-time Features (Unified - use these)
// ============================================================================
export { useRealtimeTyping } from './useRealtimeTyping'
export { useRealtimeReceipts } from './useRealtimeReceipts'
export { useRealtimeService } from './useRealtimeService'
export { useThreadPresence } from './useThreadPresence'

// ============================================================================
// Analysis & Optimization
// ============================================================================
export { usePromptAnalysis } from './usePromptAnalysis'

// ============================================================================
// Advanced Features
// ============================================================================
export { usePrefetchStrategy, useAutoPrefetch } from './advanced'

// ============================================================================
// Thread & Collaboration Features (Phase 8)
// ============================================================================
export { useThreadReplies } from './useThreadReplies'
export { useHuddleManager } from './useHuddleManager'
export { useProjectContext } from './useProjectContext'
export { useOrganizationMembers } from './useOrganizationMembers'

// ============================================================================
// Model & Input Features (Phase 9)
// ============================================================================
export { useModelSelection } from './useModelSelection'
export { useStatusManager } from './useStatusManager'
export { useVoiceRecording } from './useVoiceRecording'

// ============================================================================
// Implementation Details (Internal - don't import directly)
// ============================================================================
// These are used internally by the unified hooks above:
// - usePusherTyping (used by useRealtimeTyping)
// - useThreadTyping (used by useRealtimeTyping)
// - usePusherReceipts (used by useRealtimeReceipts)
// - useMessageReceipts (used by useRealtimeReceipts)
