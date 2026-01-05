# Event Seating Map Backend API

Express.js API with advanced caching, rate limiting, and asynchronous processing.

## Features

### LRU Cache

- **Strategy**: Least Recently Used eviction
- **TTL**: 60 seconds before entries expire
- **Statistics**: Tracks hits, misses, and current size
- **Background cleanup**: Automatically removes stale entries every 10 seconds

### Rate Limiting

- **Limit**: 10 requests per minute
- **Burst**: 5 requests allowed in a 10-second window
- **Response**: 429 status with `Retry-After` header when exceeded

### Request Coalescing

- Concurrent requests for the same user ID share a single database call
- Prevents duplicate work and improves performance under high load

## Running the Server

```bash
# Install dependencies
npm install

# Development mode (with auto-reload)
npm run dev

# Production build
npm run build
npm start
```

The server runs on `http://localhost:3001` by default.

## API Endpoints

### GET /users/:id

Fetch user by ID with caching.

**Response (cached):**

```json
{
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com"
  },
  "meta": {
    "cached": true,
    "responseTimeMs": 2
  }
}
```

**Response (not cached - 200ms delay):**

```json
{
  "data": { ... },
  "meta": {
    "cached": false,
    "responseTimeMs": 203
  }
}
```

**Response (not found):**

```json
{
  "error": "Not Found",
  "message": "User with ID 99 does not exist"
}
```

### GET /stats

Returns cache and queue statistics.

```json
{
  "cache": {
    "hits": 15,
    "misses": 5,
    "hitRate": "75.00%",
    "size": 5,
    "maxSize": 100,
    "ttlSeconds": 60
  },
  "queue": {
    "queueSize": 0,
    "activeCount": 0,
    "maxConcurrent": 5
  }
}
```

### GET /metrics

Returns detailed performance metrics.

```json
{
  "totalRequests": 100,
  "successfulRequests": 98,
  "failedRequests": 2,
  "averageResponseTimeMs": 45.2,
  "p95ResponseTimeMs": 210,
  "p99ResponseTimeMs": 250,
  "requestsPerMinute": 15.5,
  "errorRate": "2.00%",
  "cacheHitRate": "85.50%",
  "pathMetrics": {
    "/users/1": {
      "count": 50,
      "avgResponseTimeMs": 4.5,
      "errorCount": 0
    }
  }
}
```

### GET /health

Health check endpoint.

### GET /

API documentation and available endpoints.

## Rate Limit Headers

All responses include:

- `X-RateLimit-Limit`: Maximum requests allowed (10)
- `X-RateLimit-Remaining`: Remaining requests in current window

When rate limited (429):

- `Retry-After`: Seconds to wait before retrying

## Testing

### Test caching effect

```bash
# First request (200ms delay - cache miss)
curl http://localhost:3001/users/1

# Second request (instant - cache hit)
curl http://localhost:3001/users/1
```

### Test rate limiting

```bash
# Make 15 rapid requests to trigger rate limit
for i in {1..15}; do curl -s http://localhost:3001/users/1 | head -1; done
```

### Test concurrent requests

```bash
# Make 5 concurrent requests for same user
curl http://localhost:3001/users/1 & \
curl http://localhost:3001/users/1 & \
curl http://localhost:3001/users/1 & \
curl http://localhost:3001/users/1 & \
curl http://localhost:3001/users/1
```

## Architecture

```
src/
├── index.ts              # Express app entry point
├── cache/
│   └── lruCache.ts       # LRU cache implementation
├── data/
│   └── mockUsers.ts      # Mock user database
├── middleware/
│   ├── rateLimiter.ts    # Rate limiting middleware
│   └── errorHandler.ts   # Error handling middleware
├── queue/
│   └── requestQueue.ts   # Async request queue
└── routes/
    └── users.ts          # User endpoints
```

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js 4
- **Language**: TypeScript (strict mode)
- **Development**: ts-node-dev for hot reloading
