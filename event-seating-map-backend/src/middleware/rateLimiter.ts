import { Request, Response, NextFunction } from 'express';

interface RateLimitEntry {
  tokens: number;
  lastRefill: number;
  requests: number[];
}

interface RateLimiterConfig {
  maxRequestsPerMinute: number;
  burstCapacity: number;
  burstWindowMs: number;
  windowMs: number;
}

const defaultConfig: RateLimiterConfig = {
  maxRequestsPerMinute: 10,
  burstCapacity: 5,
  burstWindowMs: 10000,
  windowMs: 60000,
};

class RateLimiter {
  private clients: Map<string, RateLimitEntry> = new Map();
  private config: RateLimiterConfig;
  private cleanupInterval: NodeJS.Timeout;

  constructor(config: Partial<RateLimiterConfig> = {}) {
    this.config = { ...defaultConfig, ...config };

    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 60000);
  }

  /**
   * Check if a client is allowed to make a request
   * @param clientId - Unique client identifier (usually IP address)
   * @returns Object with allowed status and reset time
   */
  checkLimit(clientId: string): { allowed: boolean; retryAfterMs: number; remaining: number } {
    const now = Date.now();
    let entry = this.clients.get(clientId);

    if (!entry) {
      entry = {
        tokens: this.config.burstCapacity,
        lastRefill: now,
        requests: [],
      };
      this.clients.set(clientId, entry);
    }

    entry.requests = entry.requests.filter(
      (timestamp) => now - timestamp < this.config.windowMs
    );
    const timeSinceRefill = now - entry.lastRefill;
    const tokensToAdd = Math.floor(
      (timeSinceRefill / this.config.burstWindowMs) * this.config.burstCapacity
    );
    
    if (tokensToAdd > 0) {
      entry.tokens = Math.min(entry.tokens + tokensToAdd, this.config.burstCapacity);
      entry.lastRefill = now;
    }

    const withinMinuteLimit = entry.requests.length < this.config.maxRequestsPerMinute;
    const hasBurstTokens = entry.tokens > 0;

    if (withinMinuteLimit && hasBurstTokens) {
      entry.tokens--;
      entry.requests.push(now);
      
      return {
        allowed: true,
        retryAfterMs: 0,
        remaining: Math.min(
          entry.tokens,
          this.config.maxRequestsPerMinute - entry.requests.length
        ),
      };
    }

    let retryAfterMs = 0;
    
    if (!hasBurstTokens) {
      retryAfterMs = this.config.burstWindowMs - timeSinceRefill;
    }
    
    if (!withinMinuteLimit && entry.requests.length > 0) {
      const oldestRequest = entry.requests[0];
      const windowResetMs = this.config.windowMs - (now - oldestRequest);
      retryAfterMs = Math.max(retryAfterMs, windowResetMs);
    }

    return {
      allowed: false,
      retryAfterMs,
      remaining: 0,
    };
  }

  /**
   * Clean up old entries to prevent memory leaks
   */
  private cleanup(): void {
    const now = Date.now();
    const keysToDelete: string[] = [];

    for (const [clientId, entry] of this.clients) {
      if (entry.requests.length === 0 && now - entry.lastRefill > this.config.windowMs) {
        keysToDelete.push(clientId);
      }
    }

    for (const key of keysToDelete) {
      this.clients.delete(key);
    }
  }

  /**
   * Stop the cleanup interval
   */
  destroy(): void {
    clearInterval(this.cleanupInterval);
  }
}

// Singleton instance
const rateLimiter = new RateLimiter();

/**
 * Express middleware for rate limiting
 */
export function rateLimiterMiddleware(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const clientId = req.ip || req.socket.remoteAddress || 'unknown';
  
  const result = rateLimiter.checkLimit(clientId);
  res.setHeader('X-RateLimit-Limit', '10');
  res.setHeader('X-RateLimit-Remaining', result.remaining.toString());

  if (!result.allowed) {
    res.setHeader('Retry-After', Math.ceil(result.retryAfterMs / 1000).toString());
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Rate limit exceeded. Please wait before making more requests.',
      retryAfterSeconds: Math.ceil(result.retryAfterMs / 1000),
    });
    return;
  }

  next();
}

export { RateLimiter };
