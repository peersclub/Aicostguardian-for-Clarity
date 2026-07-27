'use client'

import React, { Suspense } from 'react'
import { useSuspenseQuery, useSuspenseInfiniteQuery } from '@tanstack/react-query'
import type { UseSuspenseQueryOptions, UseSuspenseInfiniteQueryOptions, InfiniteData } from '@tanstack/react-query'
import { threadsKeys } from '../query/useThreads'
import { messagesKeys } from '../query/useMessages'
import { collaboratorsKeys } from '../query/useCollaborators'
import { contextKeys } from '../query/useContext'
import { fetchJSON } from '../../lib/fetch-json'
import type {
  Thread,
  ThreadsQueryParams,
  MessagesResponse,
  MessagesQueryParams,
  Collaborator,
  ContextData,
} from '@/types/aioptimise'

/**
 * Suspense-compatible query hooks for AIOptimise
 *
 * These hooks integrate with React Suspense and Error Boundaries for declarative loading/error states.
 *
 * **WHY USE SUSPENSE?**
 * - No manual loading states - `<Suspense fallback={...}>` handles it
 * - No manual error handling - `<ErrorBoundary>` handles it
 * - Concurrent rendering - React can prioritize updates
 * - Better code splitting - Components can suspend while loading data
 *
 * **BEFORE (Manual Loading States):**
 * ```tsx
 * const { data, isLoading, error } = useThreads()
 * if (isLoading) return <Spinner />
 * if (error) return <Error error={error} />
 * return <ThreadList threads={data} />
 * ```
 *
 * **AFTER (Suspense Boundary):**
 * ```tsx
 * <Suspense fallback={<Spinner />}>
 *   <ErrorBoundary fallback={<Error />}>
 *     <ThreadListWithSuspense /> // Uses useSuspenseThreads
 *   </ErrorBoundary>
 * </Suspense>
 * ```
 *
 * The component is cleaner - no loading/error checks needed!
 *
 * @example
 * ```tsx
 * // Component using Suspense
 * function ThreadList() {
 *   const threads = useSuspenseThreads({ userId: 'user-123' })
 *   // threads is ALWAYS defined - no null checks needed
 *   return <div>{threads.map(t => <Thread key={t.id} {...t} />)}</div>
 * }
 *
 * // Wrap with Suspense in parent
 * function App() {
 *   return (
 *     <Suspense fallback={<div>Loading threads...</div>}>
 *       <ThreadList />
 *     </Suspense>
 *   )
 * }
 * ```
 */

/**
 * Suspense-compatible threads query
 * Throws promise while loading (Suspense catches it)
 */
export function useSuspenseThreads(
  params: ThreadsQueryParams = {},
  options?: Omit<UseSuspenseQueryOptions<Thread[], Error>, 'queryKey' | 'queryFn'>
) {
  const result = useSuspenseQuery({
    queryKey: threadsKeys.list(params),
    queryFn: ({ signal }) => {
      const queryParams = new URLSearchParams()
      if (params.userId) queryParams.append('userId', params.userId)
      if (params.organizationId) queryParams.append('organizationId', params.organizationId)
      if (params.threadType) queryParams.append('threadType', params.threadType)
      if (params.isArchived !== undefined) queryParams.append('isArchived', String(params.isArchived))
      if (params.isPinned !== undefined) queryParams.append('isPinned', String(params.isPinned))
      if (params.isStarred !== undefined) queryParams.append('isStarred', String(params.isStarred))
      if (params.search) queryParams.append('search', params.search)
      if (params.limit) queryParams.append('limit', String(params.limit))
      if (params.offset) queryParams.append('offset', String(params.offset))

      const url = `/api/aioptimise/threads${
        queryParams.toString() ? `?${queryParams.toString()}` : ''
      }`
      return fetchJSON<Thread[]>(url, { signal })
    },
    staleTime: 30_000,
    ...options,
  })

  return result.data
}

/**
 * Suspense-compatible single thread query
 */
export function useSuspenseThread(
  threadId: string,
  options?: Omit<UseSuspenseQueryOptions<Thread, Error>, 'queryKey' | 'queryFn'>
) {
  const result = useSuspenseQuery({
    queryKey: threadsKeys.detail(threadId),
    queryFn: ({ signal }) =>
      fetchJSON<Thread>(`/api/aioptimise/threads/${threadId}`, { signal }),
    staleTime: 20_000,
    ...options,
  })

  return result.data
}

/**
 * Suspense-compatible messages infinite query
 * For paginated message lists with infinite scroll
 */
export function useSuspenseMessages(
  threadId: string,
  params: Omit<MessagesQueryParams, 'threadId'> = { limit: 50 },
  options?: Omit<
    UseSuspenseInfiniteQueryOptions<MessagesResponse, Error>,
    'queryKey' | 'queryFn' | 'getNextPageParam' | 'initialPageParam'
  >
) {
  const result = useSuspenseInfiniteQuery({
    queryKey: messagesKeys.list(threadId),
    queryFn: ({ signal, pageParam }) => {
      const queryParams: Record<string, string> = {
        limit: String(params.limit || 50),
      }
      if (pageParam) {
        queryParams.cursor = pageParam as string
      }

      return fetchJSON<MessagesResponse>(
        `/api/aioptimise/threads/${threadId}/messages?${new URLSearchParams(queryParams).toString()}`,
        { signal }
      )
    },
    getNextPageParam: (lastPage) => (lastPage.hasMore ? lastPage.cursor : undefined),
    initialPageParam: undefined,
    staleTime: 10_000,
    ...options,
  })

  // result.data is InfiniteData<MessagesResponse> which has .pages property
  const infiniteData = result.data as unknown as InfiniteData<MessagesResponse>
  const pages = infiniteData.pages
  const messages = pages.flatMap((page) => page.messages)

  return {
    pages,
    messages,
    fetchNextPage: result.fetchNextPage,
    hasNextPage: result.hasNextPage,
    isFetchingNextPage: result.isFetchingNextPage,
  }
}

/**
 * Suspense-compatible collaborators query
 */
export function useSuspenseCollaborators(
  threadId: string,
  options?: Omit<UseSuspenseQueryOptions<Collaborator[], Error>, 'queryKey' | 'queryFn'>
) {
  const result = useSuspenseQuery({
    queryKey: collaboratorsKeys.list(threadId),
    queryFn: ({ signal }) =>
      fetchJSON<Collaborator[]>(
        `/api/aioptimise/threads/${threadId}/collaborators`,
        { signal }
      ),
    staleTime: 30_000,
    ...options,
  })

  return result.data
}

/**
 * Suspense-compatible context data query
 */
export function useSuspenseContext(
  threadId: string,
  options?: Omit<UseSuspenseQueryOptions<ContextData, Error>, 'queryKey' | 'queryFn'>
) {
  const result = useSuspenseQuery({
    queryKey: contextKeys.list(threadId),
    queryFn: ({ signal }) =>
      fetchJSON<ContextData>(`/api/aioptimise/threads/${threadId}/context`, { signal }),
    staleTime: 60_000,
    ...options,
  })

  return result.data
}

/**
 * Type-safe loading fallback component
 * Provides consistent loading UI across the app
 */
export function QueryLoadingFallback({ message = 'Loading...' }: { message?: string }) {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-700 border-t-indigo-500" />
        <p className="text-sm text-gray-400">{message}</p>
      </div>
    </div>
  )
}

/**
 * Type-safe error fallback component
 * Provides consistent error UI with retry
 */
export function QueryErrorFallback({
  error,
  reset,
}: {
  error: Error
  reset?: () => void
}) {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="max-w-md rounded-xl border border-red-500/20 bg-red-500/10 p-6">
        <div className="mb-4 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/20">
            <svg
              className="h-5 w-5 text-red-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div>
            <h3 className="font-semibold text-white">Failed to load data</h3>
            <p className="text-sm text-gray-400">{error.message}</p>
          </div>
        </div>
        {reset && (
          <button
            onClick={reset}
            className="w-full rounded-lg bg-red-500/20 px-4 py-2 text-sm font-medium text-white hover:bg-red-500/30 transition-colors"
          >
            Try Again
          </button>
        )}
      </div>
    </div>
  )
}

/**
 * Reusable Suspense wrapper with consistent fallbacks
 *
 * @example
 * ```tsx
 * <QueryBoundary
 *   loadingFallback={<Spinner />}
 *   errorFallback={(error, reset) => <Error error={error} retry={reset} />}
 * >
 *   <ThreadList /> // Uses Suspense hooks
 * </QueryBoundary>
 * ```
 */
export function QueryBoundary({
  children,
  loadingFallback = <QueryLoadingFallback />,
  errorFallback = (error: Error, reset: () => void) => (
    <QueryErrorFallback error={error} reset={reset} />
  ),
}: {
  children: React.ReactNode
  loadingFallback?: React.ReactNode
  errorFallback?: (error: Error, reset: () => void) => React.ReactNode
}) {
  return (
    <ErrorBoundary fallback={errorFallback}>
      <Suspense fallback={loadingFallback}>{children}</Suspense>
    </ErrorBoundary>
  )
}

/**
 * Simple Error Boundary implementation
 * Catches errors from child components
 */
class ErrorBoundary extends React.Component<
  {
    children: React.ReactNode
    fallback: (error: Error, reset: () => void) => React.ReactNode
  },
  { error: Error | null }
> {
  constructor(props: {
    children: React.ReactNode
    fallback: (error: Error, reset: () => void) => React.ReactNode
  }) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error: Error) {
    return { error }
  }

  reset = () => {
    this.setState({ error: null })
  }

  render() {
    if (this.state.error) {
      return this.props.fallback(this.state.error, this.reset)
    }

    return this.props.children
  }
}
