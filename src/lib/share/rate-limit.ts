const DEFAULT_HOURLY_LIMIT = 30;

type Bucket = { count: number; resetAt: number };

const ipBuckets = new Map<string, Bucket>();

export function getSubmitHourlyLimit(): number {
  const raw = process.env.PUBLIC_SUBMIT_HOURLY_LIMIT;
  const parsed = raw ? Number.parseInt(raw, 10) : DEFAULT_HOURLY_LIMIT;
  return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_HOURLY_LIMIT;
}

/**
 * Best-effort IP throttle for public submit (in-memory; resets per instance).
 * Pair with share-link submission counts when a DB client is available.
 */
export function checkSubmitIpRateLimit(
  ip: string,
  now = Date.now(),
): { allowed: boolean; limit: number; used: number } {
  const limit = getSubmitHourlyLimit();
  const key = ip.trim() || "unknown";
  const existing = ipBuckets.get(key);

  if (!existing || existing.resetAt <= now) {
    ipBuckets.set(key, { count: 1, resetAt: now + 60 * 60 * 1000 });
    return { allowed: true, limit, used: 1 };
  }

  if (existing.count >= limit) {
    return { allowed: false, limit, used: existing.count };
  }

  existing.count += 1;
  return { allowed: true, limit, used: existing.count };
}

/** Test helper — clears the in-memory IP buckets. */
export function resetSubmitIpRateLimitForTests() {
  ipBuckets.clear();
}
