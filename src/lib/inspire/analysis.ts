/**
 * HTML parsing, section detection, color/font analysis and source
 * normalization for Mode Inspirasi. Pure string/tree heuristics so the same
 * code runs on the server and in the browser without a DOM dependency.
 */
import { deriveAccent, hexToRgb, normalizeHex, rgbToHsl } from "../colors";
import {
  INSPIRE_FONTS,
  INSPIRE_GEOMETRIES,
  INSPIRE_MAX_CHARS,
  INSPIRE_SECTION_LABELS,
  type InspireAnalysis,
  type InspireDetectedSection,
  type InspireSectionKind,
  type InspireState,
} from "../inspire-types";
import type { DesignSpec, FontMood, RadiusMood, SectionId, StyleId } from "../types";

export interface HtmlNode {
  tag: string;
  start: number;
  openEnd: number;
  closeStart: number;
  end: number;
  attrs: string;
  children: HtmlNode[];
}

export interface DetectedBlock extends InspireDetectedSection {
  start: number;
  end: number;
  tag: string;
}

const VOID_TAGS = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "param",
  "source",
  "track",
  "wbr",
]);

const RAW_TAGS = new Set(["script", "style", "title"]);

const SECTION_TAGS = new Set(["header", "nav", "section", "footer", "article", "aside"]);

const IGNORED_TAGS = new Set(["script", "style", "noscript", "svg", "template", "link", "meta", "title"]);

const NEUTRAL_FAMILIES = ["slate", "gray", "zinc", "neutral", "stone"];

export const FAMILY_HUES: Record<string, number> = {
  red: 0,
  orange: 25,
  amber: 38,
  yellow: 48,
  lime: 85,
  green: 142,
  emerald: 160,
  teal: 173,
  cyan: 188,
  sky: 200,
  blue: 217,
  indigo: 239,
  violet: 258,
  purple: 270,
  fuchsia: 292,
  pink: 330,
  rose: 350,
};

export const CHROMATIC_FAMILIES = Object.keys(FAMILY_HUES);

export const FAMILY_HEX: Record<string, string> = {
  red: "#ef4444",
  orange: "#f97316",
  amber: "#f59e0b",
  yellow: "#eab308",
  lime: "#84cc16",
  green: "#22c55e",
  emerald: "#10b981",
  teal: "#14b8a6",
  cyan: "#06b6d4",
  sky: "#0ea5e9",
  blue: "#3b82f6",
  indigo: "#6366f1",
  violet: "#8b5cf6",
  purple: "#a855f7",
  fuchsia: "#d946ef",
  pink: "#ec4899",
  rose: "#f43f5e",
};

/* ------------------------------------------------------------------ */
/* Text helpers                                                        */
/* ------------------------------------------------------------------ */

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function decodeEntities(value: string): string {
  return value
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n: string) => {
      const code = Number(n);
      return Number.isFinite(code) && code > 0 && code < 0x110000 ? String.fromCodePoint(code) : "";
    });
}

export function stripTags(html: string): string {
  return html
    .replace(/<(script|style|noscript)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, " ")
    .replace(/<[^>]+>/g, " ");
}

export function collapseText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function truncate(value: string, max: number): string {
  const clean = collapseText(value);
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trimEnd()}…`;
}

export function circularHueDistance(a: number, b: number): number {
  const diff = Math.abs(((a - b) % 360 + 360) % 360);
  return diff > 180 ? 360 - diff : diff;
}

export function nearestFamily(hex: string): string {
  const normalized = normalizeHex(hex);
  if (!normalized) return "zinc";
  const hsl = rgbToHsl(hexToRgb(normalized));
  if (hsl.s < 12) return "zinc";
  let best = "indigo";
  let bestDist = Infinity;
  for (const [family, hue] of Object.entries(FAMILY_HUES)) {
    const dist = circularHueDistance(hsl.h, hue);
    if (dist < bestDist) {
      bestDist = dist;
      best = family;
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Lightweight HTML tree                                               */
/* ------------------------------------------------------------------ */

const TAG_RE = /^<(\/?)([a-zA-Z][a-zA-Z0-9:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/;

export function parseHtmlTree(html: string): HtmlNode {
  const root: HtmlNode = {
    tag: "#root",
    start: 0,
    openEnd: 0,
    closeStart: html.length,
    end: html.length,
    attrs: "",
    children: [],
  };
  const stack: HtmlNode[] = [root];
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf("<", i);
    if (lt === -1) break;
    if (html.startsWith("<!--", lt)) {
      const end = html.indexOf("-->", lt + 4);
      i = end === -1 ? html.length : end + 3;
      continue;
    }
    if (html.startsWith("<!", lt) || html.startsWith("<?", lt)) {
      const end = html.indexOf(">", lt + 2);
      i = end === -1 ? html.length : end + 1;
      continue;
    }
    const match = TAG_RE.exec(html.slice(lt, lt + 4000));
    if (!match) {
      i = lt + 1;
      continue;
    }
    const full = match[0];
    const start = lt;
    const openEnd = lt + full.length;
    const closing = match[1] === "/";
    const tag = match[2].toLowerCase();
    const attrs = match[3] ?? "";
    const selfClose = /\/\s*$/.test(attrs);

    if (!closing && RAW_TAGS.has(tag)) {
      const closeRe = new RegExp(`</${tag}\\s*>`, "gi");
      closeRe.lastIndex = openEnd;
      const closeMatch = closeRe.exec(html);
      const rawEnd = closeMatch ? closeMatch.index + closeMatch[0].length : html.length;
      stack[stack.length - 1].children.push({
        tag,
        start,
        openEnd,
        closeStart: closeMatch ? closeMatch.index : rawEnd,
        end: rawEnd,
        attrs,
        children: [],
      });
      i = rawEnd;
      continue;
    }

    if (closing) {
      for (let s = stack.length - 1; s > 0; s--) {
        if (stack[s].tag === tag) {
          stack[s].closeStart = start;
          stack[s].end = openEnd;
          stack.length = s;
          break;
        }
      }
      i = openEnd;
      continue;
    }

    const node: HtmlNode = {
      tag,
      start,
      openEnd,
      closeStart: openEnd,
      end: openEnd,
      attrs,
      children: [],
    };
    stack[stack.length - 1].children.push(node);
    if (VOID_TAGS.has(tag) || selfClose) {
      node.end = openEnd;
    } else {
      stack.push(node);
    }
    i = openEnd;
  }
  for (const node of stack) {
    if (node.end === node.openEnd) {
      node.closeStart = html.length;
      node.end = html.length;
    }
  }
  return root;
}

export function findNode(root: HtmlNode, tag: string): HtmlNode | null {
  for (const child of root.children) {
    if (child.tag === tag) return child;
    const nested = findNode(child, tag);
    if (nested) return nested;
  }
  return null;
}

function isSectionLike(node: HtmlNode): boolean {
  if (SECTION_TAGS.has(node.tag)) return true;
  if (node.tag !== "div") return false;
  if (
    /\b(py-\d+|pt-\d+|pb-\d+|min-h-|hero|section|banner|cta|footer|pricing|testimonial|faq|features|showcase|stats|team|contact|logos?)\b/i.test(
      node.attrs,
    )
  ) {
    return true;
  }
  return node.children.some((child) => child.tag === "h1" || child.tag === "h2");
}

function hasSectionChildren(node: HtmlNode): boolean {
  return node.children.some((child) => isSectionLike(child) || child.tag === "main");
}

function collectBlocks(nodes: HtmlNode[], out: HtmlNode[]): void {
  for (const node of nodes) {
    if (IGNORED_TAGS.has(node.tag)) continue;
    if (node.tag === "main" || (node.tag === "div" && hasSectionChildren(node))) {
      const before = out.length;
      collectBlocks(node.children, out);
      if (out.length > before) continue;
      if (node.tag === "main") {
        out.push(node);
        continue;
      }
    }
    if (isSectionLike(node)) {
      out.push(node);
      continue;
    }
    collectBlocks(node.children, out);
  }
}

function firstHeading(inner: string): string {
  const match = /<h[1-3][^>]*>([\s\S]*?)<\/h[1-3]\s*>/i.exec(inner);
  if (!match) return "";
  return truncate(decodeEntities(stripTags(match[1])), 64);
}

const HEADING_RULES: [InspireSectionKind, RegExp][] = [
  ["faq", /\b(faq|pertanyaan umum|pertanyaan yang sering|frequently asked|questions?)\b/],
  ["pricing", /\b(pricing|harga|price|paket|plans?|langganan|biaya)\b/],
  ["testimonials", /\b(testimonial|testimoni|ulasan|reviews?|kata mereka|apa kata|what .* say|klien kami)\b/],
  ["team", /\b(team|tim kami|our team|meet the|speakers?|pembicara|founders?|people)\b/],
  ["logos", /\b(trusted by|dipercaya oleh|dipercaya|partners?|clients?|klien|logos?)\b/],
  ["stats", /\b(stats?|statistik|by the numbers|angka|metrics?|pengguna aktif|active users)\b/],
  ["process", /\b(process|proses|how it works|cara kerja|steps?|langkah)\b/],
  [
    "showcase",
    /\b(showcase|galeri|gallery|portfolio|portofolio|karya|products?|produk|projects?|proyek|studi kasus|case stud(y|ies))\b/,
  ],
  [
    "features",
    /\b(features?|fitur|layanan|services?|why choose|kenapa memilih|kenapa kami|keunggulan|benefits?|solusi)\b/,
  ],
  ["contact", /\b(contact|kontak|hubungi kami|kirim pesan|get in touch)\b/],
  ["cta", /\b(get started|mulai sekarang|siap membangun|siap untuk|ready to|call to action|bergabung|daftar sekarang)\b/],
];

/* Body-text rules avoid generic words (harga, langganan, tim) that often appear inside other sections. */
const TEXT_RULES: [InspireSectionKind, RegExp][] = [
  ["faq", /\b(faq|pertanyaan umum|frequently asked|pertanyaan yang sering)\b/],
  [
    "pricing",
    /\b(pricing|harga paket|paket harga|daftar harga|pilih paket|per bulan|\/bulan|\/bln|mulai dari rp)\b/,
  ],
  ["testimonials", /\b(testimonial|testimoni|ulasan|reviews?|kata mereka|apa kata|what .* say|klien kami)\b/],
  ["logos", /\b(trusted by|dipercaya oleh|dipercaya|mitra kami|partners?|logos?)\b/],
  ["stats", /\b(statistik|by the numbers|metrics?|pengguna aktif|active users|kepuasan pengguna)\b/],
  ["process", /\b(how it works|cara kerja|langkah-langkah|proses kami)\b/],
  [
    "showcase",
    /\b(showcase|galeri|gallery|portfolio|portofolio|karya kami|karya pilihan|produk|products?|projects?|proyek|studi kasus|case stud(y|ies))\b/,
  ],
  ["team", /\b(team kami|our team|meet the team|tim kami|para ahli)\b/],
  [
    "features",
    /\b(features?|fitur|layanan|services?|why choose|kenapa memilih|kenapa kami|keunggulan|benefits?|solusi)\b/,
  ],
  ["contact", /\b(contact|kontak|hubungi kami|kirim pesan|get in touch)\b/],
  [
    "cta",
    /\b(get started|mulai sekarang|siap membangun|siap untuk|ready to|call to action|bergabung|daftar sekarang|promo|penawaran|diskon)\b/,
  ],
];

function countStatNumbers(text: string): number {
  const matches = text.match(/\b\d[\d.,]*\s?(?:\+|%|x|rb|jt|juta|k)(?=\s|[.,;!?)]|$)|\b\d+\/\d+\b/gi);
  return matches?.length ?? 0;
}

function classifySection(node: HtmlNode, html: string): InspireSectionKind {
  const inner = html.slice(node.openEnd, node.closeStart);
  if (node.tag === "footer") return "footer";
  if (/<h1[\s>]/i.test(inner)) return "hero";
  if (node.tag === "header" || node.tag === "nav") return "navbar";

  const attrs = node.attrs.toLowerCase();
  const headingText = firstHeading(inner).toLowerCase();
  const text = collapseText(decodeEntities(stripTags(inner))).toLowerCase();

  /* 1. Explicit signals: section id/class/aria-label and the section headline. */
  const explicit = `${attrs} ${headingText}`;
  for (const [kind, re] of HEADING_RULES) {
    if (re.test(explicit)) return kind;
  }

  /* 2. Body-text signals with stricter patterns. */
  const body = text.slice(0, 2500);
  for (const [kind, re] of TEXT_RULES) {
    if (re.test(body)) return kind;
  }

  /* 3. Numeric heuristics: pricing (>=2 currencies) and stats (>=2 big numbers). */
  if ((text.match(/rp\s?[\d.,]+/g)?.length ?? 0) >= 2) return "pricing";
  if (countStatNumbers(text) >= 2) return "stats";
  if (/\b(siap|coba|mulai|hubungi)\b/.test(text) && text.length < 500) return "cta";
  return "unknown";
}

/** Detect the top-level page sections inside the source HTML. */
export function detectInspireBlocks(html: string): DetectedBlock[] {
  const root = parseHtmlTree(html);
  const body = findNode(root, "body");
  const container = body ?? root;
  const raw: HtmlNode[] = [];
  collectBlocks(container.children, raw);
  const sorted = raw
    .filter((node) => node.tag !== "html" && node.tag !== "head")
    .sort((a, b) => a.start - b.start);

  const seen = new Set<number>();
  const blocks: DetectedBlock[] = [];
  for (let index = 0; index < sorted.length; index++) {
    const node = sorted[index];
    if (seen.has(node.start)) continue;
    seen.add(node.start);
    const kind = classifySection(node, html);
    const inner = html.slice(node.openEnd, node.closeStart);
    const heading = firstHeading(inner);
    blocks.push({
      key: `${index}:${kind}`,
      kind,
      label: INSPIRE_SECTION_LABELS[kind],
      heading,
      start: node.start,
      end: node.end,
      tag: node.tag,
    });
  }
  return blocks;
}

export function detectInspireSections(html: string): InspireDetectedSection[] {
  return detectInspireBlocks(html).map(({ key, kind, label, heading }) => ({ key, kind, label, heading }));
}

/* ------------------------------------------------------------------ */
/* Normalization                                                       */
/* ------------------------------------------------------------------ */

export type NormalizeResult =
  | { ok: true; html: string; name: string }
  | { ok: false; error: string };

/** Clean pasted code, strip fences, validate size and wrap fragments into a full document. */
export function normalizeInspireSource(raw: string, sourceName?: string): NormalizeResult {
  let text = raw.replace(/^\uFEFF/, "").trim();
  const fenced = /^```[a-zA-Z0-9_-]*[ \t]*\n([\s\S]*?)```\s*$/.exec(text);
  if (fenced) text = fenced[1].trim();

  if (!text) return { ok: false, error: "Kode masih kosong. Tempel kode HTML terlebih dahulu." };
  if (text.length > INSPIRE_MAX_CHARS) {
    return {
      ok: false,
      error: `Kode terlalu besar (${text.length.toLocaleString("id-ID")} karakter). Maksimal ${INSPIRE_MAX_CHARS.toLocaleString("id-ID")} karakter.`,
    };
  }
  if (!/<[a-zA-Z][^>]*>/.test(text)) {
    return { ok: false, error: "Kode tidak terlihat seperti HTML. Tempel kode yang berisi tag seperti <section> atau <div>." };
  }

  // Strip meta refresh (could redirect the preview iframe) and fences' leftovers.
  text = text.replace(/<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?[^>]*>/gi, "");

  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title\s*>/i.exec(text);
  const h1Match = /<h1[^>]*>([\s\S]*?)<\/h1\s*>/i.exec(text);
  const guessedTitle =
    truncate(decodeEntities(stripTags(titleMatch?.[1] ?? "")) || decodeEntities(stripTags(h1Match?.[1] ?? "")), 70) ||
    "Desain Inspirasi";

  const hasHtml = /<html[\s>]/i.test(text);
  if (!hasHtml) {
    const looksTailwind =
      /\bclass\s*=\s*["'][^"']*\b(?:flex|grid|hidden|px-\d|py-\d|p-\d|m[trblxy]?-\d|gap-\d|text-(?:xs|sm|base|lg|xl|\d)|bg-[a-z#\[]|rounded(?:-|\b)|font-(?:bold|semibold|medium|black)|max-w-|mx-auto|w-full|items-|justify-)/i.test(
        text,
      );
    text = [
      "<!DOCTYPE html>",
      '<html lang="id">',
      "<head>",
      '  <meta charset="UTF-8" />',
      '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
      `  <title>${escapeHtml(guessedTitle)}</title>`,
      looksTailwind ? '  <script src="https://cdn.tailwindcss.com"></script>' : "",
      "  <style>",
      '    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif; }',
      "  </style>",
      "</head>",
      '<body class="bg-white text-slate-900 antialiased">',
      text,
      "</body>",
      "</html>",
      "",
    ]
      .filter((line) => line !== "")
      .join("\n");
  } else {
    if (!/<!doctype/i.test(text)) text = `<!DOCTYPE html>\n${text}`;
    if (!/<meta\b[^>]*name\s*=\s*["']?viewport/i.test(text)) {
      const headOpen = /<head\b[^>]*>/i.exec(text);
      if (headOpen) {
        const insertAt = headOpen.index + headOpen[0].length;
        text = `${text.slice(0, insertAt)}\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />${text.slice(insertAt)}`;
      }
    }
  }

  const cleanedName = (sourceName ?? "").trim().slice(0, 80);
  return { ok: true, html: text.trim(), name: cleanedName || "kode-tempelan.html" };
}

/* ------------------------------------------------------------------ */
/* Analysis                                                            */
/* ------------------------------------------------------------------ */

function collectHexCounts(html: string): Map<string, number> {
  const counts = new Map<string, number>();
  const re = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const prev = m.index > 0 ? html[m.index - 1] : "";
    if (prev === "&") continue;
    const normalized = normalizeHex(`#${m[1]}`);
    if (!normalized) continue;
    counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
  }
  return counts;
}

function detectHexVars(html: string): { primary: string | null; accent: string | null } {
  let primary: string | null = null;
  let accent: string | null = null;
  const re = /--([a-zA-Z0-9-]+)\s*:\s*(#[0-9a-fA-F]{3,8})\b/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const name = m[1].toLowerCase();
    const hex = normalizeHex(m[2].slice(0, 7));
    if (!hex) continue;
    if (!accent && /(accent|secondary|highlight)/.test(name)) accent = hex;
    else if (!primary && /(primary|brand|main|theme)/.test(name)) primary = hex;
  }
  return { primary, accent };
}

function rankFamilies(html: string): string[] {
  const counts = new Map<string, number>();
  const re = new RegExp(
    `(?:^|[^a-z-])(?:bg|text|border|from|via|to|ring|ring-offset|shadow|fill|stroke|outline|decoration|divide|placeholder|accent|caret|gradient)-(${CHROMATIC_FAMILIES.join("|")})-\\d{2,3}`,
    "g",
  );
  let m: RegExpExecArray | null;
  while ((m = re.exec(html)) !== null) {
    const family = m[1];
    counts.set(family, (counts.get(family) ?? 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]).map(([family]) => family);
}

function detectFonts(html: string): string[] {
  const found: string[] = [];
  const push = (value: string) => {
    const clean = value
      .replace(/^["']|["']$/g, "")
      .replace(/\+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean || clean.length > 42) return;
    if (/^(sans-serif|serif|monospace|cursive|system-ui|ui-|inherit|initial|var\(|sans|mono)$/i.test(clean)) return;
    if (/(sans-serif|serif|monospace|cursive|system-ui)$/i.test(clean) && clean.length > 30) return;
    if (!found.some((f) => f.toLowerCase() === clean.toLowerCase())) found.push(clean);
  };
  const googleRe = /fonts\.googleapis\.com\/css2?\?([^"'<>]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = googleRe.exec(html)) !== null) {
    const query = decodeEntities(m[1]);
    for (const part of query.split("&")) {
      const pair = part.split("=");
      if (pair[0] !== "family" || !pair[1]) continue;
      for (const family of pair[1].split("|")) {
        push(family.split(":")[0]);
      }
    }
  }
  const cssRe = /font-family\s*:\s*([^;}{]+)/gi;
  while ((m = cssRe.exec(html)) !== null) {
    const first = m[1].split(",")[0] ?? "";
    push(first);
  }
  return found.slice(0, 5);
}

function detectDark(html: string): boolean {
  let dark = 0;
  let light = 0;
  const hexCounts = collectHexCounts(html);
  for (const [hex, count] of hexCounts) {
    const hsl = rgbToHsl(hexToRgb(hex));
    if (hsl.l <= 22) dark += count;
    else if (hsl.l >= 86) light += count;
  }
  const darkClasses = html.match(/\b(?:bg|from|via|to)-(?:slate|gray|zinc|neutral|stone)-(?:800|900|950)\b|\bbg-black\b/g);
  const lightClasses = html.match(
    /\b(?:bg|from|via|to)-(?:white|slate|gray|zinc|neutral|stone)-(?:50|100|200)\b|\bbg-white\b/g,
  );
  dark += (darkClasses?.length ?? 0) * 2;
  light += (lightClasses?.length ?? 0) * 2;
  if (/\bclass\s*=\s*["'][^"']*\bdark\b[^"']*["']/i.test(html)) dark += 1;
  return dark > 0 && dark >= light;
}

/** Summarize a pasted HTML document: title, colors, families, fonts, sections. */
export function analyzeInspireSource(html: string, sourceName?: string): InspireAnalysis {
  const blocks = detectInspireBlocks(html);
  const titleMatch = /<title[^>]*>([\s\S]*?)<\/title\s*>/i.exec(html);
  const h1Match = /<h1[^>]*>([\s\S]*?)<\/h1\s*>/i.exec(html);
  const title =
    truncate(decodeEntities(stripTags(titleMatch?.[1] ?? "")), 70) ||
    truncate(decodeEntities(stripTags(h1Match?.[1] ?? "")), 70) ||
    (sourceName ? sourceName.replace(/\.[a-z0-9]+$/i, "") : "Desain Inspirasi");

  const families = rankFamilies(html);
  const vars = detectHexVars(html);
  const hexCounts = [...collectHexCounts(html).entries()];
  const chromaticHexes = hexCounts
    .filter(([hex]) => {
      const hsl = rgbToHsl(hexToRgb(hex));
      return hsl.s >= 24 && hsl.l >= 16 && hsl.l <= 86;
    })
    .sort((a, b) => b[1] - a[1])
    .map(([hex]) => hex);

  let primary = vars.primary ?? chromaticHexes[0] ?? (families[0] ? FAMILY_HEX[families[0]] : null) ?? "#6366f1";
  const primaryHsl = rgbToHsl(hexToRgb(primary));
  let accentHex = vars.accent ?? null;
  if (!accentHex) {
    const alt = chromaticHexes.find((hex) => {
      const hsl = rgbToHsl(hexToRgb(hex));
      return circularHueDistance(hsl.h, primaryHsl.h) > 28;
    });
    accentHex = alt ?? deriveAccent(primary);
  }
  primary = normalizeHex(primary) ?? "#6366f1";
  const accent = normalizeHex(accentHex) ?? deriveAccent(primary);

  return {
    title,
    primary,
    accent,
    colorFamilies: families.slice(0, 6),
    tailwind:
      /cdn\.tailwindcss\.com|tailwind\.config/i.test(html) ||
      /\bclass\s*=\s*["'][^"']*\b(?:flex|grid|hidden|px-\d|py-\d|text-(?:xs|sm|base|lg|xl|\d)|bg-[a-z#\[]|rounded(?:-|\b)|font-(?:bold|semibold|medium|black)|max-w-|mx-auto|items-|justify-)/i.test(
        html,
      ),
    fonts: detectFonts(html),
    isDark: detectDark(html),
    sections: blocks.map(({ key, kind, label, heading }) => ({ key, kind, label, heading })),
    chars: html.length,
  };
}

export { NEUTRAL_FAMILIES, INSPIRE_FONTS, INSPIRE_GEOMETRIES };

/* ------------------------------------------------------------------ */
/* Synthetic DesignSpec (for gallery/history/compatibility)            */
/* ------------------------------------------------------------------ */

const KIND_TO_SECTION: Record<InspireSectionKind, SectionId | null> = {
  navbar: "navbar",
  hero: "hero",
  logos: "logos",
  features: "features",
  process: "process",
  stats: "stats",
  showcase: "showcase",
  team: "team",
  pricing: "pricing",
  testimonials: "testimonials",
  faq: "faq",
  cta: "cta",
  contact: "cta",
  footer: "footer",
  unknown: null,
};

const SECTION_ORDER: SectionId[] = [
  "navbar",
  "hero",
  "logos",
  "features",
  "process",
  "stats",
  "showcase",
  "team",
  "pricing",
  "testimonials",
  "faq",
  "cta",
  "footer",
];

function hashString(value: string): number {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash * 31 + value.charCodeAt(i)) | 0;
  }
  return Math.abs(hash) || 1;
}

function radiusMood(id: InspireState["geometry"]): RadiusMood {
  if (id === "sharp" || id === "brutal") return "sharp";
  if (id === "round" || id === "pill") return "round";
  return "default";
}

function fontMood(id: InspireState["font"]): FontMood {
  if (id === "editorial" || id === "elegant") return "editorial";
  if (id === "tech") return "mono";
  if (id === "modern" || id === "friendly") return "modern";
  return "default";
}

export function buildInspireSpec(
  analysis: InspireAnalysis,
  options: { state?: InspireState; title?: string; colors?: { primary: string; accent: string } } = {},
): DesignSpec {
  const { state } = options;
  const hidden = new Set(state?.hiddenSections ?? []);
  const sections: SectionId[] = [];
  for (const section of analysis.sections) {
    if (hidden.has(section.key)) continue;
    const id = KIND_TO_SECTION[section.kind];
    if (id && !sections.includes(id)) sections.push(id);
  }
  for (const added of state?.addedSections ?? []) {
    const id = KIND_TO_SECTION[added.kind];
    if (id && !sections.includes(id)) sections.push(id);
  }
  const ordered = SECTION_ORDER.filter((id) => sections.includes(id));
  const finalSections = ordered.length > 0 ? ordered : (["hero", "features", "cta", "footer"] as SectionId[]);
  const primary = normalizeHex(options.colors?.primary ?? analysis.primary) ?? analysis.primary;
  const accent = normalizeHex(options.colors?.accent ?? analysis.accent) ?? analysis.accent;
  const style: StyleId = analysis.isDark ? "modern-dark" : "minimalist";
  const brandName = truncate(analysis.title.replace(/\s+[—|-]\s+.*$/, ""), 32) || "Inspirasi";
  return {
    style,
    category: "saas",
    primary,
    accent,
    paletteId: "custom",
    brandName,
    sections: finalSections,
    seed: hashString(`${analysis.title}:${analysis.chars}`),
    heroScale: 2,
    radius: state ? radiusMood(state.geometry) : "default",
    fontMood: state ? fontMood(state.font) : "default",
    headline: undefined,
    notes: "Diimpor lewat Mode Inspirasi",
  };
}
