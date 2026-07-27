# Fixing WebSocket and Redis Issues on Vercel Production

## Required Environment Variables in Vercel Dashboard

Add these in Vercel Dashboard → Settings → Environment Variables:

### 1. Upstash Redis (for real-time features)
```
UPSTASH_REDIS_REST_URL=your_upstash_url
UPSTASH_REDIS_REST_TOKEN=your_upstash_token
```

Get these from: https://console.upstash.com/

### 2. Public URLs
```
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app
NEXT_PUBLIC_VERCEL_ENV=production
```

## Option 1: Disable WebSocket Features in Production (Quick Fix)

Update the connection status component to handle Vercel deployment:

```typescript
// app/aioptimise/hooks/useThreadPresence.ts
// Add at the top of the hook:

const isVercelProduction = process.env.NEXT_PUBLIC_VERCEL_ENV === 'production';

if (isVercelProduction) {
  // Return mock data for Vercel
  return {
    isConnected: true, // Fake connected status
    redisEnabled: false,
    onlineUsers: [],
    typingUsers: [],
    updatePresence: () => {},
    setTyping: () => {},
  };
}
```

## Option 2: Use External WebSocket Service (Recommended)

### A. Pusher Channels (Easiest)
1. Sign up at https://pusher.com (free tier available)
2. Add to Vercel environment:
```
NEXT_PUBLIC_PUSHER_KEY=your_key
NEXT_PUBLIC_PUSHER_CLUSTER=your_cluster
PUSHER_APP_ID=your_app_id
PUSHER_SECRET=your_secret
```

3. Install Pusher:
```bash
npm install pusher pusher-js
```

### B. Railway.app for WebSocket Server
1. Deploy your `server.ts` to Railway.app
2. Update environment variable:
```
NEXT_PUBLIC_WS_URL=https://your-app.railway.app
```

### C. Ably Realtime (Alternative)
Similar to Pusher, provides managed WebSocket infrastructure.

## Option 3: Hide Connection Status in Production

Quick workaround - hide the status indicator on Vercel:

```typescript
// In your component where ConnectionStatus is used:

const showConnectionStatus = process.env.NODE_ENV === 'development' ||
                            process.env.NEXT_PUBLIC_VERCEL_ENV !== 'production';

{showConnectionStatus && (
  <ConnectionStatus
    isConnected={presenceConnected}
    redisEnabled={redisEnabled}
    onlineUsersCount={onlineUsers.length}
    showDetails
  />
)}
```

## Immediate Action Items:

1. **Add Upstash Redis credentials to Vercel**:
   - Go to https://console.upstash.com/
   - Create a Redis database (free tier)
   - Copy REST URL and TOKEN
   - Add to Vercel environment variables

2. **Redeploy on Vercel**:
   ```bash
   vercel --prod
   ```

3. **For full WebSocket support**, choose one:
   - Use Pusher (easiest, 5 min setup)
   - Deploy to Railway.app (keeps your existing code)
   - Use Ably (similar to Pusher)

## Testing the Fix:

After adding environment variables and redeploying:
1. The Redis status should show "Connected" instead of "In-Memory Mode"
2. For WebSocket, you'll need one of the external services above

## Why This Happens:

Vercel runs your Next.js app as serverless functions which:
- Start fresh on each request
- Don't maintain persistent connections
- Can't run WebSocket servers
- Perfect for static/SSR but not real-time features

Your `server.ts` file never runs on Vercel - only API routes do.

## Long-term Recommendation:

For production real-time features, use:
1. **Pusher/Ably** for WebSocket (managed, scales automatically)
2. **Upstash Redis** for pub/sub (you already have this setup)
3. **Vercel** for the Next.js app
4. **Optional**: Railway/Render for custom WebSocket server if needed