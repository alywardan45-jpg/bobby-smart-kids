import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import Redis from 'ioredis';

type CacheEntry = { value: string; expiresAt: number };

/**
 * Redis-backed counters/cache with an in-memory fallback.
 * The fallback exists so local development and tests without Redis still work;
 * `mode` is reported honestly in /health so the fallback is never hidden.
 */
@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(RedisService.name);
  private client: Redis | null = null;
  private readonly memory = new Map<string, CacheEntry>();
  mode: 'redis' | 'memory' = 'memory';

  async onModuleInit() {
    const url = process.env.REDIS_URL;
    if (!url) {
      this.logger.warn('REDIS_URL not set — using in-memory fallback (not shared across instances)');
      return;
    }
    try {
      this.client = new Redis(url, { lazyConnect: true, maxRetriesPerRequest: 1, connectTimeout: 3000 });
      this.client.on('error', (e) => this.logger.warn(`Redis error: ${e.message}`));
      await this.client.connect();
      await this.client.ping();
      this.mode = 'redis';
      this.logger.log('Redis connected');
    } catch (e: any) {
      this.logger.warn(`Redis unavailable (${e?.message}) — in-memory fallback active`);
      this.client = null;
      this.mode = 'memory';
    }
  }

  async onModuleDestroy() {
    if (this.client) await this.client.quit().catch(() => undefined);
  }

  async ping(): Promise<'up' | 'down'> {
    if (!this.client) return 'down';
    try { return (await this.client.ping()) === 'PONG' ? 'up' : 'down'; } catch { return 'down'; }
  }

  /** Increment a counter with TTL; returns the new value. Falls back to memory when Redis is down. */
  async incr(key: string, ttlSeconds: number): Promise<number> {
    if (this.client) {
      try {
        const v = await this.client.incr(key);
        if (v === 1) await this.client.expire(key, ttlSeconds);
        return v;
      } catch { /* fall through to memory */ }
    }
    const now = Date.now();
    const existing = this.memory.get(key);
    if (!existing || existing.expiresAt < now) {
      this.memory.set(key, { value: '1', expiresAt: now + ttlSeconds * 1000 });
      return 1;
    }
    const next = Number(existing.value) + 1;
    this.memory.set(key, { value: String(next), expiresAt: existing.expiresAt });
    return next;
  }

  async getJson<T>(key: string): Promise<T | null> {
    if (this.client) {
      try {
        const raw = await this.client.get(key);
        return raw ? (JSON.parse(raw) as T) : null;
      } catch { /* fall through */ }
    }
    const hit = this.memory.get(key);
    if (!hit || hit.expiresAt < Date.now()) return null;
    try { return JSON.parse(hit.value) as T; } catch { return null; }
  }

  async setJson(key: string, value: unknown, ttlSeconds: number): Promise<void> {
    const raw = JSON.stringify(value);
    if (this.client) {
      try { await this.client.setex(key, ttlSeconds, raw); return; } catch { /* fall through */ }
    }
    this.memory.set(key, { value: raw, expiresAt: Date.now() + ttlSeconds * 1000 });
  }
}
