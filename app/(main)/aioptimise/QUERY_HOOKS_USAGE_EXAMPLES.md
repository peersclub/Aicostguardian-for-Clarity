# TanStack Query Hooks - Usage Examples

This document provides practical examples of using TanStack Query hooks in AIOptimise components.

## Table of Contents

- [Fetching Data](#fetching-data)
- [Mutations](#mutations)
- [Infinite Scroll](#infinite-scroll)
- [Optimistic Updates](#optimistic-updates)
- [Error Handling](#error-handling)
- [Migration Guide](#migration-guide)

---

## Fetching Data

### Fetching Threads List

**Before (raw fetch):**
```typescript
const [threads, setThreads] = useState([])
const [loading, setLoading] = useState(true)
const [error, setError] = useState(null)

useEffect(() => {
  async function loadThreads() {
    try {
      setLoading(true)
      const res = await fetch('/api/aioptimise/threads')
      if (!res.ok) throw new Error('Failed to load')
      const data = await res.json()
      setThreads(data)
    } catch (err) {
      setError(err)
    } finally {
      setLoading(false)
    }
  }
  loadThreads()
}, [])
```

**After (with useThreads hook):**
```typescript
import { useThreads } from './hooks/query/useThreads'

function MyComponent() {
  const { data: threads, isLoading, error } = useThreads({
    userId: user.id,
    isArchived: false,
  })

  if (isLoading) return <Spinner />
  if (error) return <Error message={error.message} />

  return (
    <div>
      {threads?.map(thread => (
        <ThreadItem key={thread.id} thread={thread} />
      ))}
    </div>
  )
}
```

**Benefits:**
- ✅ Automatic deduplication - multiple components calling useThreads share one request
- ✅ Background refetching when data becomes stale
- ✅ No manual loading/error state management
- ✅ Request cancellation on unmount

---

### Fetching Single Thread

```typescript
import { useThread } from './hooks/query/useThreads'

function ThreadDetail({ threadId }: { threadId: string }) {
  const {
    data: thread,
    isLoading,
    error,
    refetch,
  } = useThread(threadId)

  if (isLoading) return <Skeleton />
  if (error) return <ErrorDisplay error={error} />
  if (!thread) return <NotFound />

  return (
    <div>
      <h1>{thread.title}</h1>
      <button onClick={() => refetch()}>Refresh</button>
      {/* ... */}
    </div>
  )
}
```

---

### Fetching Collaborators

```typescript
import { useCollaborators } from './hooks/query/useCollaborators'

function CollaboratorsList({ threadId }: { threadId: string }) {
  const { data: collaborators, isLoading } = useCollaborators(threadId)

  return (
    <div>
      <h3>Collaborators ({collaborators?.length ?? 0})</h3>
      {isLoading && <Spinner />}
      <ul>
        {collaborators?.map(collab => (
          <li key={collab.id}>
            {collab.email} - {collab.role}
          </li>
        ))}
      </ul>
    </div>
  )
}
```

---

## Infinite Scroll

### Paginated Messages with Load More

```typescript
import { useMessages } from './hooks/query/useMessages'

function MessageList({ threadId }: { threadId: string }) {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
  } = useMessages(threadId, { limit: 50 })

  // Flatten all pages into a single array
  const allMessages = data?.pages.flatMap(page => page.messages) ?? []

  if (isLoading) return <Skeleton />

  return (
    <div>
      {allMessages.map(message => (
        <MessageBubble key={message.id} message={message} />
      ))}

      {hasNextPage && (
        <button
          onClick={() => fetchNextPage()}
          disabled={isFetchingNextPage}
        >
          {isFetchingNextPage ? 'Loading...' : 'Load More'}
        </button>
      )}
    </div>
  )
}
```

### Infinite Scroll with IntersectionObserver

```typescript
import { useMessages } from './hooks/query/useMessages'
import { useEffect, useRef } from 'react'

function InfiniteMessageList({ threadId }: { threadId: string }) {
  const loadMoreRef = useRef<HTMLDivElement>(null)

  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useMessages(threadId)

  // Auto-load more when scrolling to bottom
  useEffect(() => {
    if (!loadMoreRef.current || !hasNextPage) return

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !isFetchingNextPage) {
          fetchNextPage()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(loadMoreRef.current)
    return () => observer.disconnect()
  }, [fetchNextPage, hasNextPage, isFetchingNextPage])

  const allMessages = data?.pages.flatMap(page => page.messages) ?? []

  return (
    <div className="message-container">
      {allMessages.map(msg => (
        <Message key={msg.id} {...msg} />
      ))}
      <div ref={loadMoreRef} className="h-10">
        {isFetchingNextPage && <Spinner />}
      </div>
    </div>
  )
}
```

---

## Mutations

### Star/Unstar Thread with Optimistic Update

```typescript
import { useToggleStar } from './hooks/mutations/useThreadMutations'

function ThreadActions({ thread }) {
  const toggleStar = useToggleStar()

  const handleToggleStar = () => {
    toggleStar.mutate(thread.id, {
      onSuccess: () => {
        toast.success(thread.isStarred ? 'Unstarred' : 'Starred')
      },
      onError: (error) => {
        toast.error('Failed to update thread')
      },
    })
  }

  return (
    <button
      onClick={handleToggleStar}
      disabled={toggleStar.isPending}
    >
      {thread.isStarred ? '⭐' : '☆'}
      {toggleStar.isPending && ' ...'}
    </button>
  )
}
```

### Add Collaborator

```typescript
import { useAddCollaborator } from './hooks/mutations/useCollaboratorMutations'

function InviteForm({ threadId }) {
  const [email, setEmail] = useState('')
  const [role, setRole] = useState('VIEWER')

  const addCollaborator = useAddCollaborator()

  const handleSubmit = (e) => {
    e.preventDefault()
    addCollaborator.mutate(
      { threadId, input: { email, role } },
      {
        onSuccess: () => {
          setEmail('')
          toast.success('Invitation sent!')
        },
      }
    )
  }

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email address"
      />
      <select value={role} onChange={(e) => setRole(e.target.value)}>
        <option value="VIEWER">Viewer</option>
        <option value="MEMBER">Member</option>
        <option value="ADMIN">Admin</option>
      </select>
      <button type="submit" disabled={addCollaborator.isPending}>
        {addCollaborator.isPending ? 'Sending...' : 'Invite'}
      </button>
    </form>
  )
}
```

### Delete Thread

```typescript
import { useDeleteThread } from './hooks/mutations/useThreadMutations'
import { useRouter } from 'next/navigation'

function DeleteThreadButton({ threadId }) {
  const router = useRouter()
  const deleteThread = useDeleteThread()

  const handleDelete = () => {
    if (!confirm('Delete this thread?')) return

    deleteThread.mutate(threadId, {
      onSuccess: () => {
        toast.success('Thread deleted')
        router.push('/aioptimise')
      },
      onError: () => {
        toast.error('Failed to delete thread')
      },
    })
  }

  return (
    <button
      onClick={handleDelete}
      disabled={deleteThread.isPending}
      className="btn-danger"
    >
      {deleteThread.isPending ? 'Deleting...' : 'Delete Thread'}
    </button>
  )
}
```

---

## Optimistic Updates

The mutation hooks already handle optimistic updates automatically. Here's what happens behind the scenes:

```typescript
// Example: useToggleStar implementation
const toggleStar = useMutation({
  mutationFn: (threadId) => api.toggleStar(threadId),

  // 1. Before mutation - update UI immediately
  onMutate: async (threadId) => {
    // Cancel ongoing queries to prevent overwriting optimistic update
    await queryClient.cancelQueries(['threads'])

    // Snapshot current data for rollback
    const previous = queryClient.getQueryData(['threads'])

    // Optimistically update cache
    queryClient.setQueryData(['threads'], old =>
      old.map(t => t.id === threadId ? { ...t, isStarred: !t.isStarred } : t)
    )

    return { previous } // Context for rollback
  },

  // 2. On error - rollback to previous state
  onError: (err, threadId, context) => {
    queryClient.setQueryData(['threads'], context.previous)
    toast.error('Failed to star thread')
  },

  // 3. Always refetch to ensure consistency
  onSettled: () => {
    queryClient.invalidateQueries(['threads'])
  },
})
```

---

## Error Handling

### Global Error Handling

```typescript
import { useThreads } from './hooks/query/useThreads'

function ThreadList() {
  const {
    data: threads,
    isLoading,
    error,
    refetch,
  } = useThreads()

  if (error) {
    return (
      <div className="error-state">
        <h3>Failed to load threads</h3>
        <p>{error.message}</p>
        <button onClick={() => refetch()}>Try Again</button>
      </div>
    )
  }

  // ... rest of component
}
```

### Retry Configuration

```typescript
// Custom retry logic for specific query
const { data } = useThreads(
  { userId },
  {
    retry: (failureCount, error) => {
      // Don't retry on 404 or 401
      if (error.status === 404 || error.status === 401) {
        return false
      }
      // Retry up to 3 times for other errors
      return failureCount < 3
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  }
)
```

---

## Migration Guide

### Step 1: Replace useEffect + fetch with useQuery

**Before:**
```typescript
useEffect(() => {
  fetch('/api/aioptimise/threads')
    .then(res => res.json())
    .then(setThreads)
}, [])
```

**After:**
```typescript
const { data: threads } = useThreads()
```

### Step 2: Replace mutation functions with useMutation

**Before:**
```typescript
const pinThread = async (id) => {
  const res = await fetch(`/api/threads/${id}/pin`, { method: 'POST' })
  if (!res.ok) throw new Error('Failed')
  const data = await res.json()
  setThreads(prev => prev.map(t => t.id === id ? data : t))
}
```

**After:**
```typescript
const { mutate: pinThread } = useTogglePin()
// No manual state updates needed - handled by optimistic updates
```

### Step 3: Remove manual state management

**Before:**
```typescript
const [loading, setLoading] = useState(false)
const [error, setError] = useState(null)

// ... manual try/catch, loading states
```

**After:**
```typescript
const { isLoading, error } = useThreads()
// TanStack Query handles it all
```

---

## Best Practices

1. **Use query keys consistently** - Follow the established patterns
   - `['aioptimise', 'threads']` for threads
   - `['aioptimise', 'messages', threadId]` for messages

2. **Avoid prop drilling** - Use hooks directly in components that need data

3. **Leverage staleTime** - Adjust based on data volatility
   - Threads: 30s (don't change often)
   - Messages: 10s (update frequently)
   - Compression: 120s (expensive to compute)

4. **Use placeholderData** - Keep previous data while refetching for smooth UX

5. **Invalidate smartly** - Only invalidate affected queries, not entire cache

---

## Advanced Patterns

### Prefetching for Smoother Navigation

```typescript
import { useQueryClient } from '@tanstack/react-query'
import { threadsKeys } from './hooks/query/useThreads'
import { fetchThread } from './lib/api'

function ThreadListItem({ thread }) {
  const queryClient = useQueryClient()

  const prefetchThread = () => {
    queryClient.prefetchQuery({
      queryKey: threadsKeys.detail(thread.id),
      queryFn: () => fetchThread(thread.id),
      staleTime: 30_000,
    })
  }

  return (
    <div
      onMouseEnter={prefetchThread} // Prefetch on hover
      onClick={() => navigate(`/thread/${thread.id}`)}
    >
      {thread.title}
    </div>
  )
}
```

### Conditional Fetching

```typescript
// Only fetch if user has permission
const { data: thread } = useThread(threadId, {
  enabled: !!threadId && hasPermission,
})
```

### Dependent Queries

```typescript
// Fetch collaborators only after thread loads
const { data: thread } = useThread(threadId)
const { data: collaborators } = useCollaborators(threadId, {
  enabled: !!thread, // Only fetch if thread exists
})
```

---

## Debugging

### React Query DevTools

The DevTools are enabled in development mode:

```typescript
// Already configured in query-client.tsx
<ReactQueryDevtools initialIsOpen={false} />
```

**Features:**
- View all queries and their states
- See cached data
- Manually refetch or invalidate
- Monitor mutations
- Inspect query timelines

**How to access:**
- Look for the TanStack logo in the bottom-right corner
- Click to open the DevTools panel
- Explore queries, mutations, and cache

---

## Performance Tips

1. **Use `select` to derive data** - Reduce re-renders
   ```typescript
   const threadTitles = useThreads({}, {
     select: (data) => data.map(t => t.title)
   })
   ```

2. **Disable refetch when not needed**
   ```typescript
   useThreads({}, {
     refetchOnWindowFocus: false,
     refetchOnMount: false,
   })
   ```

3. **Increase staleTime for static data**
   ```typescript
   useThreads({}, {
     staleTime: Infinity, // Never refetch automatically
   })
   ```

4. **Use `keepPreviousData` for pagination**
   ```typescript
   useMessages(threadId, { limit: 50 }, {
     placeholderData: (prev) => prev, // Keep old data while loading new
   })
   ```

---

## Troubleshooting

### Issue: Data not updating after mutation

**Solution:** Ensure query invalidation is happening
```typescript
onSuccess: () => {
  queryClient.invalidateQueries(['aioptimise', 'threads'])
}
```

### Issue: Too many refetches

**Solution:** Increase `staleTime`
```typescript
useThreads({}, { staleTime: 60_000 }) // 1 minute
```

### Issue: Optimistic update not working

**Solution:** Check query keys match exactly
```typescript
// Mutation must invalidate the correct key
queryClient.invalidateQueries(['aioptimise', 'threads', 'list'])
```

---

**For more information:**
- [TanStack Query Docs](https://tanstack.com/query/latest)
- [React Query Best Practices](https://tkdodo.eu/blog/practical-react-query)
- Internal: `/app/aioptimise/hooks/query/` and `/app/aioptimise/hooks/mutations/`
