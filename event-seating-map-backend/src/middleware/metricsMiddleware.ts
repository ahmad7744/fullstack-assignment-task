import { Request, Response, NextFunction } from 'express';
import { metricsCollector } from '../monitoring/metricsCollector';

export function metricsMiddleware(req: Request, res: Response, next: NextFunction): void {
  const startTime = Date.now();

  res.on('finish', () => {
    const responseTimeMs = Date.now() - startTime;
    const cached = res.getHeader('X-Cache-Status') === 'HIT';

    metricsCollector.recordRequest({
      path: req.path,
      method: req.method,
      statusCode: res.statusCode,
      responseTimeMs,
      cached: req.path.startsWith('/users/') ? cached : undefined,
      error: res.statusCode >= 400,
    });
  });

  next();
}
