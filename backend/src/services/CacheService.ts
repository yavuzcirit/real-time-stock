import NodeCache from 'node-cache';

interface CacheEntry<T> {
  data: T;
  expiry: number;
}

export class CacheService {
  private cache: NodeCache;

  constructor() {
    this.cache = new NodeCache({
      stdTTL: 300,
      checkperiod: 60,
      useClones: false
    });
  }

  set<T>(key: string, value: T, ttlSeconds?: number): void {
    if (ttlSeconds) {
      this.cache.set(key, value, ttlSeconds);
    } else {
      this.cache.set(key, value);
    }
  }

  get<T>(key: string): T | undefined {
    return this.cache.get<T>(key);
  }

  delete(key: string): void {
    this.cache.del(key);
  }

  clear(): void {
    this.cache.flushAll();
  }

  has(key: string): boolean {
    return this.cache.has(key);
  }
}

