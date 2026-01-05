import express, { Request, Response } from 'express';
import cors from 'cors';
import userRoutes, { userCache, requestQueue } from './routes/users';
import { rateLimiterMiddleware } from './middleware/rateLimiter';
import { metricsMiddleware } from './middleware/metricsMiddleware';
import { metricsCollector } from './monitoring/metricsCollector';
import { errorHandler } from './middleware/errorHandler';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Trust proxy for accurate IP addresses (needed for rate limiting)
app.set('trust proxy', 1);

// Rate limiting middleware (applied to all routes)
app.use(rateLimiterMiddleware);

// Metrics middleware (tracks all requests)
app.use(metricsMiddleware);

// Routes
app.use('/users', userRoutes);

/**
 * GET /stats
 * Returns cache and queue statistics
 */
app.get('/stats', (req: Request, res: Response): void => {
  const cacheStats = userCache.getStats();
  const queueStats = requestQueue.getStats();

  res.json({
    cache: {
      hits: cacheStats.hits,
      misses: cacheStats.misses,
      hitRate: cacheStats.hits + cacheStats.misses > 0
        ? ((cacheStats.hits / (cacheStats.hits + cacheStats.misses)) * 100).toFixed(2) + '%'
        : 'N/A',
      size: cacheStats.size,
      maxSize: cacheStats.maxSize,
      ttlSeconds: cacheStats.ttlMs / 1000,
    },
    queue: queueStats,
    server: {
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
    },
  });
});

/**
 * GET /metrics
 * Returns detailed performance metrics
 */
app.get('/metrics', (req: Request, res: Response): void => {
  res.json(metricsCollector.getAggregatedMetrics());
});

/**
 * GET /health
 * Health check endpoint
 */
app.get('/health', (req: Request, res: Response): void => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

/**
 * GET /
 * API documentation
 */
app.get('/', (req: Request, res: Response): void => {
  res.json({
    name: 'Event Seating Map Backend API',
    version: '1.0.0',
    description: 'Express.js API with LRU caching, rate limiting, and async processing',
    endpoints: {
      'GET /': 'API documentation',
      'GET /health': 'Health check',
      'GET /stats': 'Cache and queue statistics',
      'GET /users': 'List available user IDs',
      'GET /users/:id': 'Get user by ID',
    },
    rateLimit: {
      limit: '10 requests per minute',
      burst: '5 requests per 10 seconds',
    },
    cache: {
      strategy: 'LRU (Least Recently Used)',
      ttl: '60 seconds',
    },
  });
});

// Error handler
app.use(errorHandler);

// Start server
app.listen(PORT, () => {
  console.log(`
Event Seating Map Backend API
Running on http://localhost:${PORT}
  `);
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received. Shutting down gracefully...');
  userCache.destroy();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('SIGINT received. Shutting down gracefully...');
  userCache.destroy();
  process.exit(0);
});
