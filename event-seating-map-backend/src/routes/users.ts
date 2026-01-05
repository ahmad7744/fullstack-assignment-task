import { Router, Request, Response } from 'express';
import { LRUCache } from '../cache/lruCache';
import { RequestQueue } from '../queue/requestQueue';
import { User, fetchUserFromDatabase } from '../data/mockUsers';

const router = Router();

const userCache = new LRUCache<User>(100, 60, 10);
const requestQueue = new RequestQueue<User | null>(5);

/**
 * GET /users/:id
 * Retrieve user data by ID with caching
 */
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  const startTime = Date.now();
  const id = parseInt(req.params.id, 10);

  if (isNaN(id) || id <= 0) {
    res.status(400).json({
      error: 'Bad Request',
      message: 'User ID must be a positive integer',
    });
    return;
  }

  const cacheKey = `user:${id}`;

  const cachedUser = userCache.get(cacheKey);
  if (cachedUser) {
    const responseTime = Date.now() - startTime;
    console.log(`[Users] Cache HIT for user ${id} (${responseTime}ms)`);
    
    res.setHeader('X-Cache-Status', 'HIT');
    res.json({
      data: cachedUser,
      meta: {
        cached: true,
        responseTimeMs: responseTime,
      },
    });
    return;
  }

  try {
    const user = await requestQueue.enqueue(cacheKey, async () => {
      const doubleCheck = userCache.get(cacheKey);
      if (doubleCheck) {
        return doubleCheck;
      }

      console.log(`[Users] Cache MISS for user ${id} - fetching from database`);
      return fetchUserFromDatabase(id);
    });

    const responseTime = Date.now() - startTime;

    if (!user) {
      res.status(404).json({
        error: 'Not Found',
        message: `User with ID ${id} does not exist`,
      });
      return;
    }

    if (!userCache.has(cacheKey)) {
      userCache.set(cacheKey, user);
    }

    res.setHeader('X-Cache-Status', 'MISS');
    res.json({
      data: user,
      meta: {
        cached: false,
        responseTimeMs: responseTime,
      },
    });
  } catch (error) {
    console.error(`[Users] Error fetching user ${id}:`, error);
    res.status(500).json({
      error: 'Internal Server Error',
      message: 'Failed to fetch user data',
    });
  }
});

/**
 * GET /users
 * List all available user IDs (for testing)
 */
router.get('/', (req: Request, res: Response): void => {
  res.json({
    message: 'User API',
    availableIds: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    endpoints: {
      'GET /users/:id': 'Get user by ID',
      'GET /stats': 'Get cache and queue statistics',
    },
  });
});

export { userCache, requestQueue };
export default router;
