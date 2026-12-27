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
  type InspireFontPreset,
  type InspireState,
  type InspireTextEdit,
} from "../inspire-types";
import {
  CHROMATIC_FAMILIES,
  FAMILY_HUES,
  analyzeInspireSource,
  circularHueDistance,
  decodeEntities,
  detectInspireBlocks,
  nearestFamily,
  type DetectedBlock,
} from "./analysis";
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

function buildSkeleton(base: string, blocks: DetectedBlock[], hidden: Set<string>, footerKey: string | null): string {
  const sorted = blocks.slice().sort((a, b) => a.start - b.start);
  let out = "";
  let last = 0;
  let marked = false;

  for (const block of sorted) {
    if (block.start < last) continue;
    out += base.slice(last, block.start);
    if (!marked && footerKey && block.key === footerKey) {
      out += MARKER;
      marked = true;
    }
    if (!hidden.has(block.key)) out += base.slice(block.start, block.end);
    last = block.end;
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

/** Replace exact text-node content (outside script/style) and report how many nodes changed. */
export function replaceTextNode(html: string, from: string, to: string): { html: string; count: number } {
  const target = from.trim();
  if (!target || target === to.trim()) return { html, count: 0 };
  let count = 0;
  const next = html.replace(
    /(<script\b[^>]*>[\s\S]*?<\/script\s*>|<style\b[^>]*>[\s\S]*?<\/style\s*>)|>([^<]+)</gi,
    (match, protectedPart: string | undefined, text: string | undefined) => {
      if (protectedPart || text === undefined) return match;
      if (decodeEntities(text).trim() !== target) return match;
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
    if (!edit.from.trim() || !edit.to.trim() || edit.from.trim() === edit.to.trim()) continue;
    const result = replaceTextNode(out, edit.from, edit.to);
    if (result.count > 0) out = result.html;
  }
  return out;
}

/** Add or extend an inline text edit (collapses chains like A -> B -> C). */
export function addInspireTextEdit(edits: InspireTextEdit[], from: string, to: string): InspireTextEdit[] {
  const source = from.trim();
  const target = to.trim();
  if (!source || !target || source === target) return edits;
  const index = edits.findIndex((edit) => edit.from === source || edit.to === source);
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

/* ------------------------------------------------------------------ */
/* Render                                                              */
/* ------------------------------------------------------------------ */

export interface RenderInspireOptions {
  /**
   * When false, visual-only layers (tone, geometry, fonts) are skipped so the
   * HTML reflects only structural/text edits (used as AI editing context).
   */
  visual?: boolean;
}

export function renderInspireHtml(state: InspireState, options: RenderInspireOptions = {}): string {
  const visual = options.visual !== false;
  const analysis = analyzeInspireSource(state.baseHtml, state.sourceName);
  const blocks = detectInspireBlocks(state.baseHtml);
  const hidden = new Set(state.hiddenSections);
  const visibleFooter = blocks.find((block) => block.kind === "footer" && !hidden.has(block.key));
  let html = buildSkeleton(state.baseHtml, blocks, hidden, visibleFooter ? visibleFooter.key : null);
  const colors = effectiveInspireColors(state, analysis);

  if (visual && state.tone !== "original") {
    html = applyTone(html, state, analysis, colors);
  }

  if (state.addedSections.length > 0) {
    const addedHtml = state.addedSections
      .map((section) => buildAddedSection(section.kind, section.id, colors, analysis.isDark))
      .join("\n");
    html = html.split(MARKER).join(addedHtml);
  } else {
    html = html.split(MARKER).join("");
  }

  if (state.textEdits.length > 0) {
    html = applyTextEdits(html, state.textEdits);
  }

  if (visual) {
    const font = INSPIRE_FONTS.find((item) => item.id === state.font);
    if (font && font.id !== "original" && font.google.length > 0) {
      html = insertBeforeHeadClose(html, `  ${fontLink(font)}`);
    }
    const cssParts: string[] = [];
    const geo = geometryCss(state.geometry, analysis.isDark);
    if (geo) cssParts.push(geo);
    if (font && font.id !== "original" && font.heading) cssParts.push(fontCss(font));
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
  var SEL = 'h1,h2,h3,h4,h5,h6,p,a,button,li,span,strong,em,label,blockquote,figcaption,small,dt,dd,summary,td,th';
  var active = null;
  var original = '';
  var style = document.createElement('style');
  style.textContent = SEL + '{cursor:text !important}';
  (document.head || document.documentElement).appendChild(style);
  function leaf(el) {
    if (!el || !el.closest) return null;
    var target = el.closest(SEL);
    if (!target) return null;
    if (target.children.length > 0) {
      var kids = target.querySelectorAll(SEL);
      var found = null;
      for (var i = kids.length - 1; i >= 0; i--) {
        if (kids[i].children.length === 0 && (kids[i].textContent || '').trim()) { found = kids[i]; break; }
      }
      target = found;
    }
    if (!target) return null;
    if (target.closest('script,style,noscript')) return null;
    var text = (target.textContent || '').trim();
    if (!text || text.length > 500) return null;
    return target;
  }
  function clearHover() {
    var hovered = document.querySelectorAll('[data-insp-hover]');
    for (var i = 0; i < hovered.length; i++) {
      if (hovered[i] === active) continue;
      hovered[i].style.outline = '';
      hovered[i].style.outlineOffset = '';
      hovered[i].removeAttribute('data-insp-hover');
    }
  }
  document.addEventListener('mouseover', function (ev) {
    if (active) return;
    var el = leaf(ev.target);
    if (!el) return;
    el.setAttribute('data-insp-hover', '1');
    el.style.outline = '1.5px dashed rgba(139,92,246,.8)';
    el.style.outlineOffset = '3px';
  });
  document.addEventListener('mouseout', function (ev) {
    if (active) return;
    var el = ev.target && ev.target.closest ? ev.target.closest('[data-insp-hover]') : null;
    if (el && el !== active) {
      el.style.outline = '';
      el.style.outlineOffset = '';
      el.removeAttribute('data-insp-hover');
    }
  });
  function finish(save) {
    if (!active) return;
    var el = active;
    active = null;
    el.removeAttribute('contenteditable');
    el.removeAttribute('data-insp-editing');
    el.style.outline = '';
    el.style.outlineOffset = '';
    el.style.cursor = '';
    var text = (el.innerText || el.textContent || '').replace(/\\s+/g, ' ').trim();
    if (!save || !text) { el.textContent = original; return; }
    if (text === original) return;
    try {
      parent.postMessage({ source: 'devinspo-inspire', type: 'text-edit', original: original, text: text }, '*');
    } catch (err) {}
  }
  document.addEventListener('keydown', function (ev) {
    if (!active) return;
    if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); active.blur(); }
    else if (ev.key === 'Escape') { ev.preventDefault(); finish(false); }
  });
  document.addEventListener('click', function (ev) {
    if (active) {
      if (ev.target === active || (active.contains && active.contains(ev.target))) {
        ev.preventDefault();
        ev.stopPropagation();
        return;
      }
      finish(true);
    }
    var el = leaf(ev.target);
    if (!el) return;
    ev.preventDefault();
    ev.stopPropagation();
    clearHover();
    active = el;
    original = (el.textContent || '').trim();
    el.setAttribute('contenteditable', 'true');
    el.setAttribute('data-insp-editing', '1');
    el.removeAttribute('data-insp-hover');
    el.style.outline = '2px solid #8b5cf6';
    el.style.outlineOffset = '3px';
    el.style.cursor = 'text';
    el.addEventListener('blur', function onBlur() {
      el.removeEventListener('blur', onBlur);
      if (active === el) finish(true);
    });
    try { el.focus(); } catch (err) {}
  }, true);
  window.addEventListener('message', function (ev) {
    var data = ev.data;
    if (data && data.source === 'devinspo-inspire-host' && data.type === 'cancel-edit') finish(false);
  });
})();
</script>`;

/** Inject the click-to-edit text bridge script into preview HTML only. */
export function injectTextEditor(html: string): string {
  if (!html || html.includes(INSPIRE_EDITOR_MARK)) return html;
  const lower = html.toLowerCase();
  const idx = lower.lastIndexOf("</body>");
  if (idx === -1) return `${html}\n${TEXT_EDITOR_SCRIPT}`;
  return `${html.slice(0, idx)}${TEXT_EDITOR_SCRIPT}\n${html.slice(idx)}`;
}
