'use client'

import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ReactQueryDevtools } from '@tanstack/react-query-devtools'
import { useState, type ReactNode } from 'react'
import {
  createQueryCacheWithMiddleware,
  createMutationCacheWithMiddleware,
} from '../lib/query-middleware'

/**
 * TanStack Query configuration for AIOptimise
 *
 * Key settings:
 * - staleTime: 20s - Data is considered fresh for 20 seconds before refetching
 * - gcTime: 5min - Inactive query results are cached for 5 minutes
 * - retry: 1 - Retry failed requests once (reduces unnecessary retries for auth errors)
 * - refetchOnWindowFocus: false - Prevents surprising refetches when switching tabs
 *
 * Middleware:
 * - Query/mutation logging in development
 * - Performance monitoring
 * - Error reporting
 * - Cache hit tracking
 */
function makeQueryClient() {
  return new QueryClient({
    queryCache: createQueryCacheWithMiddleware(),
    mutationCache: createMutationCacheWithMiddleware(),
    defaultOptions: {
      queries: {
        // Data is considered fresh for 20 seconds
        staleTime: 20_000,
        // Inactive query results are kept in cache for 5 minutes
        gcTime: 300_000,
        // Retry failed requests once
        retry: 1,
        // Don't refetch on window focus (can be surprising for users)
        refetchOnWindowFocus: false,
        // Refetch on mount if data is stale
        refetchOnMount: true,
        // Don't refetch on reconnect (we'll rely on mutations to update data)
        refetchOnReconnect: false,
      },
      mutations: {
        // Retry mutations once (but not for 4xx errors)
        retry: (failureCount, error: any) => {
          // Don't retry on client errors (4xx)
          if (error?.status >= 400 && error?.status < 500) {
            return false
          }
          // Retry once for network errors or 5xx
          return failureCount < 1
        },
      },
    },
  })
}

// Browser-only query client
let browserQueryClient: QueryClient | undefined = undefined

function getQueryClient() {
  if (typeof window === 'undefined') {
    // Server: always make a new query client
    return makeQueryClient()
  } else {
    // Browser: make a new query client if we don't already have one
    if (!browserQueryClient) {
      browserQueryClient = makeQueryClient()
    }
    return browserQueryClient
  }
}

interface AIOptimiseQueryProviderProps {
  children: ReactNode
}

/**
 * Query provider for the AIOptimise area
 * Wraps the AIOptimise client tree with TanStack Query context
 */
export function AIOptimiseQueryProvider({ children }: AIOptimiseQueryProviderProps) {
  // NOTE: Avoid useState when initializing the query client if you don't
  // have a suspense boundary between this and the code that may
  // suspend because React will throw away the client on the initial
  // render if it suspends and there is no boundary
  const queryClient = getQueryClient()

  return (
    <QueryClientProvider client={queryClient}>
      {children}
      {/* Only show devtools in development */}
      {process.env.NODE_ENV === 'development' && (
        <ReactQueryDevtools
          initialIsOpen={false}
        />
      )}
    </QueryClientProvider>
  )
}
