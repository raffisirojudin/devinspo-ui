import { NextResponse } from "next/server";
import { getServerAiConfig, streamAiText, type ServerAiConfig } from "@/lib/ai";
import type { ApiRequest, ConvertRequest, EngineChoice, GenerateRequest, RefineRequest } from "@/lib/ai-types";
import { generateDesign, generateJsx, titleForDesign } from "@/lib/generator";
import { applyRefine, parsePrompt } from "@/lib/parser";
import {
  buildConvertPrompt,
  buildGeneratePrompt,
  buildRefinePrompt,
  buildSystemPrompt,
} from "@/lib/prompt";
import type { DesignSpec, OutputFormat } from "@/lib/types";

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

function jsonError(message: string, status = 400): Response {
  return NextResponse.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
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
/* Generators                                                          */
/* ------------------------------------------------------------------ */

function localGenerate(body: GenerateRequest, fallback: boolean): Response {
  const spec = parsePrompt(body.inputs, body.locked ?? {});
  const out = generateDesign(spec, { prompt: body.inputs.prompt });
  return localTextResponse(out.html, {
    "X-Engine": "local",
    "X-Format": "html",
    ...specHeader(spec),
    ...titleHeader(spec, body.inputs.prompt),
    ...(fallback ? { "X-Fallback": "1" } : {}),
  });
}

async function aiGenerate(body: GenerateRequest, cfg: ServerAiConfig): Promise<Response> {
  const spec = parsePrompt(body.inputs, body.locked ?? {});
  const title = titleForDesign(spec, { prompt: body.inputs.prompt });
  const system = buildSystemPrompt("html", "generate");
  const user = buildGeneratePrompt({ inputs: body.inputs, spec, title });
  const stream = await streamAiText(cfg, { system, user });
  return new Response(stream, {
    status: 200,
    headers: {
      ...TEXT_HEADERS,
      "X-Engine": "ai",
      "X-Provider": encode(cfg.label),
      "X-Model": encode(cfg.model),
      "X-Format": "html",
      ...specHeader(spec),
      "X-Design-Title": encode(title),
    },
  });
}

function localRefine(body: RefineRequest, fallback: boolean): Response {
  const result = applyRefine(body.spec, body.instruction);
  const spec = result.spec;
  const headers: Record<string, string> = {
    "X-Engine": "local",
    "X-Format": "html",
    "X-Refine-Reply": encode(result.reply),
    "X-Refine-Changed": result.changed ? "1" : "0",
    ...specHeader(spec),
    ...titleHeader(spec, body.inputs?.prompt ?? ""),
    ...(fallback ? { "X-Fallback": "1" } : {}),
  };
  if (!result.changed) return localTextResponse("", headers);
  const html = generateDesign(spec, { prompt: body.inputs?.prompt ?? "" }).html;
  return localTextResponse(html, headers);
}

async function aiRefine(body: RefineRequest, cfg: ServerAiConfig): Promise<Response> {
  const system = buildSystemPrompt("html", "refine");
  const user = buildRefinePrompt({ currentCode: body.currentCode, instruction: body.instruction });
  const stream = await streamAiText(cfg, { system, user });
  const brief = body.instruction.trim().replace(/\s+/g, " ");
  const short = brief.length > 64 ? `${brief.slice(0, 61)}…` : brief;
  const reply = `Revisi “${short}” sudah diterapkan ke desain. Cek hasilnya di tab Preview.`;
  return new Response(stream, {
    status: 200,
    headers: {
      ...TEXT_HEADERS,
      "X-Engine": "ai",
      "X-Provider": encode(cfg.label),
      "X-Model": encode(cfg.model),
      "X-Format": "html",
      "X-Refine-Reply": encode(reply),
      "X-Refine-Changed": "1",
      ...specHeader(body.spec),
      ...titleHeader(body.spec, body.inputs?.prompt ?? ""),
    },
  });
}

function localConvert(body: ConvertRequest, fallback: boolean): Response {
  const format: OutputFormat = "jsx";
  if (!body.spec) return jsonError("Konversi lokal membutuhkan spesifikasi desain.", 400);
  const prompt = body.prompt ?? body.inputs?.prompt ?? "";
  const jsx = generateJsx(body.spec, { prompt });
  return localTextResponse(jsx, {
    "X-Engine": "local",
    "X-Format": format,
    ...specHeader(body.spec),
    ...titleHeader(body.spec, prompt),
    ...(fallback ? { "X-Fallback": "1" } : {}),
  });
}

async function aiConvert(body: ConvertRequest, cfg: ServerAiConfig): Promise<Response> {
  if (!body.html) return jsonError("Kode HTML sumber tidak ditemukan untuk konversi AI.", 400);
  const system = buildSystemPrompt("jsx", "convert");
  const user = buildConvertPrompt({ html: body.html });
  const stream = await streamAiText(cfg, { system, user });
  return new Response(stream, {
    status: 200,
    headers: {
      ...TEXT_HEADERS,
      "X-Engine": "ai",
      "X-Provider": encode(cfg.label),
      "X-Model": encode(cfg.model),
      "X-Format": "jsx",
      ...specHeader(body.spec),
      ...titleHeader(body.spec),
    },
  });
}

/* ------------------------------------------------------------------ */
/* Route handler                                                       */
/* ------------------------------------------------------------------ */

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

  const requested: EngineChoice = body.engine ?? "auto";
  const aiConfig = requested === "local" ? null : getServerAiConfig();

  try {
    if (body.mode === "generate") {
      if (!body.inputs || typeof body.inputs.prompt !== "string") {
        return jsonError("Field 'inputs' tidak lengkap.");
      }
      if (aiConfig) {
        try {
          return await aiGenerate(body, aiConfig);
        } catch (err) {
          console.warn(`[api/generate] AI generate gagal, beralih ke mesin lokal: ${errorMessage(err)}`);
          return localGenerate(body, true);
        }
      }
      return localGenerate(body, false);
    }

    if (body.mode === "refine") {
      if (!body.spec || typeof body.instruction !== "string") {
        return jsonError("Field 'spec' dan 'instruction' wajib diisi.");
      }
      if (aiConfig) {
        try {
          return await aiRefine(body, aiConfig);
        } catch (err) {
          console.warn(`[api/generate] AI refine gagal, beralih ke mesin lokal: ${errorMessage(err)}`);
          return localRefine(body, true);
        }
      }
      return localRefine(body, false);
    }

    if (body.mode === "convert") {
      const preferAi = aiConfig !== null && (requested === "ai" || !body.spec);
      if (preferAi && aiConfig) {
        try {
          return await aiConvert(body, aiConfig);
        } catch (err) {
          console.warn(`[api/generate] AI convert gagal: ${errorMessage(err)}`);
          if (body.spec) return localConvert(body, true);
          return jsonError("Gagal mengonversi kode ke React. Coba lagi beberapa saat.", 502);
        }
      }
      if (!body.spec && !aiConfig) {
        return jsonError(
          "Konversi React untuk desain AI membutuhkan koneksi ke mesin AI. Atur API key di environment atau buat ulang desain dengan mesin lokal.",
          422,
        );
      }
      return localConvert(body, false);
    }

    return jsonError("Mode tidak dikenal. Gunakan 'generate', 'refine', atau 'convert'.");
  } catch (err) {
    console.error("[api/generate] unexpected error:", err);
    return jsonError(`Terjadi kesalahan saat memproses permintaan: ${errorMessage(err)}`, 500);
  }
}
