type QueueTask<T> = () => Promise<T>;

interface PendingRequest<T> {
  resolve: (value: T) => void;
  reject: (error: Error) => void;
}

interface QueueEntry<T> {
  task: QueueTask<T>;
  pending: PendingRequest<T>[];
  status: 'waiting' | 'processing' | 'done';
  result?: T;
  error?: Error;
}

export class RequestQueue<T> {
  private queue: Map<string, QueueEntry<T>> = new Map();
  private activeCount: number = 0;
  private maxConcurrent: number;

  /**
   * Create a new request queue
   * @param maxConcurrent - Maximum number of concurrent tasks (default: 5)
   */
  constructor(maxConcurrent: number = 5) {
    this.maxConcurrent = maxConcurrent;
  }

  /**
   * Enqueue a task or join an existing in-flight request
   * 
   * @param key - Unique identifier for the request (e.g., user ID)
   * @param task - Async function to execute
   * @returns Promise resolving to the task result
   */
  enqueue(key: string, task: QueueTask<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      const existing = this.queue.get(key);

      if (existing) {
        if (existing.status === 'done') {
          if (existing.error) {
            reject(existing.error);
          } else {
            resolve(existing.result as T);
          }
          return;
        }

        // Still processing - add to pending list
        existing.pending.push({ resolve, reject });
        console.log(`[Queue] Joined pending request for key: ${key}`);
        return;
      }

      // Create new queue entry
      const entry: QueueEntry<T> = {
        task,
        pending: [{ resolve, reject }],
        status: 'waiting',
      };

      this.queue.set(key, entry);
      console.log(`[Queue] Added new request for key: ${key}`);

      // Try to process
      this.processNext();
    });
  }

  /**
   * Process the next item in the queue if capacity allows
   */
  private processNext(): void {
    if (this.activeCount >= this.maxConcurrent) {
      return;
    }

    // Find next waiting entry
    for (const [key, entry] of this.queue) {
      if (entry.status === 'waiting') {
        this.processEntry(key, entry);
        break;
      }
    }
  }

  /**
   * Process a queue entry
   */
  private async processEntry(key: string, entry: QueueEntry<T>): Promise<void> {
    entry.status = 'processing';
    this.activeCount++;

    console.log(`[Queue] Processing key: ${key} (active: ${this.activeCount})`);

    try {
      const result = await entry.task();
      entry.result = result;
      entry.status = 'done';

      for (const pending of entry.pending) {
        pending.resolve(result);
      }
    } catch (error) {
      entry.error = error instanceof Error ? error : new Error(String(error));
      entry.status = 'done';

      for (const pending of entry.pending) {
        pending.reject(entry.error);
      }
    } finally {
      this.activeCount--;

      setTimeout(() => {
        this.queue.delete(key);
      }, 100);

      this.processNext();
    }
  }

  /**
   * Get queue statistics
   */
  getStats(): { queueSize: number; activeCount: number; maxConcurrent: number } {
    return {
      queueSize: this.queue.size,
      activeCount: this.activeCount,
      maxConcurrent: this.maxConcurrent,
    };
  }

  /**
   * Clear all pending requests
   */
  clear(): void {
    for (const [, entry] of this.queue) {
      if (entry.status === 'waiting') {
        for (const pending of entry.pending) {
          pending.reject(new Error('Queue cleared'));
        }
      }
    }
    this.queue.clear();
  }
}
