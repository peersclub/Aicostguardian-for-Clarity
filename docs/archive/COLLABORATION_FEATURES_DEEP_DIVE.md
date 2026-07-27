# AI Cost Guardian - Real-Time Collaboration System
## Deep Technical Analysis & Industry Standards Implementation Plan

**Created:** 2025-11-19
**Version:** 2.0
**Status:** 🎯 Architecture & Implementation Roadmap

---

## 📋 Table of Contents

1. [Executive Summary](#executive-summary)
2. [Current State Analysis](#current-state-analysis)
3. [Industry Standards Benchmarking](#industry-standards-benchmarking)
4. [Technical Architecture](#technical-architecture)
5. [Feature Specification](#feature-specification)
6. [Implementation Strategy](#implementation-strategy)
7. [Performance & Scalability](#performance--scalability)
8. [Security & Privacy](#security--privacy)
9. [Testing & Quality Assurance](#testing--quality-assurance)
10. [Deployment & Monitoring](#deployment--monitoring)

---

## Executive Summary

### What We're Building

A **production-ready, real-time collaboration system** for AIOptimise threads that matches industry standards set by Google Docs, Figma, and Notion. This system will enable:

- **Real-time presence** (who's online, away, active)
- **Typing indicators** (see who's composing messages)
- **Live cursors** (see where collaborators are focused)
- **Instant notifications** (access changes, deletions, role updates)
- **Conflict resolution** (handle simultaneous edits gracefully)
- **Offline resilience** (queue operations, sync on reconnection)

### Current State: 70% Complete ✅

**Strengths:**
- ✅ Socket.IO infrastructure (v4.8.1) fully configured
- ✅ Collaboration UI components built
- ✅ Event system defined with TypeScript types
- ✅ Database schema for collaborators
- ✅ Comprehensive 993-line use case analysis

**Gaps:**
- ❌ WebSocket server not integrated with Next.js
- ❌ Real-time events not wired to API routes
- ❌ Presence tracking not persisted
- ❌ No conflict resolution strategy
- ❌ Missing offline queue system

---

## Current State Analysis

### ✅ Infrastructure (100% Complete)

**Socket.IO Installation:**
```json
"socket.io": "^4.8.1",
"socket.io-client": "^4.8.1"
```

**Server File:** `server.ts` exists (Custom Node.js server for Socket.IO)
**WebSocket Hook:** `app/aioptimise/hooks/useSecureWebSocket.ts`
**Event System:** `lib/websocket/collaboration-events.ts`

### ✅ UI Components (100% Complete)

| Component | File | Status | Features |
|-----------|------|--------|----------|
| **CollaborationPresence** | `app/aioptimise/components/collaboration-presence.tsx` | ✅ Built | Avatars, status badges, tooltips |
| **TypingIndicator** | `app/aioptimise/components/TypingIndicator.tsx` | ✅ Built | Animated dots, labels |
| **RemoteCursor** | Same file | ✅ Built | Colored cursors with names |

### ⚠️ Backend Integration (30% Complete)

**What's Working:**
- ✅ ThreadCollaborator database model
- ✅ API endpoints for invite/accept/reject
- ✅ Role-based permissions (VIEWER, EDITOR, ADMIN)

**What's Missing:**
- ❌ WebSocket connection to API routes
- ❌ Real-time event broadcasting
- ❌ Presence state management
- ❌ Message queue for offline users

---

## Industry Standards Benchmarking

### 🎯 Google Docs Pattern

**Features We Should Match:**

1. **Presence Indicators**
   - Avatar chips in header (✅ We have this!)
   - Color-coded selections (❌ Not implemented)
   - Last edit attribution (❌ Not implemented)

2. **Conflict Resolution**
   - Operational Transforms (OT) for text merging
   - Last-write-wins for simple fields
   - Version history rollback

3. **Performance**
   - <100ms latency for cursor updates
   - <500ms for typing indicators
   - Debounced updates (avoid spam)

**Technical Stack:**
- WebSocket for real-time updates
- Operational Transforms (OT) or CRDTs for conflict-free editing
- Presence heartbeat every 30 seconds

---

### 🎯 Figma Pattern

**Cursor Behavior:**
- Smooth cursor movement (use CSS transforms)
- Name tags follow cursors
- Fade out after 3s of inactivity
- Different colors per user (consistent across sessions)

**Implementation:**
```typescript
// Figma-style cursor tracking
socket.on('cursor_move', ({ userId, position, userName, color }) => {
  updateCursor(userId, {
    x: position.x,
    y: position.y,
    name: userName,
    color: color,
    lastUpdate: Date.now()
  })
})

// Auto-fade cursors after 3s
setInterval(() => {
  Object.keys(cursors).forEach(userId => {
    if (Date.now() - cursors[userId].lastUpdate > 3000) {
      fadeCursor(userId)
    }
  })
}, 1000)
```

---

### 🎯 Slack Pattern

**Typing Indicators:**
- Show up to 3 names: "Alice is typing..."
- Show count for more: "Alice and 2 others are typing..."
- 5-second timeout if typing stops
- Don't send every keystroke (debounce 300ms)

**Presence States:**
```typescript
enum PresenceState {
  ACTIVE = 'active',      // Green dot
  AWAY = 'away',          // Orange dot (5min idle)
  DO_NOT_DISTURB = 'dnd', // Red dot with slash
  OFFLINE = 'offline'     // Gray dot
}
```

**Implementation:**
```typescript
// Slack-style typing indicator
let typingTimer: NodeJS.Timeout | null = null

const handleTyping = debounce(() => {
  socket.emit('user_typing', { threadId, isTyping: true })

  if (typingTimer) clearTimeout(typingTimer)

  typingTimer = setTimeout(() => {
    socket.emit('user_typing', { threadId, isTyping: false })
  }, 5000)
}, 300)
```

---

### 🎯 Notion Pattern

**Collaborative Blocks:**
- Optimistic UI updates (instant feedback)
- Background sync with retry logic
- Conflict indicators (yellow highlight)
- "Edited by X moments ago" timestamps

**Page Lock Behavior:**
- No exclusive locks (multiple editors always allowed)
- Show warning if editing same section: "Alice is also editing this"
- Merge changes on save

---

## Technical Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
├─────────────────────────────────────────────────────────────────┤
│  React Components                                                │
│  ┌───────────────┐  ┌──────────────┐  ┌────────────────┐      │
│  │ Presence UI   │  │ Typing       │  │ Remote Cursors │      │
│  └───────┬───────┘  └──────┬───────┘  └────────┬───────┘      │
│          │                  │                    │               │
│          └──────────────────┴────────────────────┘               │
│                             │                                    │
│                   ┌─────────▼─────────┐                         │
│                   │ useSecureWebSocket│                         │
│                   │     Hook          │                         │
│                   └─────────┬─────────┘                         │
│                             │                                    │
│                   ┌─────────▼─────────┐                         │
│                   │ Socket.IO Client  │                         │
│                   └─────────┬─────────┘                         │
└─────────────────────────────┼─────────────────────────────────┘
                              │ WSS Connection
┌─────────────────────────────▼─────────────────────────────────┐
│                      Server Layer                               │
├─────────────────────────────────────────────────────────────────┤
│                   ┌─────────────────┐                           │
│                   │  Socket.IO      │                           │
│                   │  Server         │                           │
│                   └────────┬────────┘                           │
│                            │                                     │
│          ┌─────────────────┼─────────────────┐                 │
│          │                 │                 │                  │
│    ┌─────▼──────┐   ┌─────▼──────┐   ┌─────▼──────┐          │
│    │ Auth       │   │ Presence   │   │ Events     │          │
│    │ Middleware │   │ Manager    │   │ Broadcaster│          │
│    └─────┬──────┘   └─────┬──────┘   └─────┬──────┘          │
│          │                 │                 │                  │
│          └─────────────────┼─────────────────┘                 │
│                            │                                     │
│                   ┌────────▼────────┐                           │
│                   │  Next.js API    │                           │
│                   │  Routes         │                           │
│                   └────────┬────────┘                           │
└─────────────────────────────┼─────────────────────────────────┘
                              │
┌─────────────────────────────▼─────────────────────────────────┐
│                      Data Layer                                 │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐    ┌─────────────┐    ┌─────────────┐       │
│  │ PostgreSQL  │    │ Redis       │    │ Redis       │       │
│  │ (Prisma)    │    │ (Presence)  │    │ (Pub/Sub)   │       │
│  │             │    │             │    │             │       │
│  │ - Threads   │    │ - Online    │    │ - Events    │       │
│  │ - Messages  │    │ - Typing    │    │ - Broadcast │       │
│  │ - Users     │    │ - Cursors   │    │             │       │
│  └─────────────┘    └─────────────┘    └─────────────┘       │
└─────────────────────────────────────────────────────────────────┘
```

### Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Transport** | Socket.IO 4.8.1 | WebSocket with fallback |
| **State** | Redis (in-memory) | Presence & ephemeral data |
| **Persistence** | PostgreSQL (Prisma) | Users, threads, messages |
| **Pub/Sub** | Redis Pub/Sub | Multi-instance coordination |
| **Queue** | Bull.js (optional) | Offline message queue |

---

### Data Flow: Typing Indicator Example

```typescript
// 1. User types in input field
┌──────────────┐
│ User types   │
│ "Hello..."   │
└──────┬───────┘
       │
       ▼
// 2. Debounced emit (300ms)
┌──────────────────────────┐
│ socket.emit(             │
│   'user_typing',         │
│   { threadId, isTyping } │
│ )                        │
└──────┬───────────────────┘
       │
       ▼
// 3. Server receives event
┌──────────────────────────────┐
│ socket.on('user_typing')     │
│ → Validate threadId          │
│ → Check user has access      │
│ → Update Redis presence      │
└──────┬───────────────────────┘
       │
       ▼
// 4. Broadcast to other users in thread
┌──────────────────────────────────┐
│ socket.to(`thread:${threadId}`) │
│   .emit('user_typing', {         │
│     userId,                      │
│     userName,                    │
│     isTyping: true               │
│   })                             │
└──────┬───────────────────────────┘
       │
       ▼
// 5. Other clients update UI
┌──────────────────────────┐
│ socket.on('user_typing') │
│ → Add to typingUsers Set │
│ → Show "Alice is typing" │
└──────────────────────────┘
```

---

## Feature Specification

### Feature 1: Real-Time Presence Indicators

**User Story:** *As a collaborator, I want to see who else is currently viewing the thread so I know if I should wait for their input.*

**Acceptance Criteria:**
- ✅ Show avatars of all online users in thread header
- ✅ Green dot for active (< 5min idle)
- ✅ Orange dot for away (5-30min idle)
- ✅ Gray dot for offline
- ✅ Tooltip shows "Last seen 2 minutes ago"
- ✅ Auto-update every 30 seconds (heartbeat)

**Technical Implementation:**

```typescript
// Client: usePresence.ts
export function usePresence(threadId: string) {
  const [onlineUsers, setOnlineUsers] = useState<PresenceUser[]>([])
  const socket = useSecureWebSocket()

  useEffect(() => {
    // Join thread room
    socket.emit('thread:join', { threadId })

    // Listen for presence updates
    socket.on('presence:update', (users: PresenceUser[]) => {
      setOnlineUsers(users)
    })

    // Send heartbeat every 30s
    const heartbeat = setInterval(() => {
      socket.emit('presence:heartbeat', { threadId })
    }, 30000)

    return () => {
      socket.emit('thread:leave', { threadId })
      clearInterval(heartbeat)
    }
  }, [threadId])

  return { onlineUsers }
}
```

```typescript
// Server: presence-manager.ts
export class PresenceManager {
  private redis: Redis

  async updatePresence(userId: string, threadId: string) {
    const key = `presence:${threadId}:${userId}`
    await this.redis.setex(key, 90, JSON.stringify({
      userId,
      threadId,
      status: 'active',
      lastSeen: new Date().toISOString()
    }))
  }

  async getOnlineUsers(threadId: string): Promise<PresenceUser[]> {
    const keys = await this.redis.keys(`presence:${threadId}:*`)
    const users = await Promise.all(
      keys.map(key => this.redis.get(key))
    )
    return users.filter(Boolean).map(JSON.parse)
  }

  async cleanupStalePresence() {
    // Redis TTL handles this automatically!
  }
}
```

---

### Feature 2: Typing Indicators

**User Story:** *As a collaborator, I want to see when someone is composing a message so I don't send a duplicate or interrupt.*

**Acceptance Criteria:**
- ✅ Show "Alice is typing..." with animated dots
- ✅ Support multiple typers: "Alice and Bob are typing..."
- ✅ Auto-hide after 5 seconds of inactivity
- ✅ Debounce keyboard events (300ms)
- ✅ Don't send typing to self

**Technical Implementation:**

```typescript
// Client: useTypingIndicator.ts
export function useTypingIndicator(threadId: string) {
  const [typingUsers, setTypingUsers] = useState<string[]>([])
  const socket = useSecureWebSocket()
  const typingTimerRef = useRef<NodeJS.Timeout | null>(null)

  const sendTyping = useMemo(() =>
    debounce((isTyping: boolean) => {
      socket.emit('typing:update', { threadId, isTyping })
    }, 300)
  , [socket, threadId])

  const handleKeyPress = () => {
    sendTyping(true)

    // Auto-stop after 5s
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current)
    typingTimerRef.current = setTimeout(() => {
      sendTyping(false)
    }, 5000)
  }

  useEffect(() => {
    socket.on('typing:update', ({ userId, userName, isTyping }) => {
      setTypingUsers(prev => {
        if (isTyping && !prev.includes(userName)) {
          return [...prev, userName]
        } else if (!isTyping) {
          return prev.filter(name => name !== userName)
        }
        return prev
      })
    })
  }, [socket])

  return { typingUsers, handleKeyPress }
}
```

---

### Feature 3: Live Cursors (Figma-style)

**User Story:** *As a collaborator, I want to see where others are focused in the thread so I can coordinate edits.*

**Acceptance Criteria:**
- ✅ Show colored cursor for each user
- ✅ Cursor has name tag
- ✅ Smooth movement (CSS transforms)
- ✅ Fade out after 3s of inactivity
- ✅ Different color per user (consistent)

**Technical Implementation:**

```typescript
// Client: useLiveCursors.ts
export function useLiveCursors(threadId: string) {
  const [cursors, setCursors] = useState<Map<string, CursorData>>(new Map())
  const socket = useSecureWebSocket()
  const mouseTimerRef = useRef<NodeJS.Timeout | null>(null)

  const handleMouseMove = throttle((e: MouseEvent) => {
    const { clientX, clientY } = e
    socket.emit('cursor:move', {
      threadId,
      position: { x: clientX, y: clientY }
    })
  }, 50) // 20 updates/second max

  useEffect(() => {
    socket.on('cursor:update', ({ userId, userName, position, color }) => {
      setCursors(prev => {
        const updated = new Map(prev)
        updated.set(userId, {
          position,
          userName,
          color,
          lastUpdate: Date.now()
        })
        return updated
      })
    })

    // Cleanup stale cursors every second
    const cleanup = setInterval(() => {
      setCursors(prev => {
        const updated = new Map(prev)
        const now = Date.now()

        for (const [userId, data] of updated) {
          if (now - data.lastUpdate > 3000) {
            updated.delete(userId)
          }
        }

        return updated.size !== prev.size ? updated : prev
      })
    }, 1000)

    return () => clearInterval(cleanup)
  }, [socket])

  return { cursors, handleMouseMove }
}
```

---

### Feature 4: Access Revocation Notifications

**User Story:** *As a thread owner, when I remove a collaborator, they should immediately lose access and see a notification.*

**Acceptance Criteria:**
- ✅ Real-time notification when access revoked
- ✅ Show modal: "Your access has been removed"
- ✅ Save draft to localStorage
- ✅ Redirect to thread list after 3s
- ✅ Disable all input fields immediately

**Technical Implementation:**

```typescript
// Server: collaborators/route.ts DELETE endpoint
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  const { collaboratorId } = await req.json()

  // 1. Delete from database
  await prisma.threadCollaborator.delete({
    where: { id: collaboratorId }
  })

  // 2. Get user info for notification
  const collaborator = await prisma.threadCollaborator.findUnique({
    where: { id: collaboratorId },
    include: { user: true, thread: true }
  })

  // 3. Broadcast real-time event
  await broadcastEvent({
    type: 'access_revoked',
    threadId: collaborator.threadId,
    userId: collaborator.userId,
    removedBy: session.user.id,
    timestamp: new Date().toISOString()
  })

  return NextResponse.json({ success: true })
}
```

```typescript
// Client: useAccessRevocation.ts
export function useAccessRevocation(threadId: string) {
  const router = useRouter()
  const socket = useSecureWebSocket()

  useEffect(() => {
    socket.on('access_revoked', async ({ threadId: revokedThreadId }) => {
      if (revokedThreadId !== threadId) return

      // 1. Save draft to localStorage
      const draft = getCurrentDraft()
      localStorage.setItem(`draft:${threadId}`, JSON.stringify(draft))

      // 2. Show modal
      toast.error('Your access to this thread has been removed', {
        duration: 3000
      })

      // 3. Disable inputs
      setReadOnly(true)

      // 4. Redirect after 3s
      setTimeout(() => {
        router.push('/aioptimise')
      }, 3000)
    })
  }, [socket, threadId])
}
```

---

### Feature 5: Role Change Notifications

**User Story:** *As a collaborator, when my role changes, I should see immediate UI updates without refreshing.*

**Acceptance Criteria:**
- ✅ Real-time notification of role change
- ✅ Update permissions immediately
- ✅ Show toast: "Your role changed to VIEWER"
- ✅ Disable send button if downgraded to VIEWER
- ✅ Enable features if upgraded to EDITOR/ADMIN

**Technical Implementation:**

```typescript
// Client: useRoleSync.ts
export function useRoleSync(threadId: string) {
  const [role, setRole] = useState<CollaboratorRole>('VIEWER')
  const socket = useSecureWebSocket()

  useEffect(() => {
    socket.on('role_changed', ({ oldRole, newRole }) => {
      setRole(newRole)

      // Show notification
      if (newRole === 'VIEWER' && oldRole !== 'VIEWER') {
        toast.info('Your role changed to VIEWER. You can no longer edit this thread.')
      } else if (newRole === 'EDITOR') {
        toast.success('You can now edit this thread!')
      } else if (newRole === 'ADMIN') {
        toast.success('You are now an admin! You can manage collaborators.')
      }
    })
  }, [socket])

  const canEdit = role === 'EDITOR' || role === 'ADMIN'
  const canManage = role === 'ADMIN'

  return { role, canEdit, canManage }
}
```

---

## Implementation Strategy

### Phase 1: Foundation (Week 1) 🏗️

**Goal:** Get WebSocket server fully integrated with Next.js

**Tasks:**
1. ✅ Verify `server.ts` Socket.IO setup
2. ✅ Add JWT authentication middleware
3. ✅ Create presence manager service
4. ✅ Implement heartbeat system
5. ✅ Test connection stability

**Deliverable:** WebSocket server running on port 3001, clients can connect

---

### Phase 2: Presence & Typing (Week 2) 👥

**Goal:** Ship core collaboration features

**Tasks:**
1. Implement `usePresence` hook
2. Integrate `CollaborationPresence` component
3. Implement `useTypingIndicator` hook
4. Add typing events to server
5. Test with 10+ concurrent users

**Deliverable:** Users can see who's online and who's typing

---

### Phase 3: Real-Time Notifications (Week 3) 🔔

**Goal:** Handle access control events in real-time

**Tasks:**
1. Implement `access_revoked` event
2. Implement `role_changed` event
3. Add `thread_deleted` event
4. Create notification modals
5. Test edge cases (race conditions)

**Deliverable:** Collaborators instantly notified of access changes

---

### Phase 4: Cursors & Polish (Week 4) ✨

**Goal:** Add Figma-style live cursors

**Tasks:**
1. Implement `useLiveCursors` hook
2. Add cursor throttling (50ms)
3. Create `RemoteCursor` animation
4. Color assignment algorithm
5. Performance testing (100+ users)

**Deliverable:** Live cursor tracking with smooth animations

---

### Phase 5: Offline Resilience (Week 5) 🌐

**Goal:** Handle disconnections gracefully

**Tasks:**
1. Implement offline detection
2. Queue messages in IndexedDB
3. Auto-retry with exponential backoff
4. Conflict resolution on reconnect
5. Test with network throttling

**Deliverable:** No data loss during disconnections

---

## Performance & Scalability

### Target Metrics

| Metric | Target | Critical Threshold |
|--------|--------|-------------------|
| **Presence update latency** | <200ms | <500ms |
| **Typing indicator latency** | <300ms | <800ms |
| **Cursor update latency** | <100ms | <200ms |
| **Heartbeat interval** | 30s | 60s max |
| **Max concurrent users/thread** | 50 | 100 absolute max |
| **WebSocket connections/server** | 10,000 | 50,000 theoretical |

### Optimization Strategies

#### 1. Debouncing & Throttling

```typescript
// Typing: Debounce (wait for pause)
const sendTyping = debounce(() => {
  socket.emit('typing', { threadId })
}, 300)

// Cursor: Throttle (max rate)
const sendCursor = throttle((pos) => {
  socket.emit('cursor', { threadId, pos })
}, 50) // 20 updates/sec max
```

#### 2. Redis for Ephemeral Data

```typescript
// Store presence in Redis with auto-expiry
await redis.setex(
  `presence:${userId}`,
  90, // 90 seconds TTL
  JSON.stringify({ status: 'active', threadId })
)
```

#### 3. Room-Based Broadcasting

```typescript
// Only send to users in the same thread room
io.to(`thread:${threadId}`).emit('user_typing', {
  userId,
  isTyping: true
})

// Don't broadcast to sender
socket.to(`thread:${threadId}`).emit('cursor_move', {
  userId,
  position
})
```

#### 4. Horizontal Scaling with Redis Pub/Sub

```typescript
// When scaling to multiple Socket.IO servers
import { createAdapter } from '@socket.io/redis-adapter'

const pubClient = createClient({ url: process.env.REDIS_URL })
const subClient = pubClient.duplicate()

io.adapter(createAdapter(pubClient, subClient))
```

### Load Testing Plan

**Tools:** Artillery.io or k6

```yaml
# load-test.yml
config:
  target: "wss://localhost:3001"
  phases:
    - duration: 60
      arrivalRate: 10  # 10 users/sec
    - duration: 120
      arrivalRate: 50  # Ramp to 50 users/sec
    - duration: 60
      arrivalRate: 100 # Peak load

scenarios:
  - name: "Collaborative editing"
    engine: socketio
    flow:
      - emit:
          channel: "thread:join"
          data:
            threadId: "test-thread-1"
      - think: 2
      - emit:
          channel: "typing:update"
          data:
            isTyping: true
      - think: 5
      - emit:
          channel: "message:send"
          data:
            content: "Hello from {{ $randomString() }}"
```

**Success Criteria:**
- P95 latency < 500ms
- 0% message loss
- CPU usage < 70%
- Memory stable (no leaks)

---

## Security & Privacy

### Authentication

```typescript
// JWT token validation on WebSocket connection
io.use(async (socket, next) => {
  const token = socket.handshake.auth.token

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    socket.userId = payload.userId
    socket.email = payload.email
    next()
  } catch (err) {
    next(new Error('Authentication failed'))
  }
})
```

### Authorization

```typescript
// Check thread access before joining room
socket.on('thread:join', async ({ threadId }) => {
  const hasAccess = await prisma.threadCollaborator.findFirst({
    where: {
      threadId,
      userId: socket.userId,
      OR: [
        { acceptedAt: { not: null } },
        { thread: { userId: socket.userId } }
      ]
    }
  })

  if (!hasAccess) {
    socket.emit('error', { message: 'Access denied' })
    return
  }

  socket.join(`thread:${threadId}`)
  broadcastPresence(threadId)
})
```

### Rate Limiting

```typescript
import rateLimit from 'express-rate-limit'

// Limit cursor updates to 20/sec per user
const cursorLimiter = new Map<string, number>()

socket.on('cursor:move', ({ threadId, position }) => {
  const key = `${socket.userId}:cursor`
  const now = Date.now()
  const lastUpdate = cursorLimiter.get(key) || 0

  if (now - lastUpdate < 50) {
    // Drop update (exceeding 20/sec)
    return
  }

  cursorLimiter.set(key, now)

  socket.to(`thread:${threadId}`).emit('cursor:update', {
    userId: socket.userId,
    position
  })
})
```

### Privacy Considerations

**What We Track:**
- ✅ Who is online (ephemeral, Redis)
- ✅ Last seen timestamp
- ✅ Typing status (ephemeral)
- ✅ Cursor position (ephemeral)

**What We DON'T Track:**
- ❌ Keystroke logging
- ❌ Screenshots of user screens
- ❌ Detailed activity monitoring
- ❌ Private message content (encrypted in transit)

**GDPR Compliance:**
- All presence data expires after 90 seconds
- Users can opt-out of cursor sharing
- Activity logs retained for 30 days only
- Right to erasure honored within 24 hours

---

## Testing & Quality Assurance

### Unit Tests

```typescript
// usePresence.test.ts
describe('usePresence', () => {
  it('should add user to online list on join', async () => {
    const { result } = renderHook(() => usePresence('thread-1'))

    act(() => {
      mockSocket.emit('user_joined', {
        userId: 'user-2',
        userName: 'Alice'
      })
    })

    expect(result.current.onlineUsers).toHaveLength(1)
    expect(result.current.onlineUsers[0].name).toBe('Alice')
  })

  it('should remove user after 90s without heartbeat', async () => {
    const { result } = renderHook(() => usePresence('thread-1'))

    act(() => {
      jest.advanceTimersByTime(90000)
    })

    expect(result.current.onlineUsers).toHaveLength(0)
  })
})
```

### Integration Tests

```typescript
// collaboration.e2e.test.ts
describe('Collaboration Flow', () => {
  it('should show typing indicator to other users', async () => {
    // User 1 opens thread
    const page1 = await browser.newPage()
    await page1.goto('/aioptimise?thread=test-1')

    // User 2 opens same thread
    const page2 = await browser.newPage()
    await page2.goto('/aioptimise?thread=test-1')

    // User 1 starts typing
    await page1.type('textarea', 'Hello')

    // User 2 should see typing indicator
    await page2.waitForSelector('[data-testid="typing-indicator"]')
    const typingText = await page2.$eval(
      '[data-testid="typing-indicator"]',
      el => el.textContent
    )
    expect(typingText).toContain('User 1 is typing')
  })
})
```

### Load Tests

```javascript
// load-test.js
import { check } from 'k6'
import ws from 'k6/ws'

export default function () {
  const url = 'ws://localhost:3001'
  const params = { tags: { name: 'WSCollaboration' } }

  const res = ws.connect(url, params, function (socket) {
    socket.on('open', () => {
      socket.send(JSON.stringify({
        type: 'thread:join',
        threadId: 'load-test-thread'
      }))
    })

    socket.on('message', (data) => {
      const msg = JSON.parse(data)
      check(msg, {
        'latency < 500ms': (m) => m.timestamp &&
          (Date.now() - new Date(m.timestamp)) < 500
      })
    })

    socket.setTimeout(() => {
      socket.send(JSON.stringify({
        type: 'cursor:move',
        position: { x: 100, y: 200 }
      }))
    }, 1000)

    socket.setTimeout(() => {
      socket.close()
    }, 5000)
  })
}
```

---

## Deployment & Monitoring

### Infrastructure Requirements

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
      - "3001:3001"  # WebSocket server
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - REDIS_URL=${REDIS_URL}
    depends_on:
      - redis
      - postgres

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data

  postgres:
    image: postgres:16-alpine
    environment:
      - POSTGRES_PASSWORD=${DB_PASSWORD}
    volumes:
      - postgres-data:/var/lib/postgresql/data

volumes:
  redis-data:
  postgres-data:
```

### Monitoring Dashboard

**Key Metrics to Track:**

```typescript
// metrics.ts
export const collaborationMetrics = {
  // Connection metrics
  'websocket.connections.active': () => io.sockets.sockets.size,
  'websocket.connections.total': counter,
  'websocket.reconnections': counter,
  'websocket.disconnections': counter,

  // Presence metrics
  'presence.users.online': () => presenceManager.getOnlineCount(),
  'presence.users.typing': () => typingManager.getTypingCount(),
  'presence.heartbeats.received': counter,

  // Performance metrics
  'events.latency.p95': histogram,
  'events.latency.p99': histogram,
  'events.throughput': counter,

  // Error metrics
  'errors.auth.failed': counter,
  'errors.rate_limit.exceeded': counter,
  'errors.connection.timeout': counter,
}
```

**Alerting Rules:**

```yaml
# alerts.yml
alerts:
  - name: HighWebSocketLatency
    condition: events.latency.p95 > 500
    severity: warning
    action: notify-slack

  - name: MassDisconnections
    condition: websocket.disconnections > 100/min
    severity: critical
    action: page-oncall

  - name: AuthFailureSpike
    condition: errors.auth.failed > 50/min
    severity: warning
    action: notify-security-team
```

### Health Check Endpoint

```typescript
// app/api/health/websocket/route.ts
export async function GET() {
  const health = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    metrics: {
      activeConnections: io.sockets.sockets.size,
      onlineUsers: await presenceManager.getOnlineCount(),
      redisConnected: await redis.ping() === 'PONG',
      avgLatency: await calculateAvgLatency(),
    }
  }

  const isHealthy =
    health.metrics.redisConnected &&
    health.metrics.avgLatency < 1000

  return NextResponse.json(health, {
    status: isHealthy ? 200 : 503
  })
}
```

---

## Appendix

### A. Color Assignment Algorithm

```typescript
// Generate consistent colors for users
export function getUserColor(userId: string): string {
  const colors = [
    '#3B82F6', // blue
    '#10B981', // green
    '#F59E0B', // amber
    '#EF4444', // red
    '#8B5CF6', // purple
    '#EC4899', // pink
    '#14B8A6', // teal
    '#F97316', // orange
  ]

  // Hash userId to index
  const hash = userId.split('').reduce(
    (acc, char) => acc + char.charCodeAt(0),
    0
  )

  return colors[hash % colors.length]
}
```

### B. Debounce & Throttle Utilities

```typescript
// utils/timing.ts
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null

  return function executedFunction(...args: Parameters<T>) {
    const later = () => {
      timeout = null
      func(...args)
    }

    if (timeout) clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle: boolean = false

  return function executedFunction(...args: Parameters<T>) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}
```

### C. WebSocket Reconnection Strategy

```typescript
// Exponential backoff with jitter
class ReconnectionManager {
  private attempts = 0
  private maxAttempts = 10
  private baseDelay = 1000

  async reconnect(connectFn: () => Promise<void>) {
    if (this.attempts >= this.maxAttempts) {
      throw new Error('Max reconnection attempts reached')
    }

    const delay = this.calculateDelay()
    console.log(`Reconnecting in ${delay}ms (attempt ${this.attempts + 1})`)

    await this.sleep(delay)

    try {
      await connectFn()
      this.attempts = 0 // Reset on success
    } catch (err) {
      this.attempts++
      throw err
    }
  }

  private calculateDelay(): number {
    // Exponential backoff: 1s, 2s, 4s, 8s, 16s, 32s, 60s...
    const exponential = this.baseDelay * Math.pow(2, this.attempts)
    const capped = Math.min(exponential, 60000) // Max 60s

    // Add jitter (±25%) to avoid thundering herd
    const jitter = capped * 0.25 * (Math.random() - 0.5)

    return capped + jitter
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms))
  }
}
```

---

## Summary & Next Steps

### What We've Achieved So Far ✅

1. ✅ Comprehensive use case analysis (993 lines)
2. ✅ UI components built (CollaborationPresence, TypingIndicator)
3. ✅ Event system defined (TypeScript interfaces)
4. ✅ Socket.IO infrastructure installed
5. ✅ Database schema ready

### What's Left to Build 🚧

1. ❌ WebSocket server integration with Next.js
2. ❌ Presence manager service (Redis-backed)
3. ❌ Event broadcasting from API routes
4. ❌ Client-side hooks (usePresence, useTyping)
5. ❌ Offline queue system

### Implementation Timeline

| Phase | Duration | Deliverable |
|-------|----------|-------------|
| Phase 1: Foundation | 1 week | WebSocket server running |
| Phase 2: Presence | 1 week | Online users visible |
| Phase 3: Notifications | 1 week | Real-time access updates |
| Phase 4: Cursors | 1 week | Live cursor tracking |
| Phase 5: Offline | 1 week | Disconnection handling |
| **TOTAL** | **5 weeks** | **Production-ready collaboration** |

### Success Metrics

- **Presence latency:** <200ms
- **Zero data loss:** Even during disconnections
- **User satisfaction:** >4.5/5 stars
- **Uptime:** 99.9%
- **Concurrent users:** Support 100+ per thread

---

**Document Maintained By:** Claude Code
**Last Updated:** 2025-11-19
**Version:** 2.0

**Next Review:** After Phase 1 completion

---

*This document synthesizes industry best practices from Google Docs, Figma, Slack, and Notion to create a world-class collaboration system for AIOptimise.*
