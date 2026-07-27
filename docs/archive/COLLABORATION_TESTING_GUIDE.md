# AI Cost Guardian - Collaboration Features Testing & Troubleshooting Guide

**Created:** 2025-11-20
**Status:** Testing & Troubleshooting Documentation

---

## 🎯 Quick Start Testing

### Step 1: Verify Server Configuration

1. **Check if custom server is running:**
```bash
# The dev script should use the custom server with Socket.IO
npm run dev
# You should see:
# ✅ Socket.io server initialized
# > Ready on http://localhost:3000
# > WebSocket server ready on ws://localhost:3000
```

2. **Check for Redis connection errors:**
```bash
# If you don't have Redis running, install and start it:
brew install redis  # macOS
brew services start redis

# Or run without Redis (will use in-memory fallback):
REDIS_HOST='' npm run dev
```

### Step 2: Test Basic WebSocket Connection

1. Open the AIOptimise feature: `http://localhost:3000/aioptimise`
2. Open browser DevTools Console
3. Look for these messages:
   - `[Presence] WebSocket connected`
   - `Secure WebSocket connected`

**If not connected:**
- Check if port 3000 is already in use
- Verify session cookies are present
- Check for CORS errors in console

---

## 🧪 Collaboration Features Testing

### Test 1: Real-Time Presence

**Setup:**
- Open AIOptimise in two different browsers (Chrome & Safari)
- Login with different demo accounts

**Expected Behavior:**
1. Both users should see each other's avatars in the thread header
2. Status indicators should show "active" (green dot)
3. When one user closes the tab, their avatar should disappear

**Debugging:**
```javascript
// In browser console, check if presence is working:
console.log('Online users:', window.__onlineUsers)
```

### Test 2: Typing Indicators

**Setup:**
- Two users in the same thread

**Test Steps:**
1. User A starts typing in the message input
2. User B should see "User A is typing..." below the thread messages
3. When User A stops typing for 3 seconds, indicator disappears

**Debugging:**
```javascript
// Check typing state in console:
console.log('Typing users:', window.__typingUsers)
```

### Test 3: Thread Collaboration

**Test Steps:**
1. Open Thread Management Dialog (gear icon)
2. Go to "Invite Collaborators" tab
3. Add a user email with "EDITOR" role
4. Click "Invite"

**Expected Results:**
- Invitation should appear in "Pending Invitations" section
- Invited user should receive notification
- After acceptance, user appears in "Active Collaborators"

---

## 🔧 Common Issues & Solutions

### Issue 1: WebSocket Not Connecting

**Symptoms:**
- No presence avatars
- No typing indicators
- Console error: "WebSocket connection failed"

**Solutions:**

1. **Check server startup:**
```bash
# Make sure you're using the custom server
npm run dev  # NOT "next dev"
```

2. **Verify environment variables:**
```bash
# .env.local should have:
NEXT_PUBLIC_WS_URL=http://localhost:3000
NEXTAUTH_URL=http://localhost:3000
```

3. **Check authentication:**
- Ensure you're logged in
- Session cookies must be present

### Issue 2: Redis Connection Errors

**Symptoms:**
- Console warning: "Redis connection failed"
- Real-time events work locally but not across servers

**Solutions:**

1. **Start Redis locally:**
```bash
redis-server
```

2. **Or run without Redis (development only):**
```javascript
// In server/socket-server.ts, modify Redis initialization:
const redis = process.env.REDIS_HOST ? new Redis({...}) : null;
```

### Issue 3: Presence Not Updating

**Symptoms:**
- Users appear offline when they're online
- "Last seen" timestamps not updating

**Solutions:**

1. **Check database migrations:**
```bash
# Ensure ThreadPresence table exists
npx prisma db push
```

2. **Verify thread access:**
- User must be thread owner or collaborator
- Check ThreadCollaborator records in database

### Issue 4: Typing Indicators Not Showing

**Symptoms:**
- No typing indicators despite typing
- Console shows typing events but UI doesn't update

**Solutions:**

1. **Check debounce settings:**
```typescript
// In client-enhanced.tsx, verify:
const { typingUsers, startTyping, stopTyping } = useThreadTyping({
  threadId: currentThread?.id || '',
  debounceMs: 300  // Should be 300ms
})
```

2. **Verify event handlers:**
```typescript
// Input should call startTyping on change:
onChange={(e) => {
  setInput(e.target.value)
  startTyping()  // This must be called
}}
```

---

## 📊 Performance Monitoring

### WebSocket Metrics

Monitor these metrics in production:

1. **Connection Stats:**
```javascript
// Add to socket-server.ts
console.log('Active connections:', activeConnections.size)
console.log('Threads with presence:', threadPresence.size)
```

2. **Event Frequency:**
- Cursor moves: Should be throttled to max 60/sec
- Typing indicators: Debounced to 300ms
- Presence heartbeat: Every 30 seconds

3. **Memory Usage:**
```bash
# Monitor Node.js memory
node --inspect server.ts
# Open chrome://inspect to profile
```

---

## 🚀 Advanced Testing

### Load Testing

```javascript
// Test with multiple concurrent users
for (let i = 0; i < 10; i++) {
  const socket = io('http://localhost:3000', {
    auth: { token: `test-user-${i}` }
  })
  socket.emit('thread:join', 'test-thread')
}
```

### Network Conditions

1. **Test with slow network:**
   - Chrome DevTools > Network > Slow 3G
   - Verify reconnection works
   - Check offline queue functionality

2. **Test disconnections:**
   - Disable network briefly
   - Should auto-reconnect when network returns
   - Queued operations should sync

---

## 📝 Testing Checklist

### Pre-Deployment Checklist

- [ ] WebSocket connects successfully
- [ ] Presence tracking works across browsers
- [ ] Typing indicators show and hide correctly
- [ ] Collaborator invitations can be sent
- [ ] Collaborator role changes are reflected
- [ ] Thread access permissions are enforced
- [ ] Disconnection/reconnection handled gracefully
- [ ] No memory leaks after extended use
- [ ] Redis pub/sub works (if using Redis)
- [ ] Error messages are user-friendly

### Production Readiness

- [ ] SSL/WSS configured for production
- [ ] Redis configured for production
- [ ] Rate limiting implemented
- [ ] Connection limits per user
- [ ] Monitoring and alerting setup
- [ ] Graceful shutdown handling
- [ ] Database indexes optimized

---

## 🐛 Debug Commands

### Browser Console Helpers

```javascript
// Check WebSocket status
console.log('Socket connected:', window.socket?.connected)

// Force reconnect
window.socket?.disconnect()
window.socket?.connect()

// Check current thread presence
window.socket?.emit('thread:join', 'thread-id-here')

// Simulate typing
window.socket?.emit('typing:start', { threadId: 'thread-id' })

// Get connection info
console.log('Socket ID:', window.socket?.id)
console.log('Transport:', window.socket?.io?.engine?.transport?.name)
```

### Server Debug Mode

```bash
# Run with debug logging
DEBUG=socket.io:* npm run dev

# Run with Node.js inspector
node --inspect server.ts
```

---

## 📞 Support

If you encounter issues not covered in this guide:

1. Check the browser console for errors
2. Review server logs for WebSocket errors
3. Verify database schema is up to date
4. Check the implementation files:
   - `/server/socket-server.ts` - Server implementation
   - `/app/aioptimise/hooks/useThreadPresence.ts` - Presence hook
   - `/app/aioptimise/hooks/useThreadTyping.ts` - Typing hook
   - `/app/aioptimise/components/collaboration-presence.tsx` - UI component

---

**Last Updated:** 2025-11-20
**Version:** 1.0