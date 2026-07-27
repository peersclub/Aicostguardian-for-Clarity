/**
 * Advanced optimization hooks for AIOptimise
 *
 * These hooks provide enterprise-grade features for progressive enhancement:
 * - Prefetching strategies
 * - Suspense boundaries
 * - Performance monitoring integration
 */

// Prefetching
export {
  usePrefetchStrategy,
  useAutoPrefetch,
  useHoverPrefetch,
} from './usePrefetchStrategy'

// Suspense boundaries
export {
  useSuspenseThreads,
  useSuspenseThread,
  useSuspenseMessages,
  useSuspenseCollaborators,
  useSuspenseContext,
  QueryLoadingFallback,
  QueryErrorFallback,
  QueryBoundary,
} from './useQueryBoundary'
