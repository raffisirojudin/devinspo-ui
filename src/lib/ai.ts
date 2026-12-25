export type AiProvider = "openai" | "openai-compatible" | "gemini" | "anthropic";

export interface ServerAiConfig {
  provider: AiProvider;
  label: string;
  model: string;
  apiKey: string;
  baseUrl?: string;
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

function isDisabled(): boolean {
  const disable = env("DISABLE_AI").toLowerCase();
  if (["1", "true", "yes", "on"].includes(disable)) return true;
  const pref = env("AI_PROVIDER").toLowerCase();
  return ["local", "off", "none", "disabled"].includes(pref);
}

/**
 * Resolve the AI provider from environment variables. Returns null when no
 * provider is configured, in which case callers must use the local engine.
 */
export function getServerAiConfig(): ServerAiConfig | null {
  if (isDisabled()) return null;

  const openaiKey = env("OPENAI_API_KEY");
  const openaiBase = env("OPENAI_BASE_URL");
  const geminiKey = env("GEMINI_API_KEY") || env("GOOGLE_API_KEY");
  const anthropicKey = env("ANTHROPIC_API_KEY");

  const openai: ServerAiConfig | null = openaiKey
    ? {
        provider: openaiBase ? "openai-compatible" : "openai",
        label: providerLabel(openaiBase ? "openai-compatible" : "openai"),
        model: env("OPENAI_MODEL") || "gpt-4.1-mini",
        apiKey: openaiKey,
        baseUrl: openaiBase || undefined,
      }
    : null;
  const gemini: ServerAiConfig | null = geminiKey
    ? {
        provider: "gemini",
        label: providerLabel("gemini"),
        model: env("GEMINI_MODEL") || "gemini-2.5-flash",
        apiKey: geminiKey,
      }
    : null;
  const anthropic: ServerAiConfig | null = anthropicKey
    ? {
        provider: "anthropic",
        label: providerLabel("anthropic"),
        model: env("ANTHROPIC_MODEL") || "claude-haiku-4-5",
        apiKey: anthropicKey,
      }
    : null;

  const pref = env("AI_PROVIDER").toLowerCase();
  if (pref && pref !== "auto") {
    switch (pref) {
      case "openai":
        return openai;
      case "openai-compatible":
      case "compatible":
      case "custom":
      case "openrouter":
      case "groq":
      case "together":
      case "deepseek":
        return openai;
      case "gemini":
      case "google":
        return gemini;
      case "anthropic":
      case "claude":
        return anthropic;
      default:
        return null;
    }
  }

  return openai ?? gemini ?? anthropic;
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
  const res = await fetch(chatCompletionsUrl(cfg.baseUrl), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cfg.apiKey}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      stream: true,
      temperature: temperature ?? 0.7,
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
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    cfg.model,
  )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(cfg.apiKey)}`;
  const maxTokens = Number(env("GEMINI_MAX_TOKENS") || "0");
  const generationConfig: Record<string, unknown> = { temperature: temperature ?? 0.7 };
  if (Number.isFinite(maxTokens) && maxTokens > 0) generationConfig.maxOutputTokens = maxTokens;

  const res = await fetch(url, {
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
  const maxTokens = Number(env("ANTHROPIC_MAX_TOKENS") || "16000");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": cfg.apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: cfg.model,
      max_tokens: Number.isFinite(maxTokens) && maxTokens > 0 ? maxTokens : 16000,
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
 * The first chunk is awaited before returning so connection / auth errors can
 * be caught by the caller and turned into a local-engine fallback.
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
