/**
 * Direct element editing helpers shared by the preview iframe bridge and the
 * store. Preview elements are addressed with structural selectors such as
 * `html > body > section:nth-of-type(2) > h2:nth-of-type(1)` so edits survive
 * re-rendering without adding ids to the exported markup.
 */
import type { InspireElementStyle, InspireImageEdit } from "../inspire-types";
import { detectInspireBlocks, parseHtmlTree, type HtmlNode } from "./analysis";

export interface SelectorStep {
  tag: string;
  /** 1-based nth-of-type index (CSS semantics). */
  index: number;
}

const STEP_RE = /^([a-z][a-z0-9-]*)(?::nth-of-type\(([1-9]\d{0,3})\))?$/;
const SELECTOR_STEP_SPLIT = /\s*>\s*/;

export function parseElementSelector(selector: string): SelectorStep[] | null {
  if (typeof selector !== "string" || selector.length === 0 || selector.length > 600) return null;
  const parts = selector.trim().split(SELECTOR_STEP_SPLIT);
  if (parts.length < 2 || parts.length > 60) return null;
  const steps: SelectorStep[] = [];
  for (const part of parts) {
    const match = STEP_RE.exec(part);
    if (!match) return null;
    steps.push({ tag: match[1], index: match[2] ? Number(match[2]) : 1 });
  }
  return steps;
}

/** Normalize a structural selector or return null when it is not one of ours. */
export function sanitizeElementSelector(selector: string): string | null {
  const steps = parseElementSelector(selector);
  if (!steps) return null;
  return steps
    .map((step) => (step.index > 1 ? `${step.tag}:nth-of-type(${step.index})` : step.tag))
    .join(" > ");
}

/** Locate an element inside raw HTML using a structural selector path. */
export function locateHtmlElement(html: string, selector: string): HtmlNode | null {
  const steps = parseElementSelector(selector);
  if (!steps) return null;
  let parent: HtmlNode = parseHtmlTree(html);
  let found: HtmlNode | null = null;
  for (const step of steps) {
    const matches = parent.children.filter((child) => child.tag === step.tag);
    const next = matches[step.index - 1] ?? null;
    if (!next) return null;
    found = next;
    parent = next;
  }
  return found;
}

/* ------------------------------------------------------------------ */
/* Attribute helpers                                                   */
/* ------------------------------------------------------------------ */

function escapeAttr(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function unescapeAttr(value: string): string {
  return value
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Read an attribute value from an opening tag string. */
export function readTagAttribute(openingTag: string, name: string): string | null {
  const re = new RegExp(`\\s${escapeRegExp(name)}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s"'=<>\`]+))`, "i");
  const match = re.exec(openingTag);
  if (!match) return null;
  return unescapeAttr(match[1] ?? match[2] ?? match[3] ?? "");
}

/** Rewrite one attribute of an opening tag string (null removes it). */
export function setTagAttribute(openingTag: string, name: string, value: string | null): string {
  const escapedName = escapeRegExp(name);
  const paired = new RegExp(`(\\s${escapedName}\\s*=\\s*)(?:"[^"]*"|'[^']*'|[^\\s"'=<>\`]+)`, "i");
  const booleanOnly = new RegExp(`\\s${escapedName}(?=\\s|/?>)`, "i");
  if (value === null) {
    if (paired.test(openingTag)) return openingTag.replace(paired, "");
    if (booleanOnly.test(openingTag)) return openingTag.replace(booleanOnly, "");
    return openingTag;
  }
  const rendered = `${name}="${escapeAttr(value)}"`;
  if (paired.test(openingTag)) return openingTag.replace(paired, ` ${rendered}`);
  if (booleanOnly.test(openingTag)) return openingTag.replace(booleanOnly, ` ${rendered}`);
  const closeIdx = openingTag.lastIndexOf(">");
  if (closeIdx === -1) return `${openingTag} ${rendered}`;
  const beforeClose = openingTag.slice(0, closeIdx).replace(/\s+$/, "");
  return `${beforeClose} ${rendered}${openingTag.slice(closeIdx)}`;
}

function rewriteOpeningTag(html: string, node: HtmlNode, transform: (opening: string) => string): string {
  const opening = html.slice(node.start, node.openEnd);
  const next = transform(opening);
  if (next === opening) return html;
  return `${html.slice(0, node.start)}${next}${html.slice(node.openEnd)}`;
}

/* ------------------------------------------------------------------ */
/* Element style edits (Inspire semantic state -> CSS)                 */
/* ------------------------------------------------------------------ */

const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const FONT_SIZE_RE = /^(\d{1,3}(?:\.\d)?)px$/;
const FONT_WEIGHTS = new Set(["300", "400", "500", "600", "700", "800", "900", "normal", "bold"]);
const TEXT_ALIGNS = new Set(["left", "center", "right"]);

export function sanitizeElementColor(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return HEX_COLOR_RE.test(trimmed) ? trimmed.toLowerCase() : undefined;
}

export function sanitizeFontSize(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const match = FONT_SIZE_RE.exec(value.trim());
  if (!match) return undefined;
  const px = Number(match[1]);
  if (!Number.isFinite(px) || px < 6 || px > 220) return undefined;
  return `${px}px`;
}

export function sanitizeFontWeight(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().toLowerCase();
  return FONT_WEIGHTS.has(trimmed) ? trimmed : undefined;
}

export function sanitizeTextAlign(value: unknown): "left" | "center" | "right" | undefined {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim().toLowerCase();
  return TEXT_ALIGNS.has(trimmed) ? (trimmed as "left" | "center" | "right") : undefined;
}

/** Clean a style edit coming from the UI / persisted state; returns null when empty. */
export function sanitizeElementStyleEdit(edit: InspireElementStyle): InspireElementStyle | null {
  const selector = sanitizeElementSelector(edit.selector);
  if (!selector) return null;
  const clean: InspireElementStyle = {
    selector,
    tag: String(edit.tag || "").toLowerCase().slice(0, 24),
    label: String(edit.label || "").replace(/\s+/g, " ").trim().slice(0, 80),
  };
  const color = sanitizeElementColor(edit.color);
  if (color) clean.color = color;
  const background = sanitizeElementColor(edit.background);
  if (background) clean.background = background;
  const fontSize = sanitizeFontSize(edit.fontSize);
  if (fontSize) clean.fontSize = fontSize;
  const fontWeight = sanitizeFontWeight(edit.fontWeight);
  if (fontWeight) clean.fontWeight = fontWeight;
  const textAlign = sanitizeTextAlign(edit.textAlign);
  if (textAlign) clean.textAlign = textAlign;
  if (!clean.color && !clean.background && !clean.fontSize && !clean.fontWeight && !clean.textAlign) return null;
  return clean;
}

/** Merge a style patch into the existing list (same selector keeps one entry). */
export function mergeElementStyleEdit(
  edits: InspireElementStyle[] | undefined,
  patch: InspireElementStyle,
): InspireElementStyle[] {
  const current = edits ?? [];
  const index = current.findIndex((item) => item.selector === patch.selector);
  const previous = index >= 0 ? current[index] : null;
  const merged: InspireElementStyle = {
    selector: patch.selector,
    tag: patch.tag || previous?.tag || "",
    label: patch.label || previous?.label || "",
    color: patch.color ?? previous?.color,
    background: patch.background ?? previous?.background,
    fontSize: patch.fontSize ?? previous?.fontSize,
    fontWeight: patch.fontWeight ?? previous?.fontWeight,
    textAlign: patch.textAlign ?? previous?.textAlign,
  };
  const clean = sanitizeElementStyleEdit(merged);
  const rest = current.filter((item) => item.selector !== patch.selector);
  return clean ? [...rest, clean] : rest;
}

/** Generate the CSS override block appended to inspire styles. */
export function buildElementStyleCss(edits: InspireElementStyle[] | undefined): string {
  if (!edits || edits.length === 0) return "";
  const rules: string[] = [];
  for (const raw of edits) {
    const edit = sanitizeElementStyleEdit(raw);
    if (!edit) continue;
    const declarations: string[] = [];
    if (edit.color) declarations.push(`color: ${edit.color} !important;`);
    if (edit.background) declarations.push(`background-color: ${edit.background} !important;`);
    if (edit.fontSize) declarations.push(`font-size: ${edit.fontSize} !important;`);
    if (edit.fontWeight) declarations.push(`font-weight: ${edit.fontWeight} !important;`);
    if (edit.textAlign) declarations.push(`text-align: ${edit.textAlign} !important;`);
    rules.push(`${edit.selector} { ${declarations.join(" ")} }`);
  }
  return rules.join("\n");
}

/* ------------------------------------------------------------------ */
/* Image replacement                                                   */
/* ------------------------------------------------------------------ */

export function isSafeImageSrc(src: string): boolean {
  const value = src.trim();
  if (!value || value.length > 2_500_000) return false;
  if (value.startsWith("data:image/")) {
    return /^data:image\/(?:png|jpe?g|gif|webp|avif|svg\+xml);base64,[A-Za-z0-9+/=\s]+$/i.test(value);
  }
  if (/^https?:\/\//i.test(value)) return true;
  if (/^\/\/(?!\/)/.test(value)) return true;
  if (value.startsWith("/") || value.startsWith("./") || value.startsWith("../")) return !/\s/.test(value);
  return false;
}

export function sanitizeImageEdit(edit: InspireImageEdit): InspireImageEdit | null {
  const selector = sanitizeElementSelector(edit.selector);
  if (!selector) return null;
  const src = edit.src.trim();
  if (!isSafeImageSrc(src)) return null;
  const alt = typeof edit.alt === "string" ? edit.alt.replace(/\s+/g, " ").trim().slice(0, 160) : undefined;
  return {
    selector,
    tag: "img",
    src,
    ...(alt !== undefined ? { alt } : {}),
  };
}

export function mergeImageEdit(edits: InspireImageEdit[] | undefined, patch: InspireImageEdit): InspireImageEdit[] {
  const current = edits ?? [];
  const clean = sanitizeImageEdit(patch);
  const rest = current.filter((item) => item.selector !== patch.selector);
  return clean ? [...rest, clean] : rest;
}

/** Replace `src` (and drop stale srcset/sizes) for matching <img> elements. */
export function applyImageEdits(html: string, edits: InspireImageEdit[] | undefined): string {
  if (!edits || edits.length === 0) return html;
  let out = html;
  for (const raw of edits) {
    const edit = sanitizeImageEdit(raw);
    if (!edit) continue;
    const node = locateHtmlElement(out, edit.selector);
    if (!node || node.tag !== "img") continue;
    out = rewriteOpeningTag(out, node, (opening) => {
      let next = setTagAttribute(opening, "src", edit.src);
      next = setTagAttribute(next, "srcset", null);
      next = setTagAttribute(next, "sizes", null);
      if (edit.alt !== undefined) next = setTagAttribute(next, "alt", edit.alt);
      return next;
    });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Inline style edits for non-Inspire HTML versions                    */
/* ------------------------------------------------------------------ */

const MANAGED_STYLE_ATTR = "data-dvs-el-style";

function stylePropFor(key: "color" | "background" | "fontSize" | "fontWeight" | "textAlign"): string {
  switch (key) {
    case "color":
      return "color";
    case "background":
      return "background-color";
    case "fontSize":
      return "font-size";
    case "fontWeight":
      return "font-weight";
    case "textAlign":
      return "text-align";
  }
}

function parseStyleDeclarations(style: string): Map<string, string> {
  const map = new Map<string, string>();
  for (const part of style.split(";")) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const colon = trimmed.indexOf(":");
    if (colon <= 0) continue;
    const prop = trimmed.slice(0, colon).trim().toLowerCase();
    const value = trimmed.slice(colon + 1).trim();
    if (prop && value) map.set(prop, value);
  }
  return map;
}

function serializeStyleDeclarations(map: Map<string, string>): string {
  return [...map.entries()].map(([prop, value]) => `${prop}: ${value}`).join("; ");
}

/**
 * Inline-style element edits for non-Inspire versions (the HTML itself is the
 * source of truth there). Returns updated HTML; `reset` removes only the
 * properties previously managed by the toolbar.
 */
export function editHtmlElementStyle(
  html: string,
  edit: InspireElementStyle,
  mode: "merge" | "reset" = "merge",
): { html: string; changed: boolean } {
  const selector = sanitizeElementSelector(edit.selector);
  if (!selector) return { html, changed: false };
  const node = locateHtmlElement(html, selector);
  if (!node || node.tag === "html" || node.tag === "body" || node.tag === "head") return { html, changed: false };

  let changed = false;
  const next = rewriteOpeningTag(html, node, (opening) => {
    const managed = new Set(
      (readTagAttribute(opening, MANAGED_STYLE_ATTR) ?? "")
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean),
    );
    const declarations = parseStyleDeclarations(readTagAttribute(opening, "style") ?? "");
    let touched = false;

    if (mode === "merge") {
      const clean = sanitizeElementStyleEdit(edit);
      if (!clean) return opening;
      const pairs: [
        "color" | "background" | "fontSize" | "fontWeight" | "textAlign",
        string | undefined,
      ][] = [
        ["color", clean.color],
        ["background", clean.background],
        ["fontSize", clean.fontSize],
        ["fontWeight", clean.fontWeight],
        ["textAlign", clean.textAlign],
      ];
      for (const [key, value] of pairs) {
        if (!value) continue;
        const prop = stylePropFor(key);
        if (!declarations.has(prop) || declarations.get(prop) !== `${value} !important`) touched = true;
        declarations.set(prop, `${value} !important`);
        managed.add(prop);
      }
    } else {
      for (const prop of managed) {
        if (declarations.delete(prop)) touched = true;
      }
      if (managed.size > 0) touched = true;
      managed.clear();
    }

    if (!touched) return opening;
    let nextOpening = opening;
    if (declarations.size > 0) nextOpening = setTagAttribute(nextOpening, "style", serializeStyleDeclarations(declarations));
    else nextOpening = setTagAttribute(nextOpening, "style", null);
    nextOpening =
      managed.size > 0
        ? setTagAttribute(nextOpening, MANAGED_STYLE_ATTR, [...managed].join(","))
        : setTagAttribute(nextOpening, MANAGED_STYLE_ATTR, null);
    changed = true;
    return nextOpening;
  });
  return { html: changed ? next : html, changed };
}

/* ------------------------------------------------------------------ */
/* Section (block) operations for plain HTML                           */
/* ------------------------------------------------------------------ */

export interface HtmlBlockResult {
  html: string;
  changed: boolean;
}

export type HtmlBlockAction = "move-up" | "move-down" | "duplicate" | "delete";

/** Reorder, duplicate or remove a detected top-level section in plain HTML. */
export function operateHtmlBlock(html: string, key: string, action: HtmlBlockAction): HtmlBlockResult {
  const blocks = detectInspireBlocks(html).slice().sort((a, b) => a.start - b.start);
  const index = blocks.findIndex((block) => block.key === key);
  if (index < 0) return { html, changed: false };
  const block = blocks[index];

  if (action === "delete") {
    return { html: `${html.slice(0, block.start)}${html.slice(block.end)}`, changed: true };
  }

  if (action === "duplicate") {
    const slice = html.slice(block.start, block.end);
    return { html: `${html.slice(0, block.end)}\n${slice}${html.slice(block.end)}`, changed: true };
  }

  if (action === "move-up") {
    const prev = blocks[index - 1];
    if (!prev) return { html, changed: false };
    const prevSlice = html.slice(prev.start, prev.end);
    const curSlice = html.slice(block.start, block.end);
    const gap = html.slice(prev.end, block.start);
    return {
      html: `${html.slice(0, prev.start)}${curSlice}${gap}${prevSlice}${html.slice(block.end)}`,
      changed: true,
    };
  }

  const next = blocks[index + 1];
  if (!next) return { html, changed: false };
  const curSlice = html.slice(block.start, block.end);
  const nextSlice = html.slice(next.start, next.end);
  const gap = html.slice(block.end, next.start);
  return {
    html: `${html.slice(0, block.start)}${nextSlice}${gap}${curSlice}${html.slice(next.end)}`,
    changed: true,
  };
}

/** Find the end offset (just after `>`) of the opening tag that starts at `start`. */
export function findOpeningTagEnd(html: string, start: number): number {
  if (html[start] !== "<") return -1;
  let quote: string | null = null;
  for (let i = start + 1; i < html.length; i++) {
    const ch = html[i];
    if (quote) {
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ">") {
      return i + 1;
    }
  }
  return -1;
}

/** Remove preview-only section/added markers before saving a plain HTML version. */
export function stripPreviewMarkers(html: string): string {
  return html
    .replace(/\sdata-devinspo-block\s*=\s*"[^"]*"/gi, "")
    .replace(/\sdata-devinspo-clone\s*=\s*"[^"]*"/gi, "")
    .replace(/\sdata-inspire-added\s*=\s*"[^"]*"/gi, "")
    .replace(/\sdata-inspire-id\s*=\s*"[^"]*"/gi, "");
}

/** Inject preview-only block markers so the iframe bridge can target sections. */
export function annotatePreviewSections(html: string): string {
  if (!html) return html;
  if (/\sdata-devinspo-block\s*=/.test(html)) return html;
  const blocks = detectInspireBlocks(html);
  if (blocks.length === 0) return html;
  let out = html;
  for (const block of blocks.slice().reverse()) {
    const openEnd = findOpeningTagEnd(out, block.start);
    if (openEnd === -1) continue;
    const opening = out.slice(block.start, openEnd);
    if (/\sdata-devinspo-(?:block|clone)\s*=/.test(opening)) continue;
    const nextOpening = setTagAttribute(opening, "data-devinspo-block", block.key);
    out = `${out.slice(0, block.start)}${nextOpening}${out.slice(openEnd)}`;
  }
  return out;
}
