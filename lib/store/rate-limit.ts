// lib/store/rate-limit.ts
//
// Server-only. Sliding-window limits kept in memory. Serverless spreads
// requests across instances, so this stops bursts from one client rather than
// a determined attacker; a shared store would be the upgrade if abuse ever
// becomes real. Good enough at a club shop's volume.

export interface Limit {
  windowMs: number;
  max: number;
}

export function createLimiter(limit: Limit) {
  const hits = new Map<string, number[]>();

  /** Records a hit for `key` and says whether it went over the limit. */
  return function limited(key: string): boolean {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < limit.windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 1000) {
      for (const [k, times] of hits) {
        if (times.every((t) => now - t >= limit.windowMs)) hits.delete(k);
      }
    }
    return recent.length > limit.max;
  };
}

/** The client's IP as Vercel reports it. */
export function clientIp(request: Request): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown"
  );
}
