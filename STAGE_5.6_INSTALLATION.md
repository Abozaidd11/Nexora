# Stage 5.6 Dependencies Installation

## New Production Dependencies

This stage adds the following critical dependencies for production hardening:

### 1. Redis & Caching
```bash
npm install ioredis
```
- **ioredis**: Redis client for distributed caching, rate limiting, and session management

### 2. Async Queue System
```bash
npm install bullmq
```
- **bullmq**: Redis-based queue system for async job processing

### 3. Real-time WebSocket
```bash
npm install socket.io
```
- **socket.io**: WebSocket library for real-time admin dashboard updates

### 4. Performance Optimization
```bash
npm install compression
```
- **compression**: Middleware for gzip/brotli compression

### Install All at Once
```bash
npm install ioredis bullmq socket.io compression
```

---

## Environment Variables

Add these to your `.env` file:

```env
# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0

# Cache TTL (seconds)
CACHE_DEFAULT_TTL=300
CACHE_PRODUCT_TTL=600
CACHE_CATEGORY_TTL=1800
CACHE_ANALYTICS_TTL=300

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_AUTH_MAX=10
RATE_LIMIT_ADMIN_MAX=200

# WebSocket
CLIENT_URL=http://localhost:3000
```

---

## Prerequisites

### Install Redis

**macOS (Homebrew):**
```bash
brew install redis
brew services start redis
```

**Ubuntu/Debian:**
```bash
sudo apt update
sudo apt install redis-server
sudo systemctl start redis-server
sudo systemctl enable redis-server
```

**Docker:**
```bash
docker run -d --name redis -p 6379:6379 redis:latest
```

**Verify Redis is running:**
```bash
redis-cli ping
# Should return: PONG
```

---

## Post-Installation

After installing dependencies and setting up Redis:

1. **Start the server:**
```bash
npm run dev
```

2. **Test infrastructure:**
```bash
# Health check
curl http://localhost:5000/api/health

# Redis health
curl http://localhost:5000/api/health/redis

# Database health
curl http://localhost:5000/api/health/db

# Queue health
curl http://localhost:5000/api/health/queue
```

3. **Test WebSocket connection:**
```javascript
// Client-side example
const socket = io('ws://localhost:5000', {
  auth: {
    token: 'your-jwt-token'
  }
});

socket.on('connect', () => {
  console.log('Connected to WebSocket');
});

socket.on('order:new', (data) => {
  console.log('New order:', data);
});
```

4. **Monitor queue jobs:**
- Install BullMQ Board (optional):
```bash
npm install -g @bull-board/cli
bull-board
```

---

## Verification Checklist

- [ ] Redis installed and running
- [ ] All npm dependencies installed
- [ ] .env file updated with Redis config
- [ ] Server starts without errors
- [ ] `/api/health` returns 200
- [ ] `/api/health/redis` shows "healthy"
- [ ] WebSocket connects successfully
- [ ] Cache working (test product endpoints)
- [ ] Events processing (create order, check queue)

---

## Troubleshooting

**Redis connection error:**
- Check Redis is running: `redis-cli ping`
- Verify REDIS_HOST and REDIS_PORT in .env
- Check firewall settings

**WebSocket not connecting:**
- Verify CLIENT_URL in .env
- Check CORS settings in src/app.js
- Ensure JWT token is valid

**Queue jobs not processing:**
- Check Redis connection
- Verify QueueService initialized (check server logs)
- Test: `await EventBus.emit('order.created', {...})`

**Performance issues:**
- Monitor Redis memory: `redis-cli INFO memory`
- Check cache hit rate: GET /api/health/metrics
- Review queue backlog: GET /api/health/queue

---

## Architecture Overview

```
┌─────────────────────────────────────────────┐
│           Client (Browser/Mobile)            │
└────────┬──────────────────────┬──────────────┘
         │ HTTP/REST            │ WebSocket
         │                      │
┌────────▼──────────────────────▼──────────────┐
│         Express App (Production Hardened)     │
│  ├─ Compression (gzip/brotli)                │
│  ├─ Security Headers (Helmet)                │
│  ├─ Distributed Rate Limiting (Redis)        │
│  ├─ Request Sanitization                     │
│  ├─ Query Complexity Limiting                │
│  └─ Circuit Breakers                         │
└───────┬──────────────┬──────────────┬─────────┘
        │              │              │
   ┌────▼───────┐ ┌───▼────────┐ ┌───▼────────┐
   │ MongoDB    │ │   Redis    │ │ WebSocket  │
   │            │ │            │ │  Gateway   │
   │ • Orders   │ │ • Cache    │ │            │
   │ • Products │ │ • Queues   │ │ • Admin    │
   │ • Users    │ │ • Sessions │ │   Updates  │
   │ • Cart     │ │ • Locks    │ │ • Events   │
   └────────────┘ └─────┬──────┘ └────────────┘
                        │
                  ┌─────▼──────┐
                  │  BullMQ    │
                  │  Workers   │
                  │            │
                  │ • Emails   │
                  │ • Events   │
                  │ • Analytics│
                  └────────────┘
```

---

## What Changed in Stage 5.6

### Infrastructure Added
✅ Redis caching layer (distributed)
✅ BullMQ async queue system
✅ Event-driven architecture
✅ WebSocket real-time updates
✅ Circuit breaker pattern
✅ Distributed rate limiting
✅ Health monitoring endpoints
✅ Performance middleware (compression, response time tracking)
✅ Security hardening (strict CSP, request sanitization)

### Services Enhanced
✅ ProductService → Cache-enabled, emits stock alerts
✅ OrderService → Emits order.created/cancelled events
✅ AnalyticsService → Redis cache instead of in-memory
✅ Rate limiting → Redis-based (shared across servers)

### New Endpoints
✅ GET /api/health → Overall system health
✅ GET /api/health/redis → Redis status
✅ GET /api/health/db → Database status
✅ GET /api/health/queue → Queue system status
✅ GET /api/health/metrics → Detailed metrics (admin)

### Production Readiness
- Horizontal scaling ready (stateless)
- Graceful shutdown handling
- Fault tolerance (circuit breakers, fallbacks)
- Real-time monitoring (health checks, metrics)
- Async processing (emails, events don't block API)
- Optimized performance (compression, caching)
- Enhanced security (CSP, sanitization, rate limiting)
