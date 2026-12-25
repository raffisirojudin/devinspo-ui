import type { OutputFormat } from "./types";

type PrismModule = typeof import("prismjs");

let prismPromise: Promise<PrismModule> | null = null;

async function getPrism(): Promise<PrismModule> {
  if (!prismPromise) {
    prismPromise = (async () => {
      const mod = (await import("prismjs")) as unknown as PrismModule & { default?: PrismModule };
      // Order matters: components extend grammars that must already be registered.
      await import("prismjs/components/prism-clike");
      await import("prismjs/components/prism-javascript");
      await import("prismjs/components/prism-css");
      await import("prismjs/components/prism-markup");
      await import("prismjs/components/prism-jsx");
      return mod.default ?? mod;
    })();
  }
  return prismPromise;
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function highlightCode(code: string, format: OutputFormat): Promise<string> {
  // Keep the UI snappy for unusually large outputs.
  if (code.length > 300_000) return escapeHtml(code);
  const Prism = await getPrism();
  const language = format === "jsx" ? "jsx" : "markup";
  const grammar = Prism.languages[language];
  if (!grammar) return escapeHtml(code);
  try {
    return Prism.highlight(code, grammar, language);
  } catch {
    return escapeHtml(code);
  }
}
