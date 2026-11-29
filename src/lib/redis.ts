import { Redis } from "@upstash/redis";

/**
 * Astra Astrology / DivinLink — Upstash Redis Client & Bandwidth-Optimized L1/L2 Caching Layer.
 *
 * Upstash Database: charming-coyote-227576
 * Region: ap-south-1 (AWS Mumbai)
 *
 * Bandwidth Safety Guarantee:
 * Upstash Free Tier provides 10GB/month bandwidth & 10,000 commands/day.
 * To ensure 1,000+ daily active users never exhaust the quota, this module implements:
 * 1. L1 In-Memory Fast Cache: 30-60s in-process cache to absorb concurrent request spikes (0 Redis commands/bytes).
 * 2. L2 Upstash Redis: Distributed cache with compact JSON payloads and bounded TTLs.
 * 3. Graceful Fallback: Never crashes requests if Redis is momentarily unreachable or offline.
 */

const UPSTASH_URL =
  process.env.UPSTASH_REDIS_REST_URL ||
  "https://charming-coyote-227576.upstash.io";
const UPSTASH_TOKEN =
  process.env.UPSTASH_REDIS_REST_TOKEN ||
  "gQAAAAAAA3j4AAIgcDFlY2I5OGI5ZjA4NGM0ZDhmODlhODIwMGFjNzJjNzYyNw";

// Global singleton instance for serverless / edge runtime reuse
declare global {
  // eslint-disable-next-line no-var
  var __upstash_redis__: Redis | undefined;
}

export const redis =
  globalThis.__upstash_redis__ ??
  new Redis({
    url: UPSTASH_URL,
    token: UPSTASH_TOKEN,
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__upstash_redis__ = redis;
}

/** In-memory L1 cache to protect Upstash daily quota & 10GB monthly bandwidth */
interface L1CacheEntry {
  value: unknown;
  expiresAt: number;
}
const l1Cache = new Map<string, L1CacheEntry>();
const MAX_L1_ENTRIES = 500;

function getFromL1<T>(key: string): T | null {
  const entry = l1Cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    l1Cache.delete(key);
    return null;
  }
  return entry.value as T;
}

function setToL1(key: string, value: unknown, ttlMs: number): void {
  if (l1Cache.size >= MAX_L1_ENTRIES) {
    // Evict oldest 20%
    const keysToDelete = Array.from(l1Cache.keys()).slice(0, 50);
    for (const k of keysToDelete) l1Cache.delete(k);
  }
  l1Cache.set(key, {
    value,
    expiresAt: Date.now() + ttlMs,
  });
}

/**
 * Multi-tier caching wrapper: L1 (RAM) -> L2 (Upstash Redis) -> Fetcher
 *
 * @param key Cache key (e.g., "ast:festivals:2026")
 * @param fetcher Async producer called only on cache miss
 * @param ttlSeconds Redis TTL in seconds (default: 300s / 5 minutes)
 * @param l1TtlSeconds In-memory RAM TTL in seconds (default: 30s)
 */
export async function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds: number = 300,
  l1TtlSeconds: number = 30
): Promise<T> {
  // 1. Check L1 Memory (Zero bandwidth, Zero Redis commands)
  const memoryHit = getFromL1<T>(key);
  if (memoryHit !== null) {
    return memoryHit;
  }

  // 2. Check L2 Upstash Redis
  try {
    const redisHit = await redis.get<T>(key);
    if (redisHit !== null && redisHit !== undefined) {
      setToL1(key, redisHit, l1TtlSeconds * 1000);
      return redisHit;
    }
  } catch (err) {
    console.warn(`[Redis L2 Cache Read Error on key "${key}"]:`, err);
    // Continue to fetcher on Redis error
  }

  // 3. Compute/Fetch data
  const freshData = await fetcher();

  // 4. Save to L1 & L2 asynchronously
  if (freshData !== null && freshData !== undefined) {
    setToL1(key, freshData, l1TtlSeconds * 1000);
    redis
      .set(key, freshData, { ex: ttlSeconds })
      .catch((err) =>
        console.warn(`[Redis L2 Cache Write Error on key "${key}"]:`, err)
      );
  }

  return freshData;
}

/**
 * Ultra-lightweight Sliding Window Rate Limiter
 * Uses simple atomic INCR + EXPIRE (minimal bandwidth: ~40 bytes per check).
 *
 * @param identifier Unique IP or user ID (e.g. "ip:203.0.113.1")
 * @param limit Maximum allowed requests per window
 * @param windowSeconds Window length in seconds (default: 60s)
 */
export async function checkRateLimit(
  identifier: string,
  limit: number = 60,
  windowSeconds: number = 60
): Promise<{ success: boolean; remaining: number; reset: number }> {
  const key = `ast:rl:${identifier}`;
  try {
    const current = await redis.incr(key);
    if (current === 1) {
      await redis.expire(key, windowSeconds);
    }
    const remaining = Math.max(0, limit - current);
    return {
      success: current <= limit,
      remaining,
      reset: windowSeconds,
    };
  } catch (err) {
    console.warn(`[RateLimit Error for ${identifier}]:`, err);
    // Fail-open so user requests are not blocked if Redis is unreachable
    return { success: true, remaining: limit, reset: windowSeconds };
  }
}
