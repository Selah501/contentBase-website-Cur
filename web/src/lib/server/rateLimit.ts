type RateLimitConfig = {
  windowMs: number;
  max: number;
};

type RateState = {
  resetAt: number;
  count: number;
};

const GLOBAL_KEY = "__vibe_rate_limit_v1__";

function store(): Map<string, RateState> {
  const g = globalThis as unknown as Record<string, unknown>;
  if (!g[GLOBAL_KEY]) g[GLOBAL_KEY] = new Map<string, RateState>();
  return g[GLOBAL_KEY] as Map<string, RateState>;
}

export function rateLimit(key: string, cfg: RateLimitConfig) {
  const now = Date.now();
  const m = store();
  const cur = m.get(key);

  if (!cur || cur.resetAt <= now) {
    const next: RateState = { resetAt: now + cfg.windowMs, count: 1 };
    m.set(key, next);
    return { ok: true, remaining: Math.max(0, cfg.max - 1), resetAt: next.resetAt };
  }

  const nextCount = cur.count + 1;
  cur.count = nextCount;
  m.set(key, cur);
  const remaining = Math.max(0, cfg.max - nextCount);
  return { ok: nextCount <= cfg.max, remaining, resetAt: cur.resetAt };
}

