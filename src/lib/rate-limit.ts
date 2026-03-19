/**
 * Simple in-memory IP-based rate limiter (no Redis required).
 * Each instance tracks a separate bucket (e.g. one per route).
 *
 * Not shared across Vercel serverless instances, but still effective
 * against single-origin bursts and automated abuse.
 */

interface Entry {
  count: number;
  resetAt: number;
}

export class RateLimiter {
  private map = new Map<string, Entry>();
  private readonly limit: number;
  private readonly windowMs: number;

  constructor(opts: { limit: number; windowMs: number }) {
    this.limit = opts.limit;
    this.windowMs = opts.windowMs;
  }

  /** Returns true if the request should be allowed, false if rate-limited. */
  check(key: string): boolean {
    const now = Date.now();
    const entry = this.map.get(key);

    if (!entry || now >= entry.resetAt) {
      this.map.set(key, { count: 1, resetAt: now + this.windowMs });
      return true;
    }

    entry.count++;
    if (entry.count > this.limit) {
      return false;
    }
    return true;
  }

  /** Periodic cleanup of expired entries to prevent memory leaks. */
  prune() {
    const now = Date.now();
    for (const [key, entry] of this.map) {
      if (now >= entry.resetAt) {
        this.map.delete(key);
      }
    }
  }
}

// Prune all active limiters periodically (every 5 min)
const activeLimiters: RateLimiter[] = [];
setInterval(() => {
  for (const limiter of activeLimiters) limiter.prune();
}, 5 * 60 * 1000).unref?.();

export function createRateLimiter(opts: { limit: number; windowMs: number }) {
  const limiter = new RateLimiter(opts);
  activeLimiters.push(limiter);
  return limiter;
}
