export type AiProvider = "openai" | "openai-compatible" | "gemini" | "anthropic";

export interface ServerAiConfig {
  provider: AiProvider;
  label: string;
  model: string;
  apiKey: string;
  baseUrl?: string;
  maxTokens: number;
  timeoutMs: number;
}

function providerLabel(provider: AiProvider): string {
  switch (provider) {
    case "openai":
      return "OpenAI";
    case "openai-compatible":
      return "OpenAI-compatible";
    case "gemini":
      return "Google Gemini";
    case "anthropic":
      return "Anthropic";
  }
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

function isDisabled(): boolean {
  const disable = env("DISABLE_AI").toLowerCase();
  if (["1", "true", "yes", "on"].includes(disable)) return true;
  const pref = env("AI_PROVIDER").toLowerCase();
  return ["local", "off", "none", "disabled"].includes(pref);
}

/* ------------------------------------------------------------------ */
/* Provider registry                                                   */
/* ------------------------------------------------------------------ */

function geminiConfig(): ServerAiConfig | null {
  const apiKey = env("GEMINI_API_KEY") || env("GOOGLE_API_KEY");
  if (!apiKey) return null;
  return {
    provider: "gemini",
    label: providerLabel("gemini"),
    model: env("GEMINI_MODEL") || "gemini-3.5-flash-lite",
    apiKey,
    baseUrl: env("GEMINI_BASE_URL") || undefined,
    maxTokens: envInt("GEMINI_MAX_TOKENS", 8192, 256, 65536),
    timeoutMs: envInt("AI_REQUEST_TIMEOUT_MS", 60000, 5000, 120000),
  };
}

function groqConfig(): ServerAiConfig | null {
  const apiKey = env("GROQ_API_KEY");
  if (!apiKey) return null;
  return {
    provider: "openai-compatible",
    label: "Groq",
    model: env("GROQ_MODEL") || "openai/gpt-oss-120b",
    apiKey,
    baseUrl: env("GROQ_BASE_URL") || "https://api.groq.com/openai/v1",
    maxTokens: envInt("GROQ_MAX_TOKENS", 4096, 256, 65536),
    timeoutMs: envInt("AI_REQUEST_TIMEOUT_MS", 60000, 5000, 120000),
  };
}

function openAiConfig(): ServerAiConfig | null {
  const apiKey = env("OPENAI_API_KEY");
  if (!apiKey) return null;
  const baseUrl = env("OPENAI_BASE_URL");
  return {
    provider: baseUrl ? "openai-compatible" : "openai",
    label: providerLabel(baseUrl ? "openai-compatible" : "openai"),
    model: env("OPENAI_MODEL") || "gpt-4.1-mini",
    apiKey,
    baseUrl: baseUrl || undefined,
    maxTokens: envInt("OPENAI_MAX_TOKENS", 6000, 256, 65536),
    timeoutMs: envInt("AI_REQUEST_TIMEOUT_MS", 60000, 5000, 120000),
  };
}

function anthropicConfig(): ServerAiConfig | null {
  const apiKey = env("ANTHROPIC_API_KEY");
  if (!apiKey) return null;
  return {
    provider: "anthropic",
    label: providerLabel("anthropic"),
    model: env("ANTHROPIC_MODEL") || "claude-haiku-4-5",
    apiKey,
    maxTokens: envInt("ANTHROPIC_MAX_TOKENS", 8192, 256, 65536),
    timeoutMs: envInt("AI_REQUEST_TIMEOUT_MS", 60000, 5000, 120000),
  };
}

/**
 * Resolve every configured AI provider. In `auto` mode the order is the
 * recommended failover chain: Gemini -> Groq -> OpenAI(-compatible) -> Anthropic.
 * An explicit `AI_PROVIDER` restricts the chain to that single provider.
 */
export function getServerAiConfigs(): ServerAiConfig[] {
  if (isDisabled()) return [];

  const all = [geminiConfig(), groqConfig(), openAiConfig(), anthropicConfig()].filter(
    (cfg): cfg is ServerAiConfig => cfg !== null,
  );
  const pref = env("AI_PROVIDER").toLowerCase();
  if (!pref || pref === "auto") return all;

  switch (pref) {
    case "gemini":
    case "google":
      return all.filter((cfg) => cfg.label === providerLabel("gemini"));
    case "groq":
      return all.filter((cfg) => cfg.label === "Groq");
    case "openai":
    case "openai-compatible":
    case "compatible":
    case "custom":
    case "openrouter":
    case "together":
    case "deepseek":
      return all.filter((cfg) => cfg.provider === "openai" || cfg.provider === "openai-compatible")
        .filter((cfg) => cfg.label !== "Groq");
    case "anthropic":
    case "claude":
      return all.filter((cfg) => cfg.provider === "anthropic");
    default:
      return [];
  }
}

/** First configured provider (kept for callers that only need a quick check). */
export function getServerAiConfig(): ServerAiConfig | null {
  return getServerAiConfigs()[0] ?? null;
}

/** Remove API keys from log/error strings before they are written anywhere. */
export function redactSecrets(message: string, configs: ServerAiConfig[]): string {
  let out = message;
  for (const cfg of configs) {
    if (cfg.apiKey) out = out.split(cfg.apiKey).join("[redacted]");
  }
  return out.replace(/([?&]key=)[^&\s]+/gi, "$1[redacted]");
}

/* ------------------------------------------------------------------ */
/* Streaming helpers                                                   */
/* ------------------------------------------------------------------ */

function chatCompletionsUrl(baseUrl: string | undefined): string {
  const base = (baseUrl || "https://api.openai.com/v1").replace(/\/+$/, "");
  return base.endsWith("/chat/completions") ? base : `${base}/chat/completions`;
}

async function readError(res: Response): Promise<string> {
  try {
    const text = await res.text();
    const trimmed = text.replace(/\s+/g, " ").trim();
    return trimmed.slice(0, 400);
  } catch {
    return "";
  }
}

async function providerFetch(
  cfg: ServerAiConfig,
  url: string,
  init: RequestInit,
): Promise<Response> {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(cfg.timeoutMs) });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`${cfg.label} koneksi gagal atau timeout (${detail})`);
  }
}

/** Yield `data:` payloads from a server-sent-events body, one per line. */
async function* sseData(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let newline: number;
      while ((newline = buffer.indexOf("\n")) >= 0) {
        const line = buffer.slice(0, newline).replace(/\r$/, "");
        buffer = buffer.slice(newline + 1);
        if (line.startsWith("data:")) {
          const payload = line.slice(5).trim();
          if (payload) yield payload;
        }
      }
    }
    const tail = (buffer + decoder.decode()).trim();
    if (tail.startsWith("data:")) {
      const payload = tail.slice(5).trim();
      if (payload) yield payload;
    }
  } finally {
    reader.releaseLock();
  }
}

interface OpenAiChunk {
  choices?: { delta?: { content?: string | null }; message?: { content?: string | null } }[];
  error?: { message?: string };
}

interface GeminiChunk {
  candidates?: { content?: { parts?: { text?: string }[] } }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
}

interface AnthropicEvent {
  type?: string;
  delta?: { type?: string; text?: string };
  error?: { message?: string };
}

async function* openAiStream(
  cfg: ServerAiConfig,
  system: string,
  user: string,
  temperature?: number,
): AsyncGenerator<string> {
  const res = await providerFetch(cfg, chatCompletionsUrl(cfg.baseUrl), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      stream: true,
      temperature: temperature ?? 0.7,
      max_tokens: cfg.maxTokens,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!res.ok || !res.body) {
    const detail = await readError(res);
    throw new Error(`${cfg.label} HTTP ${res.status}${detail ? `: ${detail}` : ""}`);
  }
  for await (const payload of sseData(res.body)) {
    if (payload === "[DONE]") break;
    let json: OpenAiChunk;
    try {
      json = JSON.parse(payload) as OpenAiChunk;
    } catch {
      continue;
    }
    if (json.error?.message) throw new Error(`${cfg.label}: ${json.error.message}`);
    const choice = json.choices?.[0];
    const delta = choice?.delta?.content ?? choice?.message?.content;
    if (delta) yield delta;
  }
}

async function* geminiStream(
  cfg: ServerAiConfig,
  system: string,
  user: string,
  temperature?: number,
): AsyncGenerator<string> {
  const base = (cfg.baseUrl || "https://generativelanguage.googleapis.com").replace(/\/+$/, "").replace(/\/v1beta$/, "");
  const url = `${base}/v1beta/models/${encodeURIComponent(cfg.model)}:streamGenerateContent?alt=sse&key=${encodeURIComponent(cfg.apiKey)}`;
  const generationConfig: Record<string, unknown> = {
    temperature: temperature ?? 0.7,
    maxOutputTokens: cfg.maxTokens,
  };

  const res = await providerFetch(cfg, url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: user }] }],
      generationConfig,
    }),
  });
  if (!res.ok || !res.body) {
    const detail = await readError(res);
    throw new Error(`Google Gemini HTTP ${res.status}${detail ? `: ${detail}` : ""}`);
  }
  for await (const payload of sseData(res.body)) {
    if (payload === "[DONE]") break;
    let json: GeminiChunk;
    try {
      json = JSON.parse(payload) as GeminiChunk;
    } catch {
      continue;
    }
    if (json.error?.message) throw new Error(`Google Gemini: ${json.error.message}`);
    if (json.promptFeedback?.blockReason) {
      throw new Error(`Google Gemini memblokir permintaan (${json.promptFeedback.blockReason})`);
    }
    const text = json.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    if (text) yield text;
  }
}

async function* anthropicStream(
  cfg: ServerAiConfig,
  system: string,
  user: string,
  temperature?: number,
): AsyncGenerator<string> {
  const res = await providerFetch(cfg, "https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": cfg.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: cfg.model,
      max_tokens: cfg.maxTokens,
      temperature: temperature ?? 0.7,
      stream: true,
      system,
      messages: [{ role: "user", content: user }],
    }),
  });
  if (!res.ok || !res.body) {
    const detail = await readError(res);
    throw new Error(`Anthropic HTTP ${res.status}${detail ? `: ${detail}` : ""}`);
  }
  for await (const payload of sseData(res.body)) {
    let json: AnthropicEvent;
    try {
      json = JSON.parse(payload) as AnthropicEvent;
    } catch {
      continue;
    }
    if (json.type === "error" || json.error?.message) {
      throw new Error(`Anthropic: ${json.error?.message ?? "stream error"}`);
    }
    if (json.type === "content_block_delta" && json.delta?.type === "text_delta" && json.delta.text) {
      yield json.delta.text;
    }
  }
}

function providerStream(
  cfg: ServerAiConfig,
  system: string,
  user: string,
  temperature?: number,
): AsyncGenerator<string> {
  switch (cfg.provider) {
    case "gemini":
      return geminiStream(cfg, system, user, temperature);
    case "anthropic":
      return anthropicStream(cfg, system, user, temperature);
    case "openai":
    case "openai-compatible":
    default:
      return openAiStream(cfg, system, user, temperature);
  }
}

/**
 * Start an AI completion and return a readable stream of UTF-8 text deltas.
 * The first chunk is awaited before returning so connection / auth / rate-limit
 * errors can be caught by the caller and failed over to the next provider.
 */
export async function streamAiText(
  cfg: ServerAiConfig,
  opts: { system: string; user: string; temperature?: number },
): Promise<ReadableStream<Uint8Array>> {
  const gen = providerStream(cfg, opts.system, opts.user, opts.temperature);
  const first = await gen.next();
  const encoder = new TextEncoder();

  return new ReadableStream<Uint8Array>({
    start(controller) {
      if (first.done) {
        controller.close();
      } else if (first.value) {
        controller.enqueue(encoder.encode(first.value));
      }
    },
    async pull(controller) {
      try {
        const next = await gen.next();
        if (next.done) {
          controller.close();
        } else if (next.value) {
          controller.enqueue(encoder.encode(next.value));
        }
      } catch (err) {
        try {
          await gen.return(undefined);
        } catch {
          // ignore generator cleanup errors
        }
        controller.error(err);
      }
    },
    async cancel() {
      try {
        await gen.return(undefined);
      } catch {
        // ignore generator cleanup errors
      }
    },
  });
}
