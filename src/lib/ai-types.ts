import type { DesignInputs, DesignSpec, Engine, OutputFormat } from "./types";
import type { LockedSelectors } from "./parser";

export type EngineChoice = "auto" | Engine;

export interface GenerateRequest {
  mode: "generate";
  engine?: EngineChoice;
  inputs: DesignInputs;
  locked?: LockedSelectors;
}

export interface RefineRequest {
  mode: "refine";
  engine?: EngineChoice;
  spec: DesignSpec;
  instruction: string;
  currentCode: string;
  inputs?: DesignInputs;
  locked?: LockedSelectors;
}

export interface ConvertRequest {
  mode: "convert";
  engine?: EngineChoice;
  format: "jsx";
  spec: DesignSpec | null;
  html?: string;
  /** Original prompt, so the local converter can reproduce brief-specific copy. */
  prompt?: string;
  inputs?: DesignInputs;
}

export type ApiRequest = GenerateRequest | RefineRequest | ConvertRequest;

/** Machine-readable error thrown for non-2xx /api responses. */
export class ApiError extends Error {
  status: number;
  code: string | null;

  constructor(message: string, status: number, code: string | null = null) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/** Response headers sent by /api/generate (all values are URL-encoded strings). */
export interface StreamMeta {
  engine: Engine;
  provider: string | null;
  model: string | null;
  format: OutputFormat;
  spec: DesignSpec | null;
  title: string | null;
  reply: string | null;
  changed: boolean;
  fallback: boolean;
  /** Why a request intended for AI was served by the local engine. */
  aiReason: string | null;
}

export function metaFromHeaders(headers: Headers): StreamMeta {
  const decode = (name: string): string | null => {
    const raw = headers.get(name);
    if (raw === null) return null;
    try {
      return decodeURIComponent(raw);
    } catch {
      return raw;
    }
  };
  const engine = headers.get("x-engine") === "ai" ? "ai" : "local";
  const format = headers.get("x-format") === "jsx" ? "jsx" : "html";
  const specRaw = decode("x-design-spec");
  let spec: DesignSpec | null = null;
  if (specRaw) {
    try {
      spec = JSON.parse(specRaw) as DesignSpec;
    } catch {
      spec = null;
    }
  }
  return {
    engine,
    provider: decode("x-provider"),
    model: decode("x-model"),
    format,
    spec,
    title: decode("x-design-title"),
    reply: decode("x-refine-reply"),
    changed: headers.get("x-refine-changed") !== "0",
    fallback: headers.get("x-fallback") === "1",
    aiReason: decode("x-ai-reason"),
  };
}
