interface CacheNode<T> {
  key: string;
  value: T;
  timestamp: number;
  prev: CacheNode<T> | null;
  next: CacheNode<T> | null;
}

export interface CacheStats {
  hits: number;
  misses: number;
  size: number;
  maxSize: number;
  ttlMs: number;
}

export class LRUCache<T> {
  private cache: Map<string, CacheNode<T>>;
  private head: CacheNode<T> | null = null;
  private tail: CacheNode<T> | null = null;
  private maxSize: number;
  private ttlMs: number;
  private hits: number = 0;
  private misses: number = 0;
  private cleanupInterval: NodeJS.Timeout | null = null;

  /**
   * Create a new LRU Cache
   * @param maxSize - Maximum number of items to store
   * @param ttlSeconds - Time to live in seconds (default: 60)
   * @param cleanupIntervalSeconds - Interval for background cleanup (default: 10)
   */
  constructor(
    maxSize: number = 100,
    ttlSeconds: number = 60,
    cleanupIntervalSeconds: number = 10
  ) {
    this.cache = new Map();
    this.maxSize = maxSize;
    this.ttlMs = ttlSeconds * 1000;

    // Start background cleanup task
    this.cleanupInterval = setInterval(() => {
      this.cleanupStaleEntries();
    }, cleanupIntervalSeconds * 1000);
  }

  /**
   * Get a value from the cache
   * @param key - Cache key
   * @returns Value if found and not expired, undefined otherwise
   */
  get(key: string): T | undefined {
    const node = this.cache.get(key);

    if (!node) {
      this.misses++;
      return undefined;
    }

    // Check if entry has expired
    if (this.isExpired(node)) {
      this.remove(key);
      this.misses++;
      return undefined;
    }

    // Move to front (most recently used)
    this.moveToFront(node);
    this.hits++;
    return node.value;
  }

  /**
   * Set a value in the cache
   * @param key - Cache key
   * @param value - Value to store
   */
  set(key: string, value: T): void {
    // Check if key already exists
    const existingNode = this.cache.get(key);
    
    if (existingNode) {
      // Update existing entry
      existingNode.value = value;
      existingNode.timestamp = Date.now();
      this.moveToFront(existingNode);
      return;
    }

    // Create new node
    const newNode: CacheNode<T> = {
      key,
      value,
      timestamp: Date.now(),
      prev: null,
      next: null,
    };

    // Add to cache and front of list
    this.cache.set(key, newNode);
    this.addToFront(newNode);

    // Evict LRU item if over capacity
    if (this.cache.size > this.maxSize) {
      this.evictLRU();
    }
  }

  /**
   * Check if a key exists in the cache (without affecting LRU order)
   */
  has(key: string): boolean {
    const node = this.cache.get(key);
    if (!node) return false;
    if (this.isExpired(node)) {
      this.remove(key);
      return false;
    }
    return true;
  }

  /**
   * Remove an item from the cache
   */
  remove(key: string): boolean {
    const node = this.cache.get(key);
    if (!node) return false;

    this.removeNode(node);
    this.cache.delete(key);
    return true;
  }

  /**
   * Clear all items from the cache
   */
  clear(): void {
    this.cache.clear();
    this.head = null;
    this.tail = null;
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    return {
      hits: this.hits,
      misses: this.misses,
      size: this.cache.size,
      maxSize: this.maxSize,
      ttlMs: this.ttlMs,
    };
  }

  /**
   * Stop the background cleanup task
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
    }
  }

  /**
   * Clean up expired entries (called by background task)
   */
  private cleanupStaleEntries(): void {
    const now = Date.now();
    const keysToRemove: string[] = [];

    for (const [key, node] of this.cache) {
      if (now - node.timestamp > this.ttlMs) {
        keysToRemove.push(key);
      }
    }

    for (const key of keysToRemove) {
      this.remove(key);
    }

    if (keysToRemove.length > 0) {
      console.log(`[LRU Cache] Cleaned up ${keysToRemove.length} stale entries`);
    }
  }

  /**
   * Check if a node has expired
   */
  private isExpired(node: CacheNode<T>): boolean {
    return Date.now() - node.timestamp > this.ttlMs;
  }

  /**
   * Move a node to the front of the list
   */
  private moveToFront(node: CacheNode<T>): void {
    if (node === this.head) return;

    this.removeNode(node);
    this.addToFront(node);
  }

  /**
   * Add a node to the front of the list
   */
  private addToFront(node: CacheNode<T>): void {
    node.prev = null;
    node.next = this.head;

    if (this.head) {
      this.head.prev = node;
    }

    this.head = node;

    if (!this.tail) {
      this.tail = node;
    }
  }

  /**
   * Remove a node from the list
   */
  private removeNode(node: CacheNode<T>): void {
    if (node.prev) {
      node.prev.next = node.next;
    } else {
      this.head = node.next;
    }

    if (node.next) {
      node.next.prev = node.prev;
    } else {
      this.tail = node.prev;
    }
  }

  /**
   * Evict the least recently used item
   */
  private evictLRU(): void {
    if (!this.tail) return;

    const key = this.tail.key;
    this.removeNode(this.tail);
    this.cache.delete(key);
    console.log(`[LRU Cache] Evicted: ${key}`);
  }
}
