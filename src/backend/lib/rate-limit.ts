export const DEFAULT_RATE_WINDOW_MS = 60_000;
export const DEFAULT_MAX_REQUESTS = 20;
const MAX_TRACKED_KEYS = 500;

/**
 * Sliding-window in-memory IP rate limiter with stale-entry pruning.
 */
export class RateLimiter {
  private readonly hits = new Map<string, number[]>();

  constructor(
    private readonly maxRequests = DEFAULT_MAX_REQUESTS,
    private readonly windowMs = DEFAULT_RATE_WINDOW_MS
  ) {}

  isAllowed(key: string, now = Date.now()): boolean {
    const cutoff = now - this.windowMs;
    const recent = (this.hits.get(key) ?? []).filter((ts) => ts > cutoff);

    if (recent.length >= this.maxRequests) {
      this.hits.set(key, recent);
      return false;
    }

    recent.push(now);
    this.hits.set(key, recent);
    this.pruneIfNeeded(cutoff);
    return true;
  }

  clear(): void {
    this.hits.clear();
  }

  private pruneIfNeeded(cutoff: number): void {
    if (this.hits.size <= MAX_TRACKED_KEYS) return;
    for (const [entryKey, timestamps] of this.hits.entries()) {
      const active = timestamps.filter((ts) => ts > cutoff);
      if (active.length === 0) {
        this.hits.delete(entryKey);
      } else {
        this.hits.set(entryKey, active);
      }
    }
  }
}

/**
 * Extracts the originating client IP from standard proxy headers.
 */
export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    const firstIp = forwarded.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }
  return request.headers.get('x-real-ip')?.trim() || 'unknown';
}
