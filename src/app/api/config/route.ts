import { connection, NextResponse, type NextRequest } from "next/server";
import { getServerAiConfigs } from "@/lib/ai";
import {
  getAiGateState,
  getClientIp,
  hashClientIp,
  readAiSession,
} from "@/lib/ai-security";
import { getAiQuotaStatus } from "@/lib/ai-store";

export async function GET(request: NextRequest) {
  // Always resolve at request time so runtime env changes are respected.
  await connection();

  const configs = getServerAiConfigs();
  const gate = getAiGateState();
  const configured = configs.length > 0;
  const session = gate.ready ? readAiSession(request) : null;
  const ipHash = hashClientIp(getClientIp(request));

  // Read-only quota probe: also detects an unreachable quota store so the UI
  // can fail closed instead of pretending AI is active.
  const quotaStatus = gate.storeConfigured
    ? await getAiQuotaStatus(session?.sid ?? "anonymous", session ? ipHash : "anonymous")
    : null;
  const storeReachable = quotaStatus !== null;
  const available = configured && gate.ready && storeReachable;
  const unlocked = available && session !== null;

  let reason: string | null = null;
  if (!configured) reason = "not_configured";
  else if (!gate.ready) reason = "gate_not_configured";
  else if (!storeReachable) reason = "unavailable";
  else if (!unlocked) reason = "locked";

  let quota: {
    session: { used: number; limit: number };
    ip: { used: number; limit: number };
    global: { used: number; limit: number };
  } | null = null;
  let quotaExhausted = false;

  if (unlocked && quotaStatus) {
    quota = {
      session: { used: quotaStatus.used.session, limit: quotaStatus.limits.session },
      ip: { used: quotaStatus.used.ip, limit: quotaStatus.limits.ip },
      global: { used: quotaStatus.used.global, limit: quotaStatus.limits.global },
    };
    quotaExhausted =
      quotaStatus.used.session >= quotaStatus.limits.session ||
      quotaStatus.used.ip >= quotaStatus.limits.ip ||
      quotaStatus.used.global >= quotaStatus.limits.global;
  }

  return NextResponse.json(
    {
      engine: unlocked ? "ai" : "local",
      available,
      configured,
      unlocked,
      provider: unlocked ? configs[0].label : null,
      model: unlocked ? configs[0].model : null,
      providers: unlocked ? configs.map((cfg) => ({ label: cfg.label, model: cfg.model })) : [],
      quota,
      quotaExhausted,
      reason,
      expiresAt: unlocked && session ? session.exp : null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
