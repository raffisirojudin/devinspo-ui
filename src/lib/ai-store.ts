/**
 * Server-side quota and login rate-limit store backed by Upstash Redis REST.
 *
 * No SDK dependency: we call the REST API directly with fetch. If the store is
 * not configured or unreachable, callers must fail closed (AI unavailable)
 * while the local generator keeps working.
 */

interface RedisConfig {
  url: string;
  token: string;
}

export interface QuotaLimits {
  global: number;
  ip: number;
  session: number;
}

export type QuotaScope = "session" | "ip" | "global";

export interface QuotaReservation {
  day: string;
  ipHash: string;
  sessionId: string;
  limits: QuotaLimits;
}

export type QuotaReserveResult =
  | { ok: true; reservation: QuotaReservation }
  | { ok: false; reason: "exceeded"; scope: QuotaScope; limit: number }
  | { ok: false; reason: "unavailable" };

export interface QuotaStatus {
  limits: QuotaLimits;
  used: { session: number; ip: number; global: number };
}

export interface LoginState {
  attempts: number;
  retryAfterSeconds: number;
}

const REQUEST_TIMEOUT_MS = 5000;
const DAY_TTL_SECONDS = 172800;
const LOGIN_KEY_PREFIX = "devinspo:ai:login:";

function env(name: string): string {
  return (process.env[name] ?? "").trim();
}

function envInt(name: string, fallback: number, min: number, max: number): number {
  const raw = env(name);
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.floor(value)));
}

function getRedisConfig(): RedisConfig | null {
  const url = env("UPSTASH_REDIS_REST_URL") || env("KV_REST_API_URL");
  const token = env("UPSTASH_REDIS_REST_TOKEN") || env("KV_REST_API_TOKEN");
  if (!url || !token) return null;
  return { url: url.replace(/\/+$/, ""), token };
}

export function isQuotaStoreConfigured(): boolean {
  return getRedisConfig() !== null;
}

export function getQuotaLimits(): QuotaLimits {
  return {
    global: envInt("AI_DAILY_GLOBAL_LIMIT", 60, 1, 100000),
    ip: envInt("AI_DAILY_IP_LIMIT", 15, 1, 100000),
    session: envInt("AI_DAILY_SESSION_LIMIT", 10, 1, 100000),
  };
}

export function getLoginLimits(): { maxAttempts: number; windowSeconds: number } {
  return {
    maxAttempts: envInt("AI_LOGIN_MAX_ATTEMPTS", 5, 1, 50),
    windowSeconds: envInt("AI_LOGIN_WINDOW_MINUTES", 15, 1, 1440) * 60,
  };
}

async function redisEval<T>(script: string, keys: string[], args: (string | number)[]): Promise<T> {
  const cfg = getRedisConfig();
  if (!cfg) throw new Error("Quota store is not configured");
  const res = await fetch(cfg.url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(["EVAL", script, String(keys.length), ...keys, ...args.map(String)]),
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Quota store HTTP ${res.status}`);
  const data = (await res.json()) as { result?: T; error?: string };
  if (data.error) throw new Error(`Quota store error: ${data.error}`);
  return data.result as T;
}

/* ------------------------------------------------------------------ */
/* Daily AI quotas                                                     */
/* ------------------------------------------------------------------ */

const RESERVE_SCRIPT = `-- devinspo-quota-reserve
local limits = { tonumber(ARGV[1]), tonumber(ARGV[2]), tonumber(ARGV[3]) }
for i = 1, 3 do
  local current = tonumber(redis.call('GET', KEYS[i]) or '0')
  if current >= limits[i] then
    return { 0, i, current }
  end
end
for i = 1, 3 do
  local count = redis.call('INCR', KEYS[i])
  if count == 1 then
    redis.call('EXPIRE', KEYS[i], tonumber(ARGV[4]))
  end
end
return { 1, 0, 0 }`;

const REFUND_SCRIPT = `-- devinspo-quota-refund
for i = 1, 3 do
  local current = tonumber(redis.call('GET', KEYS[i]) or '0')
  if current > 0 then
    redis.call('DECR', KEYS[i])
  end
end
return 1`;

const STATUS_SCRIPT = `-- devinspo-quota-status
return {
  tonumber(redis.call('GET', KEYS[1]) or '0'),
  tonumber(redis.call('GET', KEYS[2]) or '0'),
  tonumber(redis.call('GET', KEYS[3]) or '0')
}`;

const LOGIN_STATE_SCRIPT = `-- devinspo-login-state
return {
  tonumber(redis.call('GET', KEYS[1]) or '0'),
  tonumber(redis.call('TTL', KEYS[1]) or '-2')
}`;

const LOGIN_FAIL_SCRIPT = `-- devinspo-login-fail
local count = redis.call('INCR', KEYS[1])
if count == 1 then
  redis.call('EXPIRE', KEYS[1], tonumber(ARGV[1]))
end
local ttl = redis.call('TTL', KEYS[1])
return { count, ttl }`;

const LOGIN_CLEAR_SCRIPT = `-- devinspo-login-clear
redis.call('DEL', KEYS[1])
return 1`;

function currentDay(): string {
  return new Date().toISOString().slice(0, 10);
}

function quotaKeys(day: string, ipHash: string, sessionId: string): [string, string, string] {
  return [
    `devinspo:ai:quota:${day}:session:${sessionId}`,
    `devinspo:ai:quota:${day}:ip:${ipHash}`,
    `devinspo:ai:quota:${day}:global`,
  ];
}

function scopeForIndex(index: number): QuotaScope {
  if (index === 1) return "session";
  if (index === 2) return "ip";
  return "global";
}

/**
 * Atomically check all three daily caps and increment them when allowed.
 * Scope names follow the key order: session, ip, global.
 */
export async function reserveAiQuota(sessionId: string, ipHash: string): Promise<QuotaReserveResult> {
  if (!isQuotaStoreConfigured()) return { ok: false, reason: "unavailable" };
  const limits = getQuotaLimits();
  const day = currentDay();
  const keys = quotaKeys(day, ipHash, sessionId);
  try {
    const result = await redisEval<[number, number, number]>(
      RESERVE_SCRIPT,
      keys,
      [limits.session, limits.ip, limits.global, DAY_TTL_SECONDS],
    );
    if (Number(result?.[0]) === 1) {
      return { ok: true, reservation: { day, ipHash, sessionId, limits } };
    }
    const index = Number(result?.[1]) || 3;
    const scope = scopeForIndex(index);
    return { ok: false, reason: "exceeded", scope, limit: limits[scope] };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

/** Give back one unit when every AI provider failed before producing a response. */
export async function refundAiQuota(reservation: QuotaReservation): Promise<void> {
  try {
    await redisEval<number>(REFUND_SCRIPT, quotaKeys(reservation.day, reservation.ipHash, reservation.sessionId), []);
  } catch {
    // Best effort: a failed refund only leaves the reserved unit consumed.
  }
}

export async function getAiQuotaStatus(sessionId: string, ipHash: string): Promise<QuotaStatus | null> {
  if (!isQuotaStoreConfigured()) return null;
  try {
    const day = currentDay();
    const result = await redisEval<[number, number, number]>(
      STATUS_SCRIPT,
      quotaKeys(day, ipHash, sessionId),
      [],
    );
    return {
      limits: getQuotaLimits(),
      used: {
        session: Number(result?.[0]) || 0,
        ip: Number(result?.[1]) || 0,
        global: Number(result?.[2]) || 0,
      },
    };
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------------ */
/* Login brute-force protection                                        */
/* ------------------------------------------------------------------ */

export async function getLoginState(ipHash: string): Promise<LoginState | null> {
  if (!isQuotaStoreConfigured()) return null;
  try {
    const result = await redisEval<[number, number]>(LOGIN_STATE_SCRIPT, [`${LOGIN_KEY_PREFIX}${ipHash}`], []);
    return {
      attempts: Number(result?.[0]) || 0,
      retryAfterSeconds: Math.max(0, Number(result?.[1]) || 0),
    };
  } catch {
    return null;
  }
}

export async function recordLoginFailure(ipHash: string): Promise<LoginState | null> {
  if (!isQuotaStoreConfigured()) return null;
  try {
    const windowSeconds = getLoginLimits().windowSeconds;
    const result = await redisEval<[number, number]>(
      LOGIN_FAIL_SCRIPT,
      [`${LOGIN_KEY_PREFIX}${ipHash}`],
      [windowSeconds],
    );
    return {
      attempts: Number(result?.[0]) || 0,
      retryAfterSeconds: Math.max(0, Number(result?.[1]) || 0),
    };
  } catch {
    return null;
  }
}

export async function clearLoginFailures(ipHash: string): Promise<void> {
  try {
    await redisEval<number>(LOGIN_CLEAR_SCRIPT, [`${LOGIN_KEY_PREFIX}${ipHash}`], []);
  } catch {
    // Best effort: the success path should not fail because of cleanup.
  }
}
