# Production Configuration Requirements

## 🔒 Security & Performance Hardening (60% → 100%)

### 1. SSL/WSS Configuration for WebSockets

**Current Issue:** WebSocket runs on `ws://` (unencrypted) in production

#### Solution A: Nginx Reverse Proxy (Recommended)
```nginx
# /etc/nginx/sites-available/aicostguardian
server {
    listen 443 ssl http2;
    server_name aicostguardian.com;

    ssl_certificate /path/to/cert.pem;
    ssl_certificate_key /path/to/key.pem;

    # Regular HTTP traffic
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    # WebSocket traffic
    location /socket.io/ {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;

        # WebSocket specific
        proxy_read_timeout 86400;
        proxy_send_timeout 86400;
    }
}
```

#### Solution B: Direct HTTPS in Node.js
```typescript
// server-production.ts
import { createServer } from 'https';
import { readFileSync } from 'fs';

const httpsOptions = {
  key: readFileSync(process.env.SSL_KEY_PATH!),
  cert: readFileSync(process.env.SSL_CERT_PATH!)
};

const server = createServer(httpsOptions, async (req, res) => {
  // ... handle request
});
```

#### Solution C: Vercel/Railway Deployment (Easiest)
```json
// vercel.json
{
  "functions": {
    "server.ts": {
      "maxDuration": 60
    }
  },
  "rewrites": [
    {
      "source": "/socket.io/(.*)",
      "destination": "/api/socketio"
    }
  ]
}
```

---

### 2. Rate Limiting Implementation

**Current Issue:** No rate limiting on WebSocket events

#### Add to socket-server-enhanced.ts:
```typescript
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';

class RateLimiter {
  private limits = new Map<string, number>();
  private resetTime = 60000; // 1 minute

  check(userId: string, event: string, maxRequests: number = 100): boolean {
    const key = `${userId}:${event}`;
    const now = Date.now();

    const record = this.limits.get(key);
    if (!record || now - record.timestamp > this.resetTime) {
      this.limits.set(key, { count: 1, timestamp: now });
      return true;
    }

    if (record.count >= maxRequests) {
      return false; // Rate limit exceeded
    }

    record.count++;
    return true;
  }
}

const rateLimiter = new RateLimiter();

// In event handlers:
socket.on('message:send', async (data) => {
  if (!rateLimiter.check(user.id, 'message', 30)) {
    socket.emit('error', {
      message: 'Rate limit exceeded. Please slow down.',
      code: 'RATE_LIMIT'
    });
    return;
  }
  // ... handle message
});
```

---

### 3. Connection Limits Per User

**Current Issue:** Users can open unlimited connections

#### Add to socket-server-enhanced.ts:
```typescript
const MAX_CONNECTIONS_PER_USER = 5;

// In connection handler:
const userConnections = activeConnections.get(user.id);
if (userConnections && userConnections.size >= MAX_CONNECTIONS_PER_USER) {
  socket.emit('error', {
    message: 'Maximum connections reached. Please close other tabs.',
    code: 'MAX_CONNECTIONS'
  });
  socket.disconnect();
  return;
}
```

---

### 4. Environment Variables for Production

Create `.env.production`:
```bash
# Server
NODE_ENV=production
PORT=3000

# SSL
SSL_KEY_PATH=/path/to/privkey.pem
SSL_CERT_PATH=/path/to/fullchain.pem

# Redis (Required for production)
REDIS_HOST=redis.your-host.com
REDIS_PORT=6379
REDIS_PASSWORD=your-secure-password
REDIS_TLS=true

# Security
MAX_CONNECTIONS_PER_USER=5
RATE_LIMIT_MESSAGES_PER_MINUTE=30
RATE_LIMIT_TYPING_PER_MINUTE=120
SESSION_TIMEOUT_MINUTES=30

# Monitoring
SENTRY_DSN=https://your-sentry-dsn
LOG_LEVEL=info
ENABLE_METRICS=true
```

---

### 5. Security Headers

Add to middleware.ts:
```typescript
export function middleware(request: NextRequest) {
  const response = NextResponse.next();

  // Security headers
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-XSS-Protection', '1; mode=block');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');

  // CORS for WebSocket
  if (request.url.includes('/socket.io')) {
    response.headers.set('Access-Control-Allow-Origin', process.env.NEXT_PUBLIC_APP_URL!);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
  }

  return response;
}
```

---

### 6. Monitoring & Alerting

#### Add Prometheus Metrics:
```typescript
import { register, Counter, Gauge, Histogram } from 'prom-client';

const wsConnections = new Gauge({
  name: 'websocket_connections_total',
  help: 'Total WebSocket connections',
});

const wsMessages = new Counter({
  name: 'websocket_messages_total',
  help: 'Total WebSocket messages',
  labelNames: ['event'],
});

const wsLatency = new Histogram({
  name: 'websocket_latency_seconds',
  help: 'WebSocket message latency',
  buckets: [0.001, 0.01, 0.1, 0.5, 1],
});

// Track metrics
wsConnections.set(socketUserMap.size);
wsMessages.inc({ event: 'message:send' });
wsLatency.observe(responseTime);

// Expose metrics endpoint
app.get('/metrics', (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(register.metrics());
});
```

---

### 7. Graceful Shutdown

```typescript
// In server.ts
const gracefulShutdown = async () => {
  console.log('Starting graceful shutdown...');

  // Stop accepting new connections
  socketServer.getIO().close();

  // Wait for existing connections to close
  await new Promise(resolve => setTimeout(resolve, 10000));

  // Close database
  await prisma.$disconnect();

  // Close Redis
  if (redis) await redis.quit();

  process.exit(0);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);
```

---

## 📋 Production Deployment Checklist

### Pre-Deployment
- [ ] SSL certificates obtained
- [ ] Redis instance provisioned
- [ ] Environment variables set
- [ ] Rate limiting configured
- [ ] Connection limits set
- [ ] Monitoring setup (Sentry/Datadog)
- [ ] Load testing completed

### Security Audit
- [ ] Authentication enforced
- [ ] Input validation on all events
- [ ] SQL injection prevention (Prisma handles this)
- [ ] XSS protection enabled
- [ ] CORS properly configured
- [ ] Secrets in environment variables
- [ ] No sensitive data in logs

### Performance Testing
- [ ] Test with 100 concurrent users
- [ ] Verify memory usage < 512MB
- [ ] Check CPU usage < 50%
- [ ] Message latency < 100ms
- [ ] Reconnection time < 5s
- [ ] No memory leaks after 24h

### Monitoring Setup
- [ ] Error tracking (Sentry)
- [ ] Performance monitoring (Datadog/New Relic)
- [ ] Uptime monitoring (UptimeRobot)
- [ ] Log aggregation (Loggly/Papertrail)
- [ ] Alerting rules configured
- [ ] Dashboard created

---

## 🚀 Quick Production Deploy (Vercel)

1. **Install Vercel CLI:**
```bash
npm i -g vercel
```

2. **Configure for WebSockets:**
```bash
# vercel.json
{
  "buildCommand": "npm run build",
  "outputDirectory": ".next",
  "framework": "nextjs",
  "regions": ["iad1"],
  "functions": {
    "server.ts": {
      "maxDuration": 60,
      "memory": 1024
    }
  }
}
```

3. **Deploy:**
```bash
vercel --prod
```

4. **Set Environment Variables:**
```bash
vercel env add REDIS_URL
vercel env add ENCRYPTION_KEY
# ... add all production vars
```

---

## 🎯 Production Readiness Score

| Component | Current | Target | Status |
|-----------|---------|--------|--------|
| SSL/TLS | 0% | 100% | ❌ Not configured |
| Rate Limiting | 0% | 100% | ❌ Not implemented |
| Connection Limits | 0% | 100% | ❌ Not enforced |
| Error Handling | 80% | 100% | ⚠️ Good, needs Sentry |
| Monitoring | 10% | 100% | ❌ Basic logs only |
| Security Headers | 50% | 100% | ⚠️ Partial |
| Graceful Shutdown | 70% | 100% | ⚠️ Basic implementation |
| Load Testing | 0% | 100% | ❌ Not performed |

**Overall Production Readiness: 60%**

To reach 100%, implement:
1. SSL/WSS configuration (Critical)
2. Rate limiting (Critical)
3. Production Redis (Critical)
4. Monitoring/Alerting (Important)
5. Load testing (Important)