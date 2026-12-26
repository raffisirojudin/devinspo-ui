import {
  createHash,
  createHmac,
  randomUUID,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { isQuotaStoreConfigured } from "./ai-store";

export const AI_SESSION_COOKIE = "devinspo_ai_session";

export interface AiSession {
  sid: string;
  exp: number;
}

export interface AiGateState {
  passwordConfigured: boolean;
  secretConfigured: boolean;
  storeConfigured: boolean;
  ready: boolean;
}

interface SessionPayload extends AiSession {
  iat: number;
  v: string;
}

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

/* ------------------------------------------------------------------ */
/* Password verification                                               */
/* ------------------------------------------------------------------ */

const HASH_PATTERN = /^scrypt:([0-9a-fA-F]{32,128}):([0-9a-fA-F]{64,256})$/;

function parsePasswordHash(raw: string): { salt: Buffer; hash: Buffer } | null {
  const match = HASH_PATTERN.exec(raw);
  if (!match) return null;
  const salt = Buffer.from(match[1], "hex");
  const hash = Buffer.from(match[2], "hex");
  if (salt.length < 16 || hash.length < 32) return null;
  return { salt, hash };
}

export function isAiPasswordConfigured(): boolean {
  if (parsePasswordHash(env("AI_ACCESS_PASSWORD_HASH"))) return true;
  return env("AI_ACCESS_PASSWORD").length > 0;
}

/**
 * Constant-time password check. Prefers `AI_ACCESS_PASSWORD_HASH`
 * (`scrypt:<saltHex>:<hashHex>`), with an optional plain `AI_ACCESS_PASSWORD`
 * fallback compared through fixed-length digests.
 */
export function verifyAiPassword(password: string): boolean {
  if (!password || password.length > 256) return false;
  const hashEnv = env("AI_ACCESS_PASSWORD_HASH");
  const parsed = hashEnv ? parsePasswordHash(hashEnv) : null;
  if (parsed) {
    try {
      const derived = scryptSync(password, parsed.salt, parsed.hash.length);
      return derived.length === parsed.hash.length && timingSafeEqual(derived, parsed.hash);
    } catch {
      return false;
    }
  }
  const plain = env("AI_ACCESS_PASSWORD");
  if (!plain) return false;
  const a = createHash("sha256").update(password, "utf8").digest();
  const b = createHash("sha256").update(plain, "utf8").digest();
  return timingSafeEqual(a, b);
}

/* ------------------------------------------------------------------ */
/* Gate / session signing                                              */
/* ------------------------------------------------------------------ */

function signingSecret(): string | null {
  const secret = env("AUTH_SECRET");
  return secret.length >= 16 ? secret : null;
}

function sessionVersion(): string {
  return env("AI_SESSION_VERSION") || "1";
}

export function getSessionTtlSeconds(): number {
  return envInt("AI_SESSION_TTL_HOURS", 8, 1, 72) * 3600;
}

export function getAiGateState(): AiGateState {
  const passwordConfigured = isAiPasswordConfigured();
  const secretConfigured = signingSecret() !== null;
  const storeConfigured = isQuotaStoreConfigured();
  return {
    passwordConfigured,
    secretConfigured,
    storeConfigured,
    ready: passwordConfigured && secretConfigured && storeConfigured,
  };
}

function signBody(body: string, secret: string): string {
  return createHmac("sha256", secret).update(body).digest("base64url");
}

export function createAiSession(): { token: string; maxAge: number; session: AiSession } | null {
  const secret = signingSecret();
  if (!secret) return null;
  const now = Math.floor(Date.now() / 1000);
  const maxAge = getSessionTtlSeconds();
  const payload: SessionPayload = {
    sid: randomUUID(),
    iat: now,
    exp: now + maxAge,
    v: sessionVersion(),
  };
  const body = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  return {
    token: `${body}.${signBody(body, secret)}`,
    maxAge,
    session: { sid: payload.sid, exp: payload.exp },
  };
}

export function verifyAiSessionToken(token: string | undefined | null): AiSession | null {
  if (!token) return null;
  const secret = signingSecret();
  if (!secret) return null;
  const parts = token.split(".");
  if (parts.length !== 2 || !parts[0] || !parts[1]) return null;
  const [body, signature] = parts;

  const expected = signBody(body, secret);
  const providedBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (providedBuf.length !== expectedBuf.length || !timingSafeEqual(providedBuf, expectedBuf)) {
    return null;
  }

  let payload: SessionPayload;
  try {
    payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as SessionPayload;
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object") return null;
  if (payload.v !== sessionVersion()) return null;
  if (typeof payload.sid !== "string" || !payload.sid || payload.sid.length > 80) return null;
  if (typeof payload.exp !== "number" || !Number.isFinite(payload.exp)) return null;
  if (payload.exp <= Math.floor(Date.now() / 1000)) return null;
  return { sid: payload.sid, exp: payload.exp };
}

/* ------------------------------------------------------------------ */
/* Request helpers                                                     */
/* ------------------------------------------------------------------ */

export function readAiSession(request: Request): AiSession | null {
  const header = request.headers.get("cookie");
  if (!header) return null;
  let token: string | undefined;
  for (const part of header.split(";")) {
    const index = part.indexOf("=");
    if (index < 0) continue;
    const name = part.slice(0, index).trim();
    if (name !== AI_SESSION_COOKIE) continue;
    const raw = part.slice(index + 1).trim();
    try {
      token = decodeURIComponent(raw);
    } catch {
      token = raw;
    }
    break;
  }
  return verifyAiSessionToken(token);
}

export function getClientIp(request: Request): string {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 100);
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 100);
  }
  return "unknown";
}

export function hashClientIp(ip: string): string {
  return createHash("sha256").update(`devinspo-ip:${ip}`).digest("hex").slice(0, 24);
}

export function isHttpsRequest(request: Request): boolean {
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim().toLowerCase();
  if (forwardedProto === "https") return true;
  try {
    return new URL(request.url).protocol === "https:";
  } catch {
    return false;
  }
}
