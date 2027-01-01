/**
 * Deterministic rendering pipeline for Mode Inspirasi: combines the imported
 * base HTML with visual controls (tone, geometry, fonts), hidden/added
 * sections and inline text edits, then returns the final self-contained HTML.
 */
import { clamp, hexToRgb, hslToHex, normalizeHex, rgbToHsl } from "../colors";
import {
  INSPIRE_FONTS,
  INSPIRE_GEOMETRIES,
  INSPIRE_TONES,
  type InspireAnalysis,
  type InspireBlockClone,
  type InspireElementEdit,
  type InspireElementTarget,
  type InspireFontPreset,
  type InspireState,
  type InspireTextEdit,
  type InspireTweaks,
} from "../inspire-types";
import {
  CHROMATIC_FAMILIES,
  FAMILY_HUES,
  analyzeInspireSource,
  circularHueDistance,
  collapseText,
  decodeEntities,
  detectInspireBlocks,
  nearestFamily,
  parseHtmlTree,
  stripTags,
  type DetectedBlock,
  type HtmlNode,
} from "./analysis";
import {
  applyImageEdits,
  buildElementStyleCss,
  findOpeningTagEnd,
  setTagAttribute,
} from "./element-edits";
import { buildAddedSection } from "./sections";

const MARKER = "<!--DEVINSPO_ADDED-->";

/* ------------------------------------------------------------------ */
/* Effective colors                                                    */
/* ------------------------------------------------------------------ */

export function effectiveInspireColors(
  state: InspireState,
  analysis?: InspireAnalysis,
): { primary: string; accent: string } {
  if (state.tone === "custom") {
    return {
      primary: normalizeHex(state.customPrimary) ?? "#6366f1",
      accent: normalizeHex(state.customAccent) ?? "#f59e0b",
    };
  }
  if (state.tone !== "original") {
    const tone = INSPIRE_TONES.find((item) => item.id === state.tone);
    if (tone) return { primary: tone.primary, accent: tone.accent };
  }
  const info = analysis ?? analyzeInspireSource(state.baseHtml, state.sourceName);
  return { primary: info.primary, accent: info.accent };
}

/* ------------------------------------------------------------------ */
/* Skeleton (hide sections + added marker)                             */
/* ------------------------------------------------------------------ */

function insertBeforeBodyClose(html: string, snippet: string): string {
  const lower = html.toLowerCase();
  const idx = lower.lastIndexOf("</body>");
  if (idx === -1) return `${html}\n${snippet}`;
  return `${html.slice(0, idx)}${snippet}\n${html.slice(idx)}`;
}

function insertBeforeHeadClose(html: string, snippet: string): string {
  const lower = html.toLowerCase();
  const idx = lower.indexOf("</head>");
  if (idx !== -1) return `${html.slice(0, idx)}${snippet}${html.slice(idx)}`;
  const bodyIdx = lower.lastIndexOf("</body>");
  if (bodyIdx !== -1) return `${html.slice(0, bodyIdx)}${snippet}${html.slice(bodyIdx)}`;
  return `${html}\n${snippet}`;
}

interface SkeletonEntry {
  token: string;
  block: DetectedBlock;
  clone?: InspireBlockClone;
}

function buildBlockSequence(
  blocks: DetectedBlock[],
  clones: InspireBlockClone[],
  order: string[] | undefined,
): SkeletonEntry[] {
  const blockMap = new Map(blocks.map((block) => [block.key, block]));
  const cloneMap = new Map(clones.map((clone) => [`clone:${clone.id}`, clone]));
  const seenBlocks = new Set<string>();
  const seenClones = new Set<string>();
  const sequence: SkeletonEntry[] = [];
  const push = (token: string): void => {
    if (token.startsWith("clone:")) {
      const clone = cloneMap.get(token);
      if (!clone || seenClones.has(clone.id)) return;
      const source = blockMap.get(clone.sourceKey);
      if (!source) return;
      seenClones.add(clone.id);
      sequence.push({ token, block: source, clone });
      return;
    }
    const block = blockMap.get(token);
    if (!block || seenBlocks.has(token)) return;
    seenBlocks.add(token);
    sequence.push({ token, block });
  };
  for (const token of order ?? []) push(token);
  for (const block of blocks) push(block.key);
  for (const clone of clones) push(`clone:${clone.id}`);
  return sequence;
}

/** Ordered block tokens (source keys + `clone:<id>`) for section operations. */
export function resolveBlockTokens(
  blocks: DetectedBlock[],
  clones: InspireBlockClone[] = [],
  order?: string[],
): string[] {
  return buildBlockSequence(blocks.slice().sort((a, b) => a.start - b.start), clones, order).map((entry) => entry.token);
}

function markBlockSlice(slice: string, token: string): string {
  if (!slice.startsWith("<")) return slice;
  const openEnd = findOpeningTagEnd(slice, 0);
  if (openEnd === -1) return slice;
  const opening = slice.slice(0, openEnd);
  return `${setTagAttribute(opening, "data-devinspo-block", token)}${slice.slice(openEnd)}`;
}

function buildSkeleton(
  base: string,
  blocks: DetectedBlock[],
  hidden: Set<string>,
  footerKey: string | null,
  clones: InspireBlockClone[] = [],
  order?: string[],
  annotate = false,
): string {
  const sorted = blocks.slice().sort((a, b) => a.start - b.start);
  const sequence = buildBlockSequence(sorted, clones, order);
  const slots: SkeletonEntry[][] = sorted.map(() => []);
  if (sorted.length > 0) {
    sequence.forEach((entry, index) => {
      slots[Math.min(index, sorted.length - 1)].push(entry);
    });
  }

  let out = "";
  let last = 0;
  let marked = false;
  for (let index = 0; index < sorted.length; index++) {
    const placeholder = sorted[index];
    if (placeholder.start < last) continue;
    out += base.slice(last, placeholder.start);
    const pieces: string[] = [];
    for (const entry of slots[index]) {
      if (hidden.has(entry.block.key)) continue;
      if (!marked && footerKey && entry.token === footerKey) {
        pieces.push(MARKER);
        marked = true;
      }
      const slice = base.slice(entry.block.start, entry.block.end);
      pieces.push(annotate ? markBlockSlice(slice, entry.token) : slice);
    }
    out += pieces.join("\n");
    last = placeholder.end;
  }
  out += base.slice(last);
  if (!marked) out = insertBeforeBodyClose(out, MARKER);
  return out;
}

/* ------------------------------------------------------------------ */
/* Tone / color remapping                                              */
/* ------------------------------------------------------------------ */

function remapClassValue(value: string, mapping: Record<string, string>): string {
  const re = new RegExp(
    `\\b(bg|text|border|from|via|to|ring|ring-offset|shadow|fill|stroke|outline|decoration|divide|placeholder|accent|caret|gradient)-(${CHROMATIC_FAMILIES.join("|")})-(\\d{2,3})(\\/\\d+)?\\b`,
    "g",
  );
  return value.replace(re, (_match, utility: string, family: string, shade: string, alpha?: string) => {
    const next = mapping[family] ?? family;
    return `${utility}-${next}-${shade}${alpha ?? ""}`;
  });
}

function buildFamilyMap(
  sourcePrimary: string | null,
  sourceAccent: string | null,
  targetPrimary: string,
  targetAccent: string,
): Record<string, string> {
  const map: Record<string, string> = {};
  const pHue = sourcePrimary ? FAMILY_HUES[sourcePrimary] : 0;
  const aHue = sourceAccent ? FAMILY_HUES[sourceAccent] : null;
  for (const family of CHROMATIC_FAMILIES) {
    let target = family;
    if (family === sourcePrimary) target = targetPrimary;
    else if (family === sourceAccent) target = targetAccent;
    else if (family === targetPrimary || family === targetAccent) target = family;
    else if (aHue !== null && circularHueDistance(FAMILY_HUES[family], aHue) < circularHueDistance(FAMILY_HUES[family], pHue)) {
      target = targetAccent;
    } else {
      target = targetPrimary;
    }
    map[family] = target;
  }
  return map;
}

function shiftHexColors(
  html: string,
  args: {
    targetPrimaryHue: number;
    targetAccentHue: number;
    refPrimaryHue: number;
    refAccentHue: number;
    mono: boolean;
  },
): string {
  return html.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g, (match, digits: string, offset: number, whole: string) => {
    if (whole[offset - 1] === "&") return match;
    const expanded = digits.length === 3 ? digits.split("").map((c) => c + c).join("") : digits;
    const normalized = normalizeHex(expanded);
    if (!normalized) return match;
    const hsl = rgbToHsl(hexToRgb(normalized));
    if (hsl.s < 16 || hsl.l < 5 || hsl.l > 96) return match;

    if (args.mono) {
      return hslToHex({ h: hsl.h, s: Math.min(hsl.s, 8), l: hsl.l });
    }

    const distP = circularHueDistance(hsl.h, args.refPrimaryHue);
    const distA = circularHueDistance(hsl.h, args.refAccentHue);
    const useAccent = distA < distP;
    const refHue = useAccent ? args.refAccentHue : args.refPrimaryHue;
    const targetHue = useAccent ? args.targetAccentHue : args.targetPrimaryHue;
    const delta = ((hsl.h - refHue + 540) % 360) - 180;
    const nextHue = targetHue + delta * 0.25;
    return hslToHex({
      h: nextHue,
      s: clamp(Math.max(hsl.s, 32), 0, 96),
      l: clamp(hsl.l, 6, 95),
    });
  });
}

function applyTone(
  html: string,
  state: InspireState,
  analysis: InspireAnalysis,
  colors: { primary: string; accent: string },
): string {
  const targetPrimaryFamily = nearestFamily(colors.primary);
  const targetAccentFamily = nearestFamily(colors.accent);
  const sourcePrimary = analysis.colorFamilies[0] ?? null;
  const sourceAccent = analysis.colorFamilies.find((family) => family !== sourcePrimary) ?? null;

  const map = buildFamilyMap(sourcePrimary, sourceAccent, targetPrimaryFamily, targetAccentFamily);

  let out = html;
  if (sourcePrimary) {
    out = out.replace(/(\bclass\s*=\s*)(["'])([\s\S]*?)\2/gi, (match, pre: string, quote: string, value: string) => {
      const nextValue = remapClassValue(value, map);
      if (nextValue === value) return match;
      return `${pre}${quote}${nextValue}${quote}`;
    });
  }

  const refPrimaryHue = rgbToHsl(hexToRgb(analysis.primary)).h;
  const refAccentHue = rgbToHsl(hexToRgb(analysis.accent)).h;
  const targetPrimaryHue = rgbToHsl(hexToRgb(colors.primary)).h;
  const targetAccentHue = rgbToHsl(hexToRgb(colors.accent)).h;
  const mono = state.tone === "mono" || (targetPrimaryFamily === "zinc" && targetAccentFamily === "zinc");
  return shiftHexColors(out, {
    targetPrimaryHue,
    targetAccentHue,
    refPrimaryHue,
    refAccentHue,
    mono,
  });
}

/* ------------------------------------------------------------------ */
/* Geometry + typography CSS                                           */
/* ------------------------------------------------------------------ */

function geometryCss(geometry: InspireState["geometry"], isDark: boolean): string {
  if (geometry === "original") return "";
  const preset = INSPIRE_GEOMETRIES.find((item) => item.id === geometry);
  if (!preset) return "";
  const radius = preset.radius;
  const ink = isDark ? "#fafafa" : "#0a0a0a";
  const buttonRadius = preset.buttonRadius === "pill" ? "9999px" : `${preset.buttonRadius}px`;
  const lines: string[] = [];

  lines.push(
    `[class*="rounded-lg"], [class*="rounded-xl"], [class*="rounded-2xl"], [class*="rounded-3xl"], [class*="rounded-["], [class~="rounded"] { border-radius: ${radius}px !important; }`,
  );
  lines.push(
    `button, [role="button"], input:not([type="checkbox"]):not([type="radio"]):not([type="range"]), textarea, select, a[class*="rounded"] { border-radius: ${buttonRadius} !important; }`,
  );
  if (geometry === "brutal") {
    lines.push(
      `[class*="rounded-xl"], [class*="rounded-2xl"], [class*="rounded-3xl"], article { border: 2px solid ${ink} !important; box-shadow: 6px 6px 0 0 ${ink} !important; }`,
    );
    lines.push(
      `button, a[class*="rounded"], input, textarea, select, [role="button"] { border: 2px solid ${ink} !important; box-shadow: 3px 3px 0 0 ${ink} !important; }`,
    );
  }
  return lines.join("\n");
}

function fontLink(font: InspireFontPreset): string {
  const families = font.google
    .map((entry) => `family=${encodeURIComponent(entry.family).replace(/%20/g, "+")}:wght@${entry.weights}`)
    .join("&");
  const href = `https://fonts.googleapis.com/css2?${families}&display=swap`;
  return `<link rel="stylesheet" href="${href}" data-devinspo-font="1" />\n`;
}

function fontCss(font: InspireFontPreset): string {
  const serifHeading = /playfair|serif|dm serif|editorial/i.test(font.heading);
  const headingStack = serifHeading
    ? "Georgia, 'Times New Roman', serif"
    : "ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";
  return [
    `body, body * { font-family: '${font.body}', ui-sans-serif, system-ui, sans-serif !important; }`,
    `h1, h2, h3, h4, h5, h6, .font-display, .font-serif, .font-heading { font-family: '${font.heading}', ${headingStack} !important; }`,
    `code, pre, kbd, samp, .font-mono, pre *, code * { font-family: '${font.mono}', ui-monospace, SFMono-Regular, Menlo, monospace !important; }`,
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* Text edits                                                          */
/* ------------------------------------------------------------------ */

function escapeText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Replace text content outside script/style.
 * - Default: replace text nodes whose whole trimmed content equals `from`.
 * - `partial: true`: replace every case-insensitive occurrence of `from`
 *   inside any text node (e.g. "Mulai" inside "Mulai gratis 14 hari").
 */
export function replaceTextNode(html: string, from: string, to: string, partial = false): { html: string; count: number } {
  const target = from.trim();
  const replacement = to.trim();
  if (!target || target === replacement) return { html, count: 0 };
  let count = 0;
  const matcher = partial ? new RegExp(escapeRegExp(target), "gi") : null;
  const next = html.replace(
    /(<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>)|>([^<]+)</gi,
    (match, protectedPart: string | undefined, text: string | undefined) => {
      if (protectedPart || text === undefined) return match;
      const decoded = decodeEntities(text);
      if (matcher) {
        matcher.lastIndex = 0;
        if (!matcher.test(decoded)) return match;
        matcher.lastIndex = 0;
        const occurrences = (decoded.match(matcher) ?? []).length;
        const replaced = decoded.replace(matcher, () => to);
        if (replaced === decoded) return match;
        count += occurrences;
        const lead = /^\s*/.exec(text)?.[0] ?? "";
        const trail = /\s*$/.exec(text)?.[0] ?? "";
        return `>${lead}${escapeText(replaced.trim())}${trail}<`;
      }
      if (decoded.trim() !== target) return match;
      count += 1;
      const lead = /^\s*/.exec(text)?.[0] ?? "";
      const trail = /\s*$/.exec(text)?.[0] ?? "";
      return `>${lead}${escapeText(to)}${trail}<`;
    },
  );
  return { html: count > 0 ? next : html, count };
}

export function applyTextEdits(html: string, edits: InspireTextEdit[]): string {
  let out = html;
  for (const edit of edits) {
    if (!edit.from.trim() || edit.from.trim() === edit.to.trim()) continue;
    const result = replaceTextNode(out, edit.from, edit.to, Boolean(edit.partial));
    if (result.count > 0) out = result.html;
  }
  return out;
}

/** Add or extend a text edit (collapses chains like A -> B -> C). */
export function addInspireTextEdit(
  edits: InspireTextEdit[],
  from: string,
  to: string,
  partial = false,
): InspireTextEdit[] {
  const source = from.trim();
  const target = to.trim();
  if (!source || source === target) return edits;

  if (!partial) {
    const index = edits.findIndex((edit) => !edit.partial && (edit.from === source || edit.to === source));
    if (index >= 0) {
      const existing = edits[index];
      if (existing.from === target) {
        return [...edits.slice(0, index), ...edits.slice(index + 1)];
      }
      const next = edits.slice();
      next[index] = { from: existing.from, to: target };
      return next;
    }
    return [...edits, { from: source, to: target }];
  }

  const lowered = source.toLowerCase();
  const loweredTarget = target.toLowerCase();
  const index = edits.findIndex((edit) => edit.partial && edit.from.toLowerCase() === lowered);
  if (index >= 0) {
    const existing = edits[index];
    if (existing.to.toLowerCase() === loweredTarget) return edits;
    if (existing.from.toLowerCase() === loweredTarget) {
      return [...edits.slice(0, index), ...edits.slice(index + 1)];
    }
    const next = edits.slice();
    next[index] = { ...existing, to: target };
    return next;
  }
  return [...edits, { from: source, to: target, partial: true }];
}

/* ------------------------------------------------------------------ */
/* Semantic element edits (hero title, lead paragraph, main CTA)       */
/* ------------------------------------------------------------------ */

export interface InspireElementLocation {
  /** Start index of the element's inner content. */
  start: number;
  /** End index of the element's inner content. */
  end: number;
  /** Current plain-text content. */
  text: string;
}

function walkNodes(node: HtmlNode, visit: (node: HtmlNode) => void): void {
  for (const child of node.children) {
    visit(child);
    walkNodes(child, visit);
  }
}

function elementLocation(fragment: string, node: HtmlNode): InspireElementLocation {
  return {
    start: node.openEnd,
    end: node.closeStart,
    text: collapseText(decodeEntities(stripTags(fragment.slice(node.openEnd, node.closeStart)))),
  };
}

function locateInFragment(fragment: string, target: InspireElementTarget): InspireElementLocation | null {
  const root = parseHtmlTree(fragment);
  const nodes: HtmlNode[] = [];
  walkNodes(root, (node) => nodes.push(node));

  if (target === "hero-title") {
    const heading = nodes.find((node) => node.tag === "h1") ?? nodes.find((node) => node.tag === "h2");
    return heading ? elementLocation(fragment, heading) : null;
  }

  if (target === "hero-lead") {
    const paragraph = nodes.find(
      (node) => node.tag === "p" && elementLocation(fragment, node).text.length > 0,
    );
    return paragraph ? elementLocation(fragment, paragraph) : null;
  }

  const candidates = nodes.filter(
    (node) => (node.tag === "a" || node.tag === "button") && elementLocation(fragment, node).text.length > 0,
  );
  const preferred =
    candidates.find((node) => /\b(bg-[a-z0-9#\[]|btn-primary|button-primary)/i.test(node.attrs)) ?? candidates[0];
  return preferred ? elementLocation(fragment, preferred) : null;
}

/** Locate the inner content range of a well-known semantic element. */
export function locateInspireElement(html: string, target: InspireElementTarget): InspireElementLocation | null {
  const blocks = detectInspireBlocks(html);
  const hero = blocks.find((block) => block.kind === "hero");
  if (hero) {
    const local = locateInFragment(html.slice(hero.start, hero.end), target);
    if (local) return { ...local, start: local.start + hero.start, end: local.end + hero.start };
  }

  if (target === "hero-title") {
    return locateInFragment(html, "hero-title");
  }

  if (target === "hero-lead") {
    return hero ? null : locateInFragment(html, "hero-lead");
  }

  const cta = blocks.find((block) => block.kind === "cta");
  if (cta) {
    const local = locateInFragment(html.slice(cta.start, cta.end), "cta");
    if (local) return { ...local, start: local.start + cta.start, end: local.end + cta.start };
  }

  const root = parseHtmlTree(html);
  const nodes: HtmlNode[] = [];
  walkNodes(root, (node) => nodes.push(node));
  const preferred = nodes.find(
    (node) =>
      (node.tag === "a" || node.tag === "button") &&
      /\b(bg-[a-z0-9#\[]|btn-primary|button-primary)/i.test(node.attrs) &&
      elementLocation(html, node).text.length > 0,
  );
  return preferred ? elementLocation(html, preferred) : null;
}

export function applyElementEdits(html: string, edits: InspireElementEdit[] | undefined): string {
  if (!edits || edits.length === 0) return html;
  let out = html;
  for (const edit of edits) {
    const text = edit.text.trim();
    if (!text) continue;
    const location = locateInspireElement(out, edit.target);
    if (!location || location.text === text) continue;
    out = `${out.slice(0, location.start)}${escapeText(text)}${out.slice(location.end)}`;
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Fine-grained visual tweaks (theme, sizes, density, buttons, ...)    */
/* ------------------------------------------------------------------ */

const TEXT_SIZES = ["xs", "sm", "base", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl", "8xl", "9xl"];
const SPACING_STEPS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 16, 20, 24, 28, 32, 36, 40, 44, 48, 52, 56, 60, 64, 72, 80, 96];
const MAX_WIDTHS = ["xs", "sm", "md", "lg", "xl", "2xl", "3xl", "4xl", "5xl", "6xl", "7xl"];

function scaleDelta(scale: NonNullable<InspireTweaks["headingScale"]>): number {
  return scale === "sm" ? -1 : scale === "lg" ? 1 : 2;
}

function shiftSizeClasses(value: string, delta: number): { value: string; changed: number } {
  let changed = 0;
  const out = value.replace(
    /\b((?:[a-z0-9]+:)*)text-(xs|sm|base|lg|xl|[2-9]xl)\b/g,
    (match, prefix: string, size: string) => {
      const index = TEXT_SIZES.indexOf(size);
      if (index < 0) return match;
      const next = Math.min(TEXT_SIZES.length - 1, Math.max(0, index + delta));
      if (next === index) return match;
      changed += 1;
      return `${prefix}text-${TEXT_SIZES[next]}`;
    },
  );
  return { value: out, changed };
}

function scaleSizesByTag(html: string, scope: "heading" | "body", delta: number): { html: string; changed: number } {
  let total = 0;
  const out = html.replace(/<([a-zA-Z][a-zA-Z0-9:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g, (match, rawTag: string, attrs: string) => {
    const tag = rawTag.toLowerCase();
    if (["script", "style", "title", "meta", "link", "html", "head"].includes(tag)) return match;
    const isHeading = /^h[1-6]$/.test(tag);
    if (scope === "heading" ? !isHeading : isHeading) return match;
    const nextAttrs = attrs.replace(
      /(\bclass\s*=\s*)(["'])([\s\S]*?)\2/i,
      (classMatch: string, pre: string, quote: string, value: string) => {
        const result = shiftSizeClasses(value, delta);
        if (result.changed === 0) return classMatch;
        total += result.changed;
        return `${pre}${quote}${result.value}${quote}`;
      },
    );
    if (nextAttrs === attrs) return match;
    return `<${rawTag}${nextAttrs}>`;
  });
  return { html: out, changed: total };
}

function nearestSpacingStep(value: number): number {
  if (value <= 0.5) return 0.5;
  let best = SPACING_STEPS[0];
  let bestDiff = Infinity;
  for (const step of SPACING_STEPS) {
    const diff = Math.abs(step - value);
    if (diff < bestDiff) {
      best = step;
      bestDiff = diff;
    }
  }
  return best;
}

function rewriteClassAttributes(
  html: string,
  transform: (value: string) => { value: string; changed: number },
): { html: string; changed: number } {
  let total = 0;
  const out = html.replace(
    /(\bclass\s*=\s*)(["'])([\s\S]*?)\2/gi,
    (match, pre: string, quote: string, value: string) => {
      const result = transform(value);
      if (result.value === value) return match;
      total += result.changed;
      return `${pre}${quote}${result.value}${quote}`;
    },
  );
  return { html: out, changed: total };
}

function scaleSpacingClasses(html: string, factor: number): { html: string; changed: number } {
  return rewriteClassAttributes(html, (value) => {
    let changed = 0;
    const out = value.replace(
      /(?<![a-zA-Z0-9_-])((?:[a-z0-9]+:)*)(p|px|py|pt|pb|pl|pr|m|mx|my|mt|mb|ml|mr|gap|gap-x|gap-y|space-y|space-x)-(\d+(?:\.\d+)?)\b/g,
      (match, prefix: string, utility: string, raw: string) => {
        const n = Number(raw);
        if (!Number.isFinite(n) || n <= 0) return match;
        const next = nearestSpacingStep(n * factor);
        if (next === n) return match;
        changed += 1;
        return `${prefix}${utility}-${next}`;
      },
    );
    return { value: out, changed };
  });
}

function scaleMaxWidths(html: string, delta: number): { html: string; changed: number } {
  return rewriteClassAttributes(html, (value) => {
    let changed = 0;
    const out = value.replace(
      /(?<![a-zA-Z0-9_-])((?:[a-z0-9]+:)*)max-w-(xs|sm|md|lg|xl|[2-7]xl)\b/g,
      (match, prefix: string, size: string) => {
        const index = MAX_WIDTHS.indexOf(size);
        if (index < 0) return match;
        const next = Math.min(MAX_WIDTHS.length - 1, Math.max(0, index + delta));
        if (next === index) return match;
        changed += 1;
        return `${prefix}max-w-${MAX_WIDTHS[next]}`;
      },
    );
    return { value: out, changed };
  });
}

const BUTTON_SELECTOR =
  'button, [role="button"], input[type="submit"], input[type="button"], a[class*="rounded"], a[class*="btn"]';

function buttonTweakCss(kind: NonNullable<InspireTweaks["buttons"]>): string {
  switch (kind) {
    case "pill":
      return `${BUTTON_SELECTOR} { border-radius: 9999px !important; }`;
    case "square":
      return `${BUTTON_SELECTOR} { border-radius: 2px !important; }`;
    case "outline":
      return `${BUTTON_SELECTOR} { background-color: transparent !important; background-image: none !important; color: inherit !important; border: 1.5px solid currentColor !important; box-shadow: none !important; }`;
    case "big":
      return `${BUTTON_SELECTOR} { padding: 1rem 1.75rem !important; min-height: 3rem !important; font-size: 1.05rem !important; }`;
    case "small":
      return `${BUTTON_SELECTOR} { padding: 0.45rem 0.95rem !important; min-height: 2rem !important; font-size: 0.82rem !important; }`;
  }
}

function shadowTweakCss(kind: NonNullable<InspireTweaks["shadow"]>, sourceDark: boolean): string {
  if (kind === "none") {
    return `*, *::before, *::after { box-shadow: none !important; text-shadow: none !important; }`;
  }
  if (kind === "soft") {
    return `[class*="shadow"], article { box-shadow: 0 16px 40px -20px rgba(0, 0, 0, 0.3) !important; }`;
  }
  const ink = sourceDark ? "#fafafa" : "#0a0a0a";
  return `[class*="shadow"], article { box-shadow: 6px 6px 0 0 ${ink} !important; }`;
}

function applyTweaksToHtml(
  html: string,
  tweaks: InspireTweaks,
  sourceDark: boolean,
): { html: string; css: string[] } {
  let out = html;
  const css: string[] = [];

  if (tweaks.headingScale) {
    const result = scaleSizesByTag(out, "heading", scaleDelta(tweaks.headingScale));
    out = result.html;
    if (result.changed === 0) {
      const zoom = tweaks.headingScale === "sm" ? 0.88 : tweaks.headingScale === "lg" ? 1.15 : 1.32;
      css.push(`h1, h2, h3, h4, h5, h6 { zoom: ${zoom}; }`);
    }
  }

  if (tweaks.textScale) {
    const result = scaleSizesByTag(out, "body", scaleDelta(tweaks.textScale));
    out = result.html;
    if (result.changed === 0) {
      const pct = tweaks.textScale === "sm" ? "93%" : tweaks.textScale === "lg" ? "108%" : "116%";
      css.push(`body { font-size: ${pct}; }`);
    }
  }

  if (tweaks.density) {
    const result = scaleSpacingClasses(out, tweaks.density === "compact" ? 0.72 : 1.35);
    out = result.html;
  }

  if (tweaks.container) {
    const result = scaleMaxWidths(out, tweaks.container === "narrow" ? -1 : 1);
    out = result.html;
  }

  const headings = "h1, h2, h3, h4, h5, h6, .font-display";
  if (tweaks.uppercaseHeadings) {
    css.push(`${headings} { text-transform: uppercase !important; }`);
  }
  if (tweaks.headingWeight) {
    const weight = tweaks.headingWeight === "light" ? 300 : tweaks.headingWeight === "bold" ? 700 : 900;
    css.push(`${headings} { font-weight: ${weight} !important; }`);
  }
  if (tweaks.headingAlign) {
    css.push(`${headings} { text-align: ${tweaks.headingAlign} !important; }`);
  }
  if (tweaks.tracking) {
    const spacing = tweaks.tracking === "tight" ? "-0.025em" : "0.05em";
    css.push(`body, h1, h2, h3, h4, h5, h6 { letter-spacing: ${spacing} !important; }`);
  }
  if (tweaks.buttons) {
    css.push(buttonTweakCss(tweaks.buttons));
  }
  if (tweaks.shadow) {
    css.push(shadowTweakCss(tweaks.shadow, sourceDark));
  }
  if (tweaks.motion === "none") {
    css.push(`*, *::before, *::after { animation: none !important; transition: none !important; scroll-behavior: auto !important; }`);
  }

  const naturalDark = sourceDark;
  if (tweaks.theme && (tweaks.theme === "dark") !== naturalDark) {
    const bg = tweaks.theme === "dark" ? "#09090b" : "#ffffff";
    css.push(`html { filter: invert(1) hue-rotate(180deg); background-color: ${bg}; }`);
    css.push(
      `img, video, picture, canvas, iframe, [style*="background-image"] { filter: invert(1) hue-rotate(180deg) !important; }`,
    );
  }

  return { html: out, css };
}

/* ------------------------------------------------------------------ */
/* Render                                                              */
/* ------------------------------------------------------------------ */

export interface RenderInspireOptions {
  /**
   * When false, visual-only layers (tone, geometry, fonts) are skipped so the
   * HTML reflects only structural/text edits (used as AI editing context).
   */
  visual?: boolean;
  /**
   * When true, detected source/clone blocks get preview-only
   * `data-devinspo-block` markers so the element picker can map clicks to a
   * section. Never enable this for stored/exported HTML.
   */
  annotate?: boolean;
}

export function renderInspireHtml(state: InspireState, options: RenderInspireOptions = {}): string {
  const visual = options.visual !== false;
  const analysis = analyzeInspireSource(state.baseHtml, state.sourceName);
  const blocks = detectInspireBlocks(state.baseHtml);
  const hidden = new Set(state.hiddenSections);
  const visibleFooter = blocks.find((block) => block.kind === "footer" && !hidden.has(block.key));
  let html = buildSkeleton(
    state.baseHtml,
    blocks,
    hidden,
    visibleFooter ? visibleFooter.key : null,
    state.sectionClones,
    state.blockOrder,
    options.annotate === true,
  );
  const colors = effectiveInspireColors(state, analysis);

  if (visual && state.tone !== "original") {
    html = applyTone(html, state, analysis, colors);
  }

  html = applyElementEdits(html, state.elementEdits);

  if (state.addedSections.length > 0) {
    const lang = state.contentLang ?? "id";
    const addedHtml = state.addedSections
      .map((section) => buildAddedSection(section.kind, section.id, colors, analysis.isDark, lang))
      .join("\n");
    html = html.split(MARKER).join(addedHtml);
  } else {
    html = html.split(MARKER).join("");
  }

  html = applyImageEdits(html, state.imageEdits);

  if (state.textEdits.length > 0) {
    html = applyTextEdits(html, state.textEdits);
  }

  if (visual) {
    const tweakResult = state.tweaks ? applyTweaksToHtml(html, state.tweaks, analysis.isDark) : null;
    if (tweakResult) html = tweakResult.html;

    const font = INSPIRE_FONTS.find((item) => item.id === state.font);
    if (font && font.id !== "original" && font.google.length > 0) {
      html = insertBeforeHeadClose(html, `  ${fontLink(font)}`);
    }
    const cssParts: string[] = [];
    const geo = geometryCss(state.geometry, analysis.isDark);
    if (geo) cssParts.push(geo);
    if (font && font.id !== "original" && font.heading) cssParts.push(fontCss(font));
    if (tweakResult && tweakResult.css.length > 0) cssParts.push(...tweakResult.css);
    const elementCss = buildElementStyleCss(state.elementStyles);
    if (elementCss) cssParts.push(elementCss);
    if (cssParts.length > 0) {
      html = insertBeforeHeadClose(html, `  <style data-devinspo-inspire="1">\n${cssParts.join("\n")}\n  </style>\n`);
    }
  }

  return html;
}

/** Remove injected override tags/font links (and hidden markers) from AI output. */
export function stripInspireOverrides(html: string): string {
  return html
    .replace(/[ \t]*<link\b[^>]*\bdata-devinspo-font\b[^>]*>[ \t]*\r?\n?/gi, "")
    .replace(/[ \t]*<style\b[^>]*\bdata-devinspo-inspire\b[^>]*>[\s\S]*?<\/style\s*>[ \t]*\r?\n?/gi, "")
    .replace(/<!--\s*devinspo:hidden:[^>]*-->[ \t]*\r?\n?/gi, "")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Preview text editor bridge (postMessage, sandbox-safe)              */
/* ------------------------------------------------------------------ */

export const INSPIRE_EDITOR_MARK = "data-devinspo-text-editor";

const TEXT_EDITOR_SCRIPT = `<script ${INSPIRE_EDITOR_MARK}>
(function () {
  var HOST = 'devinspo-inspire-host';
  var SOURCE = 'devinspo-inspire';
  var SEL = 'h1,h2,h3,h4,h5,h6,p,a,button,li,span,strong,em,b,label,blockquote,figcaption,small,dt,dd,summary,td,th';
  var PICK = 'img,h1,h2,h3,h4,h5,h6,p,a,button,li,span,strong,em,b,label,blockquote,figcaption,small,dt,dd,summary,td,th,section,header,footer,article,aside,nav,figure,div';
  var editMode = false;
  var selectMode = false;
  var active = null;
  var hoverEl = null;
  var selectedEl = null;
  var style = document.createElement('style');
  style.textContent =
    'html.dvs-edit-mode, html.dvs-edit-mode body, html.dvs-edit-mode body * { cursor: text !important; }' +
    'html.dvs-select-mode, html.dvs-select-mode body, html.dvs-select-mode body * { cursor: crosshair !important; }' +
    '[data-insp-editing="1"] { outline: 2px solid #8b5cf6 !important; outline-offset: 3px !important; border-radius: 4px; background-color: rgba(139,92,246,.10) !important; }' +
    '[data-insp-selected="1"] { outline: 2px solid #38bdf8 !important; outline-offset: 3px !important; border-radius: 3px; }';
  (document.head || document.documentElement).appendChild(style);
  if (document.documentElement) document.documentElement.setAttribute('data-devinspo-editor-ready', '1');

  function normalize(value) {
    return String(value || '').replace(/\\s+/g, ' ').trim();
  }

  function blocked(node) {
    var el = node && node.nodeType === 3 ? node.parentElement : node;
    if (!el || !el.closest) return true;
    return !!el.closest('script,style,noscript,template,svg,math,textarea,select,option');
  }

  function caretAt(x, y) {
    var range = null;
    if (document.caretRangeFromPoint) {
      try { range = document.caretRangeFromPoint(x, y); } catch (err) { range = null; }
    }
    if (range && range.startContainer) {
      return { node: range.startContainer, offset: range.startOffset };
    }
    if (document.caretPositionFromPoint) {
      try {
        var pos = document.caretPositionFromPoint(x, y);
        if (pos && pos.offsetNode) return { node: pos.offsetNode, offset: pos.offset };
      } catch (err) {}
    }
    return null;
  }

  function textTargetAt(x, y, fallbackEl) {
    var hit = caretAt(x, y);
    var node = hit && hit.node ? hit.node : null;
    var offset = hit ? hit.offset : 0;
    if (node && node.nodeType !== 3) {
      var candidate = null;
      if (node.childNodes && node.childNodes.length) {
        candidate = node.childNodes[Math.min(offset, node.childNodes.length - 1)];
        while (candidate && candidate.nodeType !== 3 && candidate.firstChild) candidate = candidate.firstChild;
      }
      node = candidate && candidate.nodeType === 3 ? candidate : null;
      offset = 0;
    }
    if ((!node || node.nodeType !== 3) && fallbackEl && fallbackEl.nodeType === 1) {
      var walker = document.createTreeWalker(fallbackEl, NodeFilter.SHOW_TEXT, null);
      var first = null;
      var last = null;
      var cur;
      while ((cur = walker.nextNode())) {
        if (!normalize(cur.nodeValue)) continue;
        if (!first) first = cur;
        last = cur;
      }
      node = last || first;
      offset = node ? (node.nodeValue || '').length : 0;
    }
    return { node: node, offset: offset };
  }

  function hoverTargetAt(x, y) {
    var hit = caretAt(x, y);
    var node = hit && hit.node ? hit.node : null;
    var el = node ? (node.nodeType === 3 ? node.parentElement : node) : null;
    if (!el) return null;
    var target = el.closest(SEL) || (el !== document.body && el !== document.documentElement ? el : null);
    if (!target || blocked(target)) return null;
    return target;
  }

  function pickTargetAt(node) {
    var el = node && node.nodeType === 3 ? node.parentElement : node;
    if (!el || !el.closest) return null;
    if (el.closest('script,style,noscript,template')) return null;
    var target = el.closest(PICK) || el;
    if (target === document.documentElement || target === document.body || target === document.head) return null;
    if (blocked(target)) return null;
    return target;
  }

  function parseRgb(value) {
    var m = /^rgba?\\(\\s*(\\d+)\\s*,\\s*(\\d+)\\s*,\\s*(\\d+)(?:\\s*,\\s*([\\d.]+))?\\s*\\)$/.exec(String(value || ''));
    if (!m) return null;
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]), a: m[4] === undefined ? 1 : Number(m[4]) };
  }

  function solidColor(value) {
    var c = parseRgb(value);
    if (!c || c.a < 0.05) return '';
    function hex(n) {
      var h = Math.max(0, Math.min(255, n)).toString(16);
      return h.length < 2 ? '0' + h : h;
    }
    return '#' + hex(c.r) + hex(c.g) + hex(c.b);
  }

  function elementSelector(el) {
    var parts = [];
    var cur = el;
    while (cur && cur.nodeType === 1) {
      var tag = cur.tagName.toLowerCase();
      if (tag === 'html' || tag === 'body') {
        parts.unshift(tag);
        cur = cur.parentElement;
        continue;
      }
      var idx = 1;
      var sib = cur.previousElementSibling;
      while (sib) {
        if (sib.tagName === cur.tagName) idx++;
        sib = sib.previousElementSibling;
      }
      parts.unshift(tag + (idx > 1 ? ':nth-of-type(' + idx + ')' : ''));
      cur = cur.parentElement;
    }
    return parts.join(' > ');
  }

  function describe(el) {
    var tag = el.tagName.toLowerCase();
    var text = normalize(el.innerText || el.textContent || '').slice(0, 140);
    var labelSource = el.getAttribute('aria-label') || el.getAttribute('alt') || text || tag;
    var cs = window.getComputedStyle(el);
    var blockEl = el.closest ? el.closest('[data-devinspo-block]') : null;
    var addedEl = el.closest ? el.closest('[data-inspire-id]') : null;
    var align = cs.textAlign === 'center' || cs.textAlign === 'right' ? cs.textAlign : 'left';
    return {
      source: SOURCE,
      type: 'element-select',
      selector: elementSelector(el),
      tag: tag,
      label: normalize(labelSource).slice(0, 80),
      text: text,
      color: solidColor(cs.color),
      background: solidColor(cs.backgroundColor),
      fontSize: Math.round(parseFloat(cs.fontSize) || 16) + 'px',
      fontWeight: String(cs.fontWeight || '400'),
      textAlign: align,
      src: tag === 'img' ? (el.getAttribute('src') || '') : '',
      alt: tag === 'img' ? (el.getAttribute('alt') || '') : '',
      blockKey: blockEl ? (blockEl.getAttribute('data-devinspo-block') || '') : '',
      addedId: addedEl ? (addedEl.getAttribute('data-inspire-id') || '') : ''
    };
  }

  function clearHover() {
    if (!hoverEl) return;
    hoverEl.style.outline = '';
    hoverEl.style.outlineOffset = '';
    hoverEl.removeAttribute('data-insp-hover');
    hoverEl = null;
  }

  function applyHover(el) {
    if (hoverEl === el) return;
    clearHover();
    if (!el) return;
    hoverEl = el;
    el.setAttribute('data-insp-hover', '1');
    if (el !== selectedEl) {
      el.style.outline = selectMode ? '1.5px dashed rgba(56,189,248,.9)' : '1.5px dashed rgba(139,92,246,.8)';
      el.style.outlineOffset = '3px';
    }
  }

  document.addEventListener('mouseover', function (ev) {
    if (active) return;
    if (selectMode) {
      applyHover(pickTargetAt(ev.target));
      return;
    }
    if (!editMode) return;
    var el = hoverTargetAt(ev.clientX, ev.clientY);
    if (!el) { clearHover(); return; }
    applyHover(el);
  });
  document.addEventListener('mouseout', function (ev) {
    if (active || !hoverEl) return;
    var next = ev.relatedTarget;
    if (next && hoverEl.contains && hoverEl.contains(next)) return;
    clearHover();
  });

  function clearSelected() {
    if (!selectedEl) return;
    try { selectedEl.removeAttribute('data-insp-selected'); } catch (err) {}
    selectedEl = null;
  }

  function setSelected(el, silent) {
    clearHover();
    clearSelected();
    selectedEl = el;
    if (!el) return;
    el.setAttribute('data-insp-selected', '1');
    if (!silent) {
      try { window.parent.postMessage(describe(el), '*'); } catch (err) {}
    }
  }

  function finish(save) {
    if (!active) return;
    var rec = active;
    active = null;
    var wrapper = rec.wrapper;
    try { wrapper.removeEventListener('blur', rec.onBlur); } catch (err) {}
    var text = save ? normalize(wrapper.textContent || '') : rec.original;
    var node = rec.node;
    var container = wrapper.parentNode;
    if (container) container.replaceChild(node, wrapper);
    node.nodeValue = save ? rec.lead + text + rec.trail : rec.raw;
    if (!save || text === rec.original) return;
    try {
      window.parent.postMessage({ source: SOURCE, type: 'text-edit', original: rec.original, text: text }, '*');
    } catch (err) {}
  }

  function beginEdit(ev) {
    if (active) return false;
    var target = textTargetAt(ev.clientX, ev.clientY, ev.target);
    var node = target.node;
    if (!node || node.nodeType !== 3 || blocked(node)) return false;
    var raw = node.nodeValue || '';
    var original = normalize(raw);
    if (!original || original.length > 400) return false;
    var parent = node.parentNode;
    if (!parent) return false;
    var wrapper = document.createElement('span');
    wrapper.setAttribute('data-insp-editing', '1');
    wrapper.setAttribute('spellcheck', 'false');
    parent.insertBefore(wrapper, node);
    wrapper.appendChild(node);
    try { wrapper.contentEditable = 'plaintext-only'; } catch (err) { wrapper.contentEditable = 'true'; }
    if (!wrapper.isContentEditable) wrapper.setAttribute('contenteditable', 'true');
    var lead = (/^\\s*/.exec(raw) || [''])[0];
    var trail = (/\\s*$/.exec(raw) || [''])[0];
    var rec = { wrapper: wrapper, node: node, raw: raw, original: original, lead: lead, trail: trail, onBlur: null };
    rec.onBlur = function () { if (active === rec) finish(true); };
    wrapper.addEventListener('blur', rec.onBlur);
    active = rec;
    clearHover();
    try { wrapper.focus({ preventScroll: true }); } catch (err) { try { wrapper.focus(); } catch (err2) {} }
    try {
      var range = document.createRange();
      var max = (node.nodeValue || '').length;
      var off = Math.max(0, Math.min(max, target.offset));
      range.setStart(node, off);
      range.collapse(true);
      var sel = window.getSelection();
      if (sel) { sel.removeAllRanges(); sel.addRange(range); }
    } catch (err) {}
    return true;
  }

  document.addEventListener('keydown', function (ev) {
    if (!active) return;
    if (ev.key === 'Enter') {
      ev.preventDefault();
      ev.stopPropagation();
      finish(true);
    } else if (ev.key === 'Escape') {
      ev.preventDefault();
      ev.stopPropagation();
      finish(false);
    }
  }, true);

  document.addEventListener('paste', function (ev) {
    if (!active || !ev.clipboardData) return;
    var text = ev.clipboardData.getData('text/plain');
    if (!text) return;
    ev.preventDefault();
    text = text.replace(/\\s+/g, ' ');
    var sel = window.getSelection();
    if (!sel || !sel.rangeCount) return;
    var range = sel.getRangeAt(0);
    range.deleteContents();
    var textNode = document.createTextNode(text);
    range.insertNode(textNode);
    range.setStartAfter(textNode);
    range.collapse(true);
    sel.removeAllRanges();
    sel.addRange(range);
  }, true);

  document.addEventListener('click', function (ev) {
    if (selectMode) {
      if (active) return;
      if (ev.button !== undefined && ev.button !== 0) return;
      var target = pickTargetAt(ev.target);
      if (!target) return;
      ev.preventDefault();
      ev.stopPropagation();
      setSelected(target, false);
      return;
    }
    if (active) {
      if (ev.target === active.wrapper || (active.wrapper.contains && active.wrapper.contains(ev.target))) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      finish(true);
    }
    if (ev.button !== undefined && ev.button !== 0) return;
    if (!editMode && ev.detail < 2) return;
    if (beginEdit(ev)) {
      ev.preventDefault();
      ev.stopPropagation();
    }
  }, true);

  window.addEventListener('message', function (ev) {
    var data = ev.data;
    if (!data || data.source !== HOST) return;
    if (data.type === 'set-edit-mode') {
      editMode = !!data.active;
      if (document.documentElement) document.documentElement.classList.toggle('dvs-edit-mode', editMode);
      if (!editMode) {
        clearHover();
        if (active) finish(true);
      }
    } else if (data.type === 'set-select-mode') {
      selectMode = !!data.active;
      if (document.documentElement) document.documentElement.classList.toggle('dvs-select-mode', selectMode);
      clearHover();
      if (!selectMode) clearSelected();
    } else if (data.type === 'select-element') {
      var wanted = typeof data.selector === 'string' ? data.selector : '';
      if (!wanted || !/^[a-z0-9:()>\\s-]+$/i.test(wanted)) { clearSelected(); return; }
      var found = null;
      try { found = document.querySelector(wanted); } catch (err) { found = null; }
      if (found && found.nodeType === 1) {
        setSelected(found, true);
      } else {
        clearSelected();
        try { window.parent.postMessage({ source: SOURCE, type: 'element-missing', selector: wanted }, '*'); } catch (err) {}
      }
    } else if (data.type === 'cancel-edit') {
      finish(false);
    }
  });
})();
</script>`;

/** Inject the click/double-click text editor bridge script into preview HTML only. */
export function injectTextEditor(html: string): string {
  if (!html || html.includes(INSPIRE_EDITOR_MARK)) return html;
  const lower = html.toLowerCase();
  const idx = lower.lastIndexOf("</body>");
  if (idx === -1) return `${html}\n${TEXT_EDITOR_SCRIPT}`;
  return `${html.slice(0, idx)}${TEXT_EDITOR_SCRIPT}\n${html.slice(idx)}`;
}
