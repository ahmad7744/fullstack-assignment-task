interface RequestMetric {
  path: string;
  method: string;
  statusCode: number;
  responseTimeMs: number;
  timestamp: Date;
  cached?: boolean;
  error?: boolean;
}

interface AggregatedMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTimeMs: number;
  p95ResponseTimeMs: number;
  p99ResponseTimeMs: number;
  requestsPerMinute: number;
  errorRate: string;
  cacheHitRate: string;
  pathMetrics: Record<string, PathMetric>;
}

interface PathMetric {
  count: number;
  avgResponseTimeMs: number;
  errorCount: number;
}

const MAX_METRICS_HISTORY = 10000;
const METRICS_WINDOW_MS = 60 * 60 * 1000;

class MetricsCollector {
  private metrics: RequestMetric[] = [];
  private startTime: Date = new Date();
  private cacheHits: number = 0;
  private cacheMisses: number = 0;

  recordRequest(metric: Omit<RequestMetric, 'timestamp'>): void {
    const fullMetric: RequestMetric = {
      ...metric,
      timestamp: new Date(),
    };

    this.metrics.push(fullMetric);

    if (this.metrics.length > MAX_METRICS_HISTORY) {
      this.metrics = this.metrics.slice(-MAX_METRICS_HISTORY);
    }

    if (metric.cached !== undefined) {
      if (metric.cached) {
        this.cacheHits++;
      } else {
        this.cacheMisses++;
      }
    }

    this.logRequest(fullMetric);
  }

  private logRequest(metric: RequestMetric): void {
    const status = metric.error ? '❌' : '✅';
    const cached = metric.cached ? '📦' : '';
    console.log(
      `[${metric.timestamp.toISOString()}] ${status} ${metric.method} ${metric.path} ` +
      `${metric.statusCode} ${metric.responseTimeMs}ms ${cached}`
    );
  }

  getAggregatedMetrics(): AggregatedMetrics {
    const now = Date.now();
    const recentMetrics = this.metrics.filter(
      m => now - m.timestamp.getTime() < METRICS_WINDOW_MS
    );

    const responseTimes = recentMetrics.map(m => m.responseTimeMs).sort((a, b) => a - b);
    const totalRequests = recentMetrics.length;
    const successfulRequests = recentMetrics.filter(m => !m.error).length;
    const failedRequests = recentMetrics.filter(m => m.error).length;

    const avgResponseTime = totalRequests > 0
      ? responseTimes.reduce((a, b) => a + b, 0) / totalRequests
      : 0;

    const p95Index = Math.floor(responseTimes.length * 0.95);
    const p99Index = Math.floor(responseTimes.length * 0.99);

    const uptimeMinutes = (now - this.startTime.getTime()) / 60000;
    const requestsPerMinute = uptimeMinutes > 0 ? totalRequests / uptimeMinutes : 0;

    const errorRate = totalRequests > 0
      ? ((failedRequests / totalRequests) * 100).toFixed(2) + '%'
      : '0%';

    const totalCacheOps = this.cacheHits + this.cacheMisses;
    const cacheHitRate = totalCacheOps > 0
      ? ((this.cacheHits / totalCacheOps) * 100).toFixed(2) + '%'
      : 'N/A';

    const pathMetrics: Record<string, PathMetric> = {};
    for (const metric of recentMetrics) {
      if (!pathMetrics[metric.path]) {
        pathMetrics[metric.path] = { count: 0, avgResponseTimeMs: 0, errorCount: 0 };
      }
      const pm = pathMetrics[metric.path];
      pm.avgResponseTimeMs = (pm.avgResponseTimeMs * pm.count + metric.responseTimeMs) / (pm.count + 1);
      pm.count++;
      if (metric.error) pm.errorCount++;
    }

    return {
      totalRequests,
      successfulRequests,
      failedRequests,
      averageResponseTimeMs: Math.round(avgResponseTime * 100) / 100,
      p95ResponseTimeMs: responseTimes[p95Index] || 0,
      p99ResponseTimeMs: responseTimes[p99Index] || 0,
      requestsPerMinute: Math.round(requestsPerMinute * 100) / 100,
      errorRate,
      cacheHitRate,
      pathMetrics,
    };
  }

  getRecentLogs(count: number = 20): RequestMetric[] {
    return this.metrics.slice(-count).reverse();
  }

  reset(): void {
    this.metrics = [];
    this.cacheHits = 0;
    this.cacheMisses = 0;
    this.startTime = new Date();
  }
}

export const metricsCollector = new MetricsCollector();
