import { NextResponse } from "next/server";
import {
  getServerAiConfigs,
  redactSecrets,
  streamAiText,
  type ServerAiConfig,
} from "@/lib/ai";
import {
  getAiGateState,
  getClientIp,
  hashClientIp,
  readAiSession,
} from "@/lib/ai-security";
import {
  refundAiQuota,
  reserveAiQuota,
  type QuotaScope,
} from "@/lib/ai-store";
import type {
  ApiRequest,
  ConvertRequest,
  EngineChoice,
  GenerateRequest,
  RefineRequest,
} from "@/lib/ai-types";
import { generateDesign, generateJsx, titleForDesign } from "@/lib/generator";
import { applyRefine, parsePrompt } from "@/lib/parser";
import {
  buildConvertPrompt,
  buildGeneratePrompt,
  buildRefinePrompt,
  buildSystemPrompt,
} from "@/lib/prompt";
import type { DesignSpec, OutputFormat } from "@/lib/types";

export const maxDuration = 60;

const MAX_PROMPT_CHARS = 4000;
const MAX_REFERENCE_CHARS = 500;
const MAX_INSTRUCTION_CHARS = 500;
const MAX_CODE_CHARS = 160000;

const TEXT_HEADERS: Record<string, string> = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "no-store, no-transform",
  "X-Content-Type-Options": "nosniff",
  "X-Accel-Buffering": "no",
};

function encode(value: string): string {
  return encodeURIComponent(value);
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function jsonError(
  message: string,
  status = 400,
  code?: string,
  extra?: Record<string, unknown>,
): Response {
  return NextResponse.json(
    { error: message, ...(code ? { code } : {}), ...extra },
    { status, headers: { "Cache-Control": "no-store" } },
  );
}

function specHeader(spec: DesignSpec | null): Record<string, string> {
  return spec ? { "X-Design-Spec": encode(JSON.stringify(spec)) } : {};
}

function titleHeader(spec: DesignSpec | null, prompt = ""): Record<string, string> {
  return spec ? { "X-Design-Title": encode(titleForDesign(spec, { prompt })) } : {};
}

/** Stream text to the client in small chunks to emulate token streaming for the local engine. */
function localTextResponse(text: string, headers: Record<string, string>): Response {
  const encoder = new TextEncoder();
  const chunkSize = 1400;
  const delayMs = text.length > 600 ? 9 : 0;

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      if (!text) {
        controller.close();
        return;
      }
      for (let i = 0; i < text.length; i += chunkSize) {
        controller.enqueue(encoder.encode(text.slice(i, i + chunkSize)));
        if (delayMs > 0 && i + chunkSize < text.length) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }
      controller.close();
    },
  });

  return new Response(stream, { status: 200, headers: { ...TEXT_HEADERS, ...headers } });
}

/* ------------------------------------------------------------------ */
/* Local generators                                                    */
/* ------------------------------------------------------------------ */

interface LocalOptions {
  fallback?: boolean;
  aiReason?: string;
  quotaScope?: QuotaScope;
}

function localMetaHeaders(opts: LocalOptions): Record<string, string> {
  return {
    ...(opts.fallback ? { "X-Fallback": "1" } : {}),
    ...(opts.aiReason ? { "X-AI-Reason": opts.aiReason } : {}),
    ...(opts.quotaScope ? { "X-AI-Quota-Scope": opts.quotaScope } : {}),
  };
}

function localGenerate(body: GenerateRequest, opts: LocalOptions = {}): Response {
  const spec = parsePrompt(body.inputs, body.locked ?? {});
  const out = generateDesign(spec, { prompt: body.inputs.prompt });
  return localTextResponse(out.html, {
    "X-Engine": "local",
    "X-Format": "html",
    ...specHeader(spec),
    ...titleHeader(spec, body.inputs.prompt),
    ...localMetaHeaders(opts),
  });
}

function localRefine(body: RefineRequest, opts: LocalOptions = {}): Response {
  const result = applyRefine(body.spec, body.instruction);
  const spec = result.spec;
  const headers: Record<string, string> = {
    "X-Engine": "local",
    "X-Format": "html",
    "X-Refine-Reply": encode(result.reply),
    "X-Refine-Changed": result.changed ? "1" : "0",
    ...specHeader(spec),
    ...titleHeader(spec, body.inputs?.prompt ?? ""),
    ...localMetaHeaders(opts),
  };
  if (!result.changed) return localTextResponse("", headers);
  const html = generateDesign(spec, { prompt: body.inputs?.prompt ?? "" }).html;
  return localTextResponse(html, headers);
}

function localConvert(body: ConvertRequest, opts: LocalOptions = {}): Response {
  const format: OutputFormat = "jsx";
  if (!body.spec) {
    return jsonError("Konversi lokal membutuhkan spesifikasi desain.", 422, "SPEC_REQUIRED");
  }
  const prompt = body.prompt ?? body.inputs?.prompt ?? "";
  const jsx = generateJsx(body.spec, { prompt });
  return localTextResponse(jsx, {
    "X-Engine": "local",
    "X-Format": format,
    ...specHeader(body.spec),
    ...titleHeader(body.spec, prompt),
    ...localMetaHeaders(opts),
  });
}

function localResponseFor(body: ApiRequest, opts: LocalOptions = {}): Response {
  if (body.mode === "generate") return localGenerate(body, opts);
  if (body.mode === "refine") return localRefine(body, opts);
  return localConvert(body, opts);
}

/* ------------------------------------------------------------------ */
/* AI jobs + provider failover                                         */
/* ------------------------------------------------------------------ */

type AiJob =
  | {
      mode: "generate";
      spec: DesignSpec;
      title: string;
      system: string;
      user: string;
    }
  | {
      mode: "refine";
      spec: DesignSpec;
      title: string;
      reply: string;
      system: string;
      user: string;
    }
  | {
      mode: "convert";
      spec: DesignSpec | null;
      title: string | null;
      system: string;
      user: string;
    };

function buildAiJob(body: ApiRequest): AiJob | Response {
  if (body.mode === "generate") {
    const spec = parsePrompt(body.inputs, body.locked ?? {});
    const title = titleForDesign(spec, { prompt: body.inputs.prompt });
    return {
      mode: "generate",
      spec,
      title,
      system: buildSystemPrompt("html", "generate"),
      user: buildGeneratePrompt({ inputs: body.inputs, spec, title }),
    };
  }
  if (body.mode === "refine") {
    const brief = body.instruction.trim().replace(/\s+/g, " ");
    const short = brief.length > 64 ? `${brief.slice(0, 61)}…` : brief;
    return {
      mode: "refine",
      spec: body.spec,
      title: titleForDesign(body.spec, { prompt: body.inputs?.prompt ?? "" }),
      reply: `Revisi “${short}” sudah diterapkan ke desain. Cek hasilnya di tab Preview.`,
      system: buildSystemPrompt("html", "refine"),
      user: buildRefinePrompt({ currentCode: body.currentCode, instruction: body.instruction }),
    };
  }
  if (!body.html) {
    return jsonError("Kode HTML sumber tidak ditemukan untuk konversi AI.", 400, "HTML_REQUIRED");
  }
  return {
    mode: "convert",
    spec: body.spec,
    title: body.spec ? titleForDesign(body.spec, { prompt: body.prompt ?? "" }) : null,
    system: buildSystemPrompt("jsx", "convert"),
    user: buildConvertPrompt({ html: body.html }),
  };
}

function aiResponse(job: AiJob, cfg: ServerAiConfig, stream: ReadableStream<Uint8Array>): Response {
  const base: Record<string, string> = {
    ...TEXT_HEADERS,
    "X-Engine": "ai",
    "X-Provider": encode(cfg.label),
    "X-Model": encode(cfg.model),
  };
  if (job.mode === "generate") {
    return new Response(stream, {
      status: 200,
      headers: {
        ...base,
        "X-Format": "html",
        ...specHeader(job.spec),
        "X-Design-Title": encode(job.title),
      },
    });
  }
  if (job.mode === "refine") {
    return new Response(stream, {
      status: 200,
      headers: {
        ...base,
        "X-Format": "html",
        "X-Refine-Reply": encode(job.reply),
        "X-Refine-Changed": "1",
        ...specHeader(job.spec),
        "X-Design-Title": encode(job.title),
      },
    });
  }
  return new Response(stream, {
    status: 200,
    headers: {
      ...base,
      "X-Format": "jsx",
      ...specHeader(job.spec),
      ...(job.title ? { "X-Design-Title": encode(job.title) } : {}),
    },
  });
}

async function tryAiProviders(
  job: AiJob,
  configs: ServerAiConfig[],
): Promise<{ ok: true; cfg: ServerAiConfig; stream: ReadableStream<Uint8Array> } | { ok: false }> {
  for (const cfg of configs) {
    try {
      const stream = await streamAiText(cfg, { system: job.system, user: job.user });
      return { ok: true, cfg, stream };
    } catch (err) {
      const safe = redactSecrets(errorMessage(err), configs);
      console.warn(`[api/generate] ${job.mode}: ${cfg.label} (${cfg.model}) gagal: ${safe}`);
    }
  }
  return { ok: false };
}

function quotaMessage(scope: QuotaScope): string {
  if (scope === "session") {
    return "Kuota AI harian untuk sesi ini sudah habis. Desain tetap bisa dibuat dengan mesin lokal, atau coba lagi besok.";
  }
  if (scope === "ip") {
    return "Kuota AI harian untuk jaringan ini sudah habis. Desain tetap bisa dibuat dengan mesin lokal, atau coba lagi besok.";
  }
  return "Kuota AI harian sudah habis. Desain tetap bisa dibuat dengan mesin lokal, atau coba lagi besok.";
}

/* ------------------------------------------------------------------ */
/* Route handler                                                       */
/* ------------------------------------------------------------------ */

function validateBody(body: ApiRequest): string | null {
  if (body.mode === "generate") {
    if (!body.inputs || typeof body.inputs.prompt !== "string") {
      return "Field 'inputs' tidak lengkap.";
    }
    if (body.inputs.prompt.length > MAX_PROMPT_CHARS) {
      return `Brief terlalu panjang (maks. ${MAX_PROMPT_CHARS.toLocaleString("id-ID")} karakter).`;
    }
    if (typeof body.inputs.reference === "string" && body.inputs.reference.length > MAX_REFERENCE_CHARS) {
      return `Referensi gaya terlalu panjang (maks. ${MAX_REFERENCE_CHARS} karakter).`;
    }
    return null;
  }
  if (body.mode === "refine") {
    if (!body.spec || typeof body.instruction !== "string") {
      return "Field 'spec' dan 'instruction' wajib diisi.";
    }
    if (!body.instruction.trim()) return "Instruksi revisi wajib diisi.";
    if (body.instruction.length > MAX_INSTRUCTION_CHARS) {
      return `Instruksi revisi terlalu panjang (maks. ${MAX_INSTRUCTION_CHARS} karakter).`;
    }
    if (typeof body.currentCode === "string" && body.currentCode.length > MAX_CODE_CHARS) {
      return "Kode saat ini terlalu besar untuk direvisi dengan AI.";
    }
    return null;
  }
  if (body.html !== undefined && typeof body.html !== "string") {
    return "Field 'html' tidak valid.";
  }
  if (typeof body.html === "string" && body.html.length > MAX_CODE_CHARS) {
    return "Kode HTML terlalu besar untuk dikonversi dengan AI.";
  }
  return null;
}

export async function POST(request: Request): Promise<Response> {
  let body: ApiRequest;
  try {
    body = (await request.json()) as ApiRequest;
  } catch {
    return jsonError("Body permintaan tidak valid (harus JSON).");
  }
  if (!body || typeof body !== "object" || !("mode" in body)) {
    return jsonError("Field 'mode' wajib diisi.");
  }
  if (body.mode !== "generate" && body.mode !== "refine" && body.mode !== "convert") {
    return jsonError("Mode tidak dikenal. Gunakan 'generate', 'refine', atau 'convert'.");
  }

  const requested: EngineChoice = body.engine ?? "auto";
  if (requested !== "auto" && requested !== "local" && requested !== "ai") {
    return jsonError("Engine tidak dikenal. Gunakan 'auto', 'local', atau 'ai'.");
  }

  const invalid = validateBody(body);
  if (invalid) return jsonError(invalid, 400, "INVALID_INPUT");

  try {
    /* ---------------- decide local vs. AI ---------------- */
    const needsAi =
      body.mode === "convert"
        ? requested === "ai" || (requested === "auto" && !body.spec)
        : requested !== "local";

    if (!needsAi) {
      return localResponseFor(body);
    }

    // Auto mode for generate/refine can always fall back to the local engine
    // when AI is locked, out of quota or unavailable. Convert without a spec
    // cannot be served locally, so it must surface the real reason.
    const canServeLocal = requested === "auto" && body.mode !== "convert";

    const configs = getServerAiConfigs();
    const gate = getAiGateState();
    if (configs.length === 0 || !gate.ready) {
      if (canServeLocal) return localResponseFor(body, { aiReason: "not_configured" });
      return jsonError(
        "Mode AI belum tersedia di server ini. Generator lokal tetap bisa dipakai.",
        503,
        "AI_NOT_CONFIGURED",
      );
    }

    const session = readAiSession(request);
    if (!session) {
      if (canServeLocal) return localResponseFor(body, { aiReason: "locked" });
      return jsonError(
        "Mode AI terkunci. Buka Mode AI dengan password terlebih dahulu.",
        401,
        "AI_LOCKED",
      );
    }

    const job = buildAiJob(body);
    if (job instanceof Response) return job;

    const reservation = await reserveAiQuota(session.sid, hashClientIp(getClientIp(request)));
    if (!reservation.ok) {
      if (reservation.reason === "unavailable") {
        if (canServeLocal) return localResponseFor(body, { aiReason: "unavailable" });
        return jsonError(
          "Layanan kuota AI sedang tidak dapat dihubungi. Coba lagi beberapa saat.",
          503,
          "AI_UNAVAILABLE",
        );
      }
      if (canServeLocal) {
        return localResponseFor(body, { aiReason: "quota", quotaScope: reservation.scope });
      }
      return jsonError(quotaMessage(reservation.scope), 429, "AI_QUOTA_EXCEEDED", {
        scope: reservation.scope,
      });
    }

    /* ---------------- provider failover chain ---------------- */
    const attempt = await tryAiProviders(job, configs);
    if (attempt.ok) {
      return aiResponse(job, attempt.cfg, attempt.stream);
    }

    await refundAiQuota(reservation.reservation);

    if (body.mode === "convert" && body.spec) {
      return localConvert(body, { fallback: true, aiReason: "failed" });
    }
    if (canServeLocal) {
      return localResponseFor(body, { fallback: true, aiReason: "failed" });
    }
    return jsonError(
      "Semua penyedia AI sedang gagal merespons. Coba lagi beberapa saat atau gunakan mesin lokal.",
      502,
      "AI_FAILED",
    );
  } catch (err) {
    console.error("[api/generate] unexpected error:", err);
    return jsonError(`Terjadi kesalahan saat memproses permintaan: ${errorMessage(err)}`, 500, "INTERNAL_ERROR");
  }
}
