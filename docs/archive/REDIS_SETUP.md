# Redis Setup Guide

## Overview

AI Cost Guardian uses **Upstash Redis** for distributed caching and rate limiting. Redis is optional - the application gracefully falls back to in-memory storage when Redis is not configured.

## Why Upstash Redis?

- **Serverless**: No server management required
- **REST API**: Works over HTTPS, perfect for edge/serverless deployments
- **Global**: Low latency from anywhere
- **Free Tier**: 10,000 commands/day, perfect for development

## Quick Setup

### 1. Create Upstash Account

Sign up at [https://upstash.com](https://upstash.com) (free tier available)

### 2. Create Redis Database

1. Click "Create Database" in Upstash console
2. Choose a name (e.g., `ai-cost-guardian-dev`)
3. Select region closest to you
4. Choose "Free" plan
5. Click "Create"

### 3. Get Credentials

In your database dashboard, find:
- **UPSTASH_REDIS_REST_URL**: `https://your-db-name.upstash.io`
- **UPSTASH_REDIS_REST_TOKEN**: Your authentication token (starts with `A...`)

### 4. Configure Environment

Add to `.env.local`:

```bash
UPSTASH_REDIS_REST_URL=https://your-db-name.upstash.io
UPSTASH_REDIS_REST_TOKEN=your-token-here
```

### 5. Test Connection

Run the test script:

```bash
node test-redis.js
```

Expected output:
```
🎉 SUCCESS! Redis is fully configured and working!
```

### 6. Restart Development Server

```bash
npm run dev
```

The warning "Redis not configured" should now be replaced with:
```
✅ Redis client initialized successfully
```

## What Redis Enables

### ✅ Distributed Caching
- API responses cached across server restarts
- Faster page loads for repeated queries
- Shared cache across multiple instances

### ✅ Rate Limiting
- Protect against API abuse
- Track limits across deployments
- Per-user and per-IP limits

### ✅ Session Management
- Better auth session handling
- Consistent state across servers

### ✅ Real-time Features
- WebSocket state synchronization
- Usage tracking with persistence

## Production Deployment

For Vercel/production deployments:

1. Add the same environment variables in your deployment dashboard
2. Redis will automatically be used for all instances
3. In-memory fallback ensures graceful degradation if Redis is unavailable

## Troubleshooting

### Connection Failed
- Verify credentials are correct in `.env.local`
- Check database is active in Upstash dashboard
- Ensure internet connection is working

### Warning Still Appears
- Restart your development server
- Check `.env.local` is in the project root
- Verify environment variables are loaded: `node -e "console.log(process.env.UPSTASH_REDIS_REST_URL)"`

## Free Tier Limits

- **Requests**: 10,000 commands/day
- **Storage**: 256 MB
- **Bandwidth**: Unlimited
- **Connections**: 100 concurrent

Perfect for development and small production workloads.

## Technical Details

### Implementation Files
- `lib/cache/redis-client.ts` - Main Redis client with in-memory fallback
- `lib/redis.ts` - Rate limiting implementation
- `lib/csrf.ts` - CSRF token storage

### Cache Keys Used
- `session:{userId}` - User sessions (TTL: 1 hour)
- `apikey:{key}` - API key cache (TTL: 30 minutes)
- `usage:{userId}:{period}` - Usage stats (TTL: 5 minutes)
- `ratelimit:{identifier}:{endpoint}` - Rate limits (TTL: 1 minute)

### NPM Package
- `@upstash/redis` v1.35.3
- `@upstash/ratelimit` v2.0.6

---

**Last Updated**: 2025-11-20
**Status**: ✅ Configured and Working
