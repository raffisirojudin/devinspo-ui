import { NextResponse, type NextRequest } from "next/server";
import { getServerAiConfigs } from "@/lib/ai";
import {
  AI_SESSION_COOKIE,
  createAiSession,
  getAiGateState,
  getClientIp,
  hashClientIp,
  isHttpsRequest,
  verifyAiPassword,
} from "@/lib/ai-security";
import {
  clearLoginFailures,
  getLoginLimits,
  getLoginState,
  recordLoginFailure,
} from "@/lib/ai-store";

const NO_STORE = { "Cache-Control": "no-store" };

function errorResponse(
  message: string,
  status: number,
  code: string,
  extra?: Record<string, unknown>,
): NextResponse {
  return NextResponse.json({ error: message, code, ...extra }, { status, headers: NO_STORE });
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const configs = getServerAiConfigs();
  const gate = getAiGateState();
  if (configs.length === 0 || !gate.ready) {
    return errorResponse(
      "Mode AI belum tersedia di server ini. Generator lokal tetap bisa dipakai.",
      503,
      "AI_NOT_CONFIGURED",
    );
  }

  const ipHash = hashClientIp(getClientIp(request));
  const { maxAttempts } = getLoginLimits();

  const state = await getLoginState(ipHash);
  if (!state) {
    return errorResponse(
      "Layanan keamanan AI sedang tidak dapat dihubungi. Coba lagi beberapa saat.",
      503,
      "AI_UNAVAILABLE",
    );
  }
  if (state.attempts >= maxAttempts) {
    const retryAfter = Math.max(1, state.retryAfterSeconds);
    return NextResponse.json(
      {
        error: "Terlalu banyak percobaan password. Coba lagi beberapa menit lagi.",
        code: "AI_LOGIN_LOCKED",
        retryAfterSeconds: retryAfter,
      },
      { status: 429, headers: { ...NO_STORE, "Retry-After": String(retryAfter) } },
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return errorResponse("Body permintaan tidak valid (harus JSON).", 400, "BAD_REQUEST");
  }
  if (typeof body?.password !== "string" || body.password.length === 0) {
    return errorResponse("Password wajib diisi.", 400, "BAD_REQUEST");
  }
  if (body.password.length > 256) {
    return errorResponse("Password salah.", 401, "AI_BAD_PASSWORD", {
      attemptsRemaining: Math.max(0, maxAttempts - state.attempts),
    });
  }

  if (!verifyAiPassword(body.password)) {
    const failure = await recordLoginFailure(ipHash);
    if (!failure) {
      return errorResponse(
        "Layanan keamanan AI sedang tidak dapat dihubungi. Coba lagi beberapa saat.",
        503,
        "AI_UNAVAILABLE",
      );
    }
    if (failure.attempts >= maxAttempts) {
      const retryAfter = Math.max(1, failure.retryAfterSeconds);
      return NextResponse.json(
        {
          error: "Terlalu banyak percobaan password. Coba lagi beberapa menit lagi.",
          code: "AI_LOGIN_LOCKED",
          retryAfterSeconds: retryAfter,
        },
        { status: 429, headers: { ...NO_STORE, "Retry-After": String(retryAfter) } },
      );
    }
    return errorResponse("Password salah.", 401, "AI_BAD_PASSWORD", {
      attemptsRemaining: Math.max(0, maxAttempts - failure.attempts),
    });
  }

  await clearLoginFailures(ipHash);
  const created = createAiSession();
  if (!created) {
    return errorResponse("Mode AI belum tersedia di server ini.", 503, "AI_NOT_CONFIGURED");
  }

  const response = NextResponse.json(
    { ok: true, expiresAt: created.session.exp },
    { headers: NO_STORE },
  );
  response.cookies.set(AI_SESSION_COOKIE, created.token, {
    httpOnly: true,
    secure: isHttpsRequest(request),
    sameSite: "strict",
    path: "/",
    maxAge: created.maxAge,
  });
  return response;
}
