/**
 * TanStack Query middleware for monitoring, logging, and performance tracking
 *
 * Middleware functions that integrate with the QueryClient to:
 * - Log all query/mutation events
 * - Track performance metrics
 * - Monitor cache hits/misses
 * - Detect slow queries
 * - Report errors to monitoring services
 *
 * USAGE:
 * Configure in providers/query-client.tsx:
 * ```tsx
 * const queryClient = new QueryClient({
 *   queryCache: new QueryCache({
 *     onSuccess: onQuerySuccess,
 *     onError: onQueryError,
 *   }),
 *   mutationCache: new MutationCache({
 *     onSuccess: onMutationSuccess,
 *     onError: onMutationError,
 *   }),
 * })
 * ```
 */

import { QueryCache, MutationCache } from '@tanstack/react-query'


// ============================================================================
// CONFIGURATION
// ============================================================================

const config = {
  // Enable/disable logging (auto-disabled in production)
  logging: process.env.NODE_ENV === 'development',

  // Slow query threshold (ms)
  slowQueryThreshold: 1000,

  // Track performance metrics
  trackPerformance: true,

  // Log cache hits
  logCacheHits: process.env.NODE_ENV === 'development',
}

// ============================================================================
// QUERY MIDDLEWARE
// ============================================================================

/**
 * Called when a query succeeds
 */
export function onQuerySuccess(data: unknown, query: any) {
  const { queryKey, state } = query
  const queryKeyStr = JSON.stringify(queryKey)

  // Development logging
  if (config.logging) {
    console.log(`✅ Query success:`, queryKeyStr, {
      dataUpdatedAt: new Date(state.dataUpdatedAt).toISOString(),
      isFresh: !state.isStale,
    })
  }
}

/**
 * Called when a query fails
 */
export function onQueryError(error: unknown, query: any) {
  const { queryKey, state } = query
  const queryKeyStr = JSON.stringify(queryKey)

  // Log error
  console.error(`❌ Query failed:`, queryKeyStr, error)



  // Report to error monitoring service (e.g., Sentry)
  if (typeof window !== 'undefined' && window.Sentry) {
    window.Sentry.captureException(error as Error, {
      tags: {
        queryKey: queryKeyStr,
        component: 'TanStackQuery',
      },
    })
  }
}

/**
 * Called before a query fetches
 */
export function onQueryFetch(query: any) {
  // Mark fetch start time for performance tracking
  if (config.trackPerformance) {
    query.state.fetchMeta = {
      ...query.state.fetchMeta,
      startTime: Date.now(),
    }
  }

  if (config.logging) {
    console.log(`🔄 Fetching:`, JSON.stringify(query.queryKey))
  }
}

// ============================================================================
// MUTATION MIDDLEWARE
// ============================================================================

/**
 * Called when a mutation succeeds
 */
export function onMutationSuccess(data: unknown, variables: unknown, context: unknown, mutation: any) {
  const { mutationKey, state } = mutation
  const mutationKeyStr = mutationKey ? JSON.stringify(mutationKey) : 'unnamed'



  if (config.logging) {
    console.log(`✅ Mutation success:`, mutationKeyStr, {
      variables,
      executionTime: state.submittedAt ? Date.now() - state.submittedAt : undefined,
    })
  }
}

/**
 * Called when a mutation fails
 */
export function onMutationError(
  error: unknown,
  variables: unknown,
  context: unknown,
  mutation: any
) {
  const { mutationKey } = mutation
  const mutationKeyStr = mutationKey ? JSON.stringify(mutationKey) : 'unnamed'



  console.error(`❌ Mutation failed:`, mutationKeyStr, {
    error,
    variables,
  })

  // Report to error monitoring
  if (typeof window !== 'undefined' && window.Sentry) {
    window.Sentry.captureException(error as Error, {
      tags: {
        mutationKey: mutationKeyStr,
        component: 'TanStackQuery',
      },
      contexts: {
        mutation: { variables },
      },
    })
  }
}

// ============================================================================
// GLOBAL CACHE OBSERVERS
// ============================================================================

/**
 * Create a QueryCache with middleware
 */
export function createQueryCacheWithMiddleware() {
  return new QueryCache({
    onSuccess: onQuerySuccess,
    onError: onQueryError,
  })
}

/**
 * Create a MutationCache with middleware
 */
export function createMutationCacheWithMiddleware() {
  return new MutationCache({
    onSuccess: onMutationSuccess,
    onError: onMutationError,
  })
}



// ============================================================================
// QUERY LABELING
// ============================================================================

/**
 * Add custom labels to queries for better debugging in DevTools
 *
 * @example
 * ```tsx
 * useQuery({
 *   queryKey: threadsKeys.list({ userId }),
 *   queryFn: fetchThreads,
 *   meta: getQueryMeta('threads-list', 'Loads all threads for user'),
 * })
 * ```
 */
export function getQueryMeta(label: string, description?: string) {
  return {
    label,
    description,
    timestamp: Date.now(),
  }
}

/**
 * Extract readable name from query key
 */
export function getReadableQueryName(queryKey: unknown[]): string {
  if (!Array.isArray(queryKey) || queryKey.length === 0) {
    return 'unknown'
  }

  // TanStack Query keys are hierarchical: ['aioptimise', 'threads', 'list', params]
  const parts = queryKey.filter((part) => typeof part === 'string')
  return parts.join(' › ')
}

// ============================================================================
// DEBUGGING UTILITIES
// ============================================================================

/**
 * Enable detailed query logging for debugging
 * Call in browser console: enableQueryLogging()
 */
export function enableQueryLogging() {
  config.logging = true
  config.logCacheHits = true
  console.log('✅ Query logging enabled')
}

/**
 * Disable query logging
 */
export function disableQueryLogging() {
  config.logging = false
  config.logCacheHits = false
  console.log('❌ Query logging disabled')
}

/**
 * Get current configuration
 */
export function getMiddlewareConfig() {
  return { ...config }
}

// Make debugging utilities available in window
if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
  ; (window as any).aiOptimiseDebug = {
    enableQueryLogging,
    disableQueryLogging,
    getMiddlewareConfig,
  }

  console.log('💡 Debug utilities available via window.aiOptimiseDebug')
  console.log('   window.aiOptimiseDebug.enableQueryLogging() - Enable detailed logging')
}

// Type augmentation for window.aiOptimiseDebug
// Note: window.Sentry is already declared in app/error.tsx
declare global {
  interface Window {
    aiOptimiseDebug?: {
      enableQueryLogging: () => void
      disableQueryLogging: () => void
      getMiddlewareConfig: () => typeof config
    }
  }
}
