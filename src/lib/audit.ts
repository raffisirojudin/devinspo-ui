/**
 * Local audit for generated / imported landing pages: SEO, accessibility
 * (contrast, headings, alt text, labels, small text) and performance hints.
 * Pure string/HTML analysis so it runs instantly in the browser without AI.
 */

export type AuditCategory = "seo" | "a11y" | "performance";
export type AuditStatus = "pass" | "warn" | "fail";

export interface AuditCheck {
  id: string;
  category: AuditCategory;
  label: string;
  status: AuditStatus;
  detail: string;
  fixable: boolean;
}

export interface AuditReport {
  score: number;
  grade: "A" | "B" | "C" | "D";
  checks: AuditCheck[];
  counts: { pass: number; warn: number; fail: number };
  scores: Record<AuditCategory, number>;
  summary: string;
}

export interface AuditFixResult {
  html: string;
  fixes: string[];
  changed: boolean;
}

const MIN_FONT_PX = 12;
const CONTRAST_AA = 4.5;
const CONTRAST_LARGE = 3;

/* ------------------------------------------------------------------ */
/* Color helpers                                                       */
/* ------------------------------------------------------------------ */

function normalizeHexColor(value: string): string | null {
  const raw = value.trim().toLowerCase();
  if (raw === "white") return "#ffffff";
  if (raw === "black") return "#000000";
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(raw);
  if (hex) {
    const body = hex[1];
    if (body.length === 3 || body.length === 4) {
      return `#${body
        .slice(0, 3)
        .split("")
        .map((ch) => ch + ch)
        .join("")}`;
    }
    return `#${body.slice(0, 6)}`;
  }
  const rgb = /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(raw);
  if (rgb) {
    if (rgb[4] !== undefined && Number(rgb[4]) < 0.99) return null;
    const toHex = (n: number) => Math.max(0, Math.min(255, n)).toString(16).padStart(2, "0");
    return `#${toHex(Number(rgb[1]))}${toHex(Number(rgb[2]))}${toHex(Number(rgb[3]))}`;
  }
  return null;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [parseInt(clean.slice(0, 2), 16), parseInt(clean.slice(2, 4), 16), parseInt(clean.slice(4, 6), 16)];
}

function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((channel) => {
    const c = channel / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string): number {
  const fg = normalizeHexColor(foreground);
  const bg = normalizeHexColor(background);
  if (!fg || !bg) return 21;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function readableColorOn(background: string): string {
  const white = contrastRatio("#ffffff", background);
  const dark = contrastRatio("#111827", background);
  return white >= dark ? "#ffffff" : "#111827";
}

/* ------------------------------------------------------------------ */
/* Contrast pair discovery                                             */
/* ------------------------------------------------------------------ */

interface ContrastPair {
  foreground: string;
  background: string;
  ratio: number;
  where: string;
}

const TAILWIND_BASIC: Record<string, string> = {
  white: "#ffffff",
  black: "#000000",
};

function extractConfigColors(html: string): Record<string, Record<string, string>> {
  const colors: Record<string, Record<string, string>> = {};
  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi;
  let match: RegExpExecArray | null;
  let configText = "";
  while ((match = scriptRe.exec(html)) !== null) {
    if (/tailwind\.config\s*=/.test(match[1])) configText = match[1];
  }
  if (!configText) return colors;
  const colorsBlock = /colors\s*:\s*\{/.exec(configText);
  if (!colorsBlock) return colors;
  // Walk braces to slice the colors object.
  let depth = 1;
  let index = colorsBlock.index + colorsBlock[0].length;
  const start = index;
  while (index < configText.length && depth > 0) {
    if (configText[index] === "{") depth += 1;
    else if (configText[index] === "}") depth -= 1;
    index += 1;
  }
  const body = configText.slice(start, index - 1);
  // Nested groups (brand: { 50: '#...', ... }).
  const groupRe = /([a-zA-Z0-9_-]+)\s*:\s*\{([^{}]*)\}/g;
  let group: RegExpExecArray | null;
  while ((group = groupRe.exec(body)) !== null) {
    const shades: Record<string, string> = {};
    const entryRe = /([a-zA-Z0-9_-]+)\s*:\s*["'](#[0-9a-fA-F]{3,8})["']/g;
    let entry: RegExpExecArray | null;
    while ((entry = entryRe.exec(group[2])) !== null) {
      const color = normalizeHexColor(entry[2]);
      if (color) shades[entry[1]] = color;
    }
    if (Object.keys(shades).length > 0) colors[group[1]] = shades;
  }
  // Flat colors (accent: '#...').
  const flatRe = /([a-zA-Z0-9_-]+)\s*:\s*["'](#[0-9a-fA-F]{3,8})["']/g;
  let flat: RegExpExecArray | null;
  while ((flat = flatRe.exec(body)) !== null) {
    const color = normalizeHexColor(flat[2]);
    if (color) colors[flat[1]] = { DEFAULT: color };
  }
  return colors;
}

function parseStyleDeclarations(style: string): { color?: string; background?: string } {
  let color: string | undefined;
  let background: string | undefined;
  for (const part of style.split(";")) {
    const colon = part.indexOf(":");
    if (colon <= 0) continue;
    const prop = part.slice(0, colon).trim().toLowerCase();
    const value = part.slice(colon + 1).trim();
    if (prop === "color") {
      const hex = normalizeHexColor(value.replace(/!important/i, "").trim());
      if (hex) color = hex;
    } else if (prop === "background-color" || prop === "background") {
      if (prop === "background" && /\s|gradient|url\(/i.test(value)) continue;
      const hex = normalizeHexColor(value.replace(/!important/i, "").trim());
      if (hex) background = hex;
    }
  }
  return { color, background };
}

function colorFromClassToken(
  token: string,
  config: Record<string, Record<string, string>>,
  kind: "text" | "bg",
): string | null {
  if (token.includes("/")) return null;
  const prefix = kind === "text" ? "text-" : "bg-";
  if (!token.startsWith(prefix)) return null;
  const rest = token.slice(prefix.length);
  const parts = rest.split("-");
  if (parts.length === 1) {
    if (TAILWIND_BASIC[parts[0]]) return TAILWIND_BASIC[parts[0]];
    const group = config[parts[0]];
    return group?.DEFAULT ?? null;
  }
  const shade = parts[parts.length - 1];
  const name = parts.slice(0, -1).join("-");
  if (TAILWIND_BASIC[name] && shade === "") return TAILWIND_BASIC[name];
  const group = config[name];
  if (group && group[shade]) return group[shade];
  return null;
}

function classAttrOf(openingTag: string): string {
  const match = /\bclass\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(openingTag);
  return match ? (match[1] ?? match[2] ?? "") : "";
}

function findContrastPairs(html: string): ContrastPair[] {
  const pairs: ContrastPair[] = [];
  const seen = new Set<string>();
  const push = (foreground: string, background: string, where: string) => {
    const fg = normalizeHexColor(foreground);
    const bg = normalizeHexColor(background);
    if (!fg || !bg) return;
    const key = `${fg}|${bg}`;
    if (seen.has(key)) return;
    seen.add(key);
    pairs.push({ foreground: fg, background: bg, ratio: contrastRatio(fg, bg), where });
  };

  // 1. Inline style attributes with both color and background.
  const tagRe = /<([a-zA-Z][a-zA-Z0-9:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g;
  let tag: RegExpExecArray | null;
  while ((tag = tagRe.exec(html)) !== null) {
    const attrs = tag[2];
    const styleMatch = /\bstyle\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    if (styleMatch) {
      const decls = parseStyleDeclarations(styleMatch[1] ?? styleMatch[2] ?? "");
      if (decls.color && decls.background) push(decls.color, decls.background, "inline style");
    }
  }

  // 2. CSS rules inside <style> blocks that set both colors.
  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;
  let styleBlock: RegExpExecArray | null;
  while ((styleBlock = styleRe.exec(html)) !== null) {
    const css = styleBlock[1].replace(/\/\*[\s\S]*?\*\//g, "");
    const ruleRe = /([^{}]+)\{([^{}]+)\}/g;
    let rule: RegExpExecArray | null;
    while ((rule = ruleRe.exec(css)) !== null) {
      const selector = rule[1].trim().split("\n").pop()?.trim() ?? "";
      if (selector.startsWith("@")) continue;
      const decls = parseStyleDeclarations(rule[2]);
      if (decls.color && decls.background) push(decls.color, decls.background, `CSS ${selector.slice(0, 40)}`);
    }
  }

  // 3. Tailwind color utilities paired on the same element (custom config + white/black).
  const config = extractConfigColors(html);
  if (Object.keys(config).length > 0) {
    tagRe.lastIndex = 0;
    while ((tag = tagRe.exec(html)) !== null) {
      const classes = classAttrOf(tag[2]).split(/\s+/).filter(Boolean);
      let fg: string | null = null;
      let bg: string | null = null;
      let fgToken = "";
      let bgToken = "";
      for (const token of classes) {
        const fgColor = colorFromClassToken(token, config, "text");
        if (fgColor) {
          fg = fgColor;
          fgToken = token;
        }
        const bgColor = colorFromClassToken(token, config, "bg");
        if (bgColor) {
          bg = bgColor;
          bgToken = token;
        }
      }
      if (fg && bg) push(fg, bg, `kelas ${fgToken} / ${bgToken}`);
    }
  }
  return pairs;
}

/* ------------------------------------------------------------------ */
/* HTML inspection helpers                                             */
/* ------------------------------------------------------------------ */

interface HeadingInfo {
  level: number;
  text: string;
  skipped?: boolean;
  duplicateH1?: boolean;
}

function inspectHeadings(html: string): HeadingInfo[] {
  const bodyMatch = /<body\b[^>]*>([\s\S]*)<\/body\s*>/i.exec(html);
  const scope = bodyMatch ? bodyMatch[1] : html.replace(/<head\b[\s\S]*?<\/head\s*>/i, "");
  const re = /<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1\s*>/gi;
  const headings: HeadingInfo[] = [];
  let prev = 0;
  let seenH1 = false;
  let match: RegExpExecArray | null;
  while ((match = re.exec(scope)) !== null) {
    const level = Number(match[1]);
    const text = match[2].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim().slice(0, 60);
    const info: HeadingInfo = { level, text };
    if (prev === 0) {
      if (level > 1) info.skipped = true;
    } else if (level > prev + 1) {
      info.skipped = true;
    }
    if (level === 1) {
      if (seenH1) info.duplicateH1 = true;
      seenH1 = true;
    }
    prev = level;
    headings.push(info);
  }
  return headings;
}

function smallFontInfo(html: string): { count: number; samples: string[] } {
  const samples: string[] = [];
  const push = (value: string) => {
    if (!samples.includes(value)) samples.push(value);
  };
  let count = 0;
  const styleRe = /font-size\s*:\s*(\d+(?:\.\d+)?)px/gi;
  let match: RegExpExecArray | null;
  while ((match = styleRe.exec(html)) !== null) {
    const px = Number(match[1]);
    if (px > 0 && px < MIN_FONT_PX) {
      count += 1;
      push(`${px}px`);
    }
  }
  const classRe = /\btext-\[(\d+(?:\.\d+)?)px\]/g;
  while ((match = classRe.exec(html)) !== null) {
    const px = Number(match[1]);
    if (px > 0 && px < MIN_FONT_PX) {
      count += 1;
      push(`${px}px`);
    }
  }
  return { count, samples: samples.slice(0, 4) };
}

function unlabeledControls(html: string): number {
  let missing = 0;
  const tagRe = /<(button|a|input|textarea|select)\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  let match: RegExpExecArray | null;
  while ((match = tagRe.exec(html)) !== null) {
    const tag = match[1].toLowerCase();
    const attrs = match[2];
    if (/\baria-label\s*=\s*["'][^"']+["']/i.test(attrs) || /\baria-labelledby\s*=/i.test(attrs) || /\btitle\s*=\s*["'][^"']+["']/i.test(attrs)) {
      continue;
    }
    if (tag === "a") {
      if (/\bid\s*=\s*["']devinspo/i.test(attrs)) continue;
      const after = html.slice(match.index + match[0].length, match.index + match[0].length + 220);
      const text = after.replace(/<[^>]*>/g, " ").trim();
      const hasIconLabel = /aria-label/i.test(after.slice(0, 80));
      if (!text && !hasIconLabel) missing += 1;
    } else if (tag === "button") {
      const after = html.slice(match.index + match[0].length, match.index + match[0].length + 160);
      const inner = after.slice(0, after.indexOf("</button>") === -1 ? after.length : after.indexOf("</button>"));
      const text = inner.replace(/<[^>]*>/g, " ").trim();
      if (!text) missing += 1;
    } else if (tag === "input") {
      if (/\btype\s*=\s*["'](?:hidden|submit|button|image)["']/i.test(attrs)) continue;
      const hasId = /\bid\s*=\s*["'][^"']+["']/i.test(attrs);
      const idMatch = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs);
      const labelled = idMatch ? new RegExp(`<label\\b[^>]*\\bfor\\s*=\\s*["']${idMatch[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}["']`, "i").test(html) : false;
      if (!hasId || !labelled) {
        if (!/\bplaceholder\s*=\s*["'][^"']+["']/i.test(attrs)) missing += 1;
      }
    } else if (tag === "textarea") {
      const after = html.slice(match.index + match[0].length, match.index + match[0].length + 80);
      const closing = after.indexOf("</textarea>");
      const hasLabel = /\bid\s*=\s*["']([^"']+)["']/i.exec(attrs);
      if (closing !== -1 && !after.slice(0, closing).trim() && !hasLabel) missing += 1;
    }
  }
  return missing;
}

function extractTitle(html: string): string {
  const match = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(html);
  return match ? match[1].replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim() : "";
}

function extractMetaDescription(html: string): string {
  const tagRe = /<meta\b[^>]*>/gi;
  let match: RegExpExecArray | null;
  while ((match = tagRe.exec(html)) !== null) {
    const tag = match[0];
    if (!/\bname\s*=\s*["']description["']/i.test(tag)) continue;
    const content = /\bcontent\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(tag);
    if (content) return (content[1] ?? content[2] ?? "").trim();
  }
  return "";
}

function firstHeadingText(html: string): string {
  const match = /<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i.exec(html);
  if (!match) return "";
  return match[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function firstParagraphText(html: string): string {
  const match = /<p\b[^>]*>([\s\S]*?)<\/p\s*>/i.exec(html);
  if (!match) return "";
  return match[1].replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function hasHtmlLang(html: string): boolean {
  return /<html\b[^>]*\blang\s*=\s*["'][^"']+["']/i.test(html);
}

function hasViewport(html: string): boolean {
  return /<meta\b[^>]*\bname\s*=\s*["']viewport["']/i.test(html);
}

function blockingScripts(html: string): number {
  const re = /<script\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  let count = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    const attrs = match[1];
    if (!/\bsrc\s*=/i.test(attrs)) continue;
    if (/cdn\.tailwindcss\.com/i.test(attrs)) continue;
    if (/\b(?:defer|async)\b/i.test(attrs)) continue;
    if (/\btype\s*=\s*["']module["']/i.test(attrs)) continue;
    count += 1;
  }
  return count;
}

function imagesMissingAlt(html: string): number {
  const re = /<img\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  let count = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    if (!/\salt\s*=/i.test(match[1])) count += 1;
  }
  return count;
}

function eagerImages(html: string): number {
  const re = /<img\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi;
  let seen = 0;
  let count = 0;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    const attrs = match[1];
    if (/\bsrc\s*=\s*["']data:/i.test(attrs) && attrs.length > 2000) continue;
    seen += 1;
    if (seen === 1) continue;
    if (!/\bloading\s*=/i.test(attrs)) count += 1;
  }
  return count;
}

/* ------------------------------------------------------------------ */
/* Audit report                                                        */
/* ------------------------------------------------------------------ */

function scoreChecks(checks: AuditCheck[], category: AuditCategory): number {
  const own = checks.filter((check) => check.category === category);
  if (own.length === 0) return 100;
  const earned = own.reduce((sum, check) => sum + (check.status === "pass" ? 1 : check.status === "warn" ? 0.5 : 0), 0);
  return Math.round((earned / own.length) * 100);
}

export function auditHtml(html: string): AuditReport {
  const checks: AuditCheck[] = [];
  const add = (check: AuditCheck) => checks.push(check);

  /* ---------------- SEO ---------------- */
  const title = extractTitle(html);
  if (!title) {
    add({
      id: "seo-title",
      category: "seo",
      label: "Meta title",
      status: "fail",
      detail: "Tag <title> belum ada atau kosong.",
      fixable: true,
    });
  } else if (title.length < 10 || title.length > 65) {
    add({
      id: "seo-title",
      category: "seo",
      label: "Meta title",
      status: "warn",
      detail: `Panjang title ${title.length} karakter (disarankan 10–65).`,
      fixable: title.length > 65,
    });
  } else {
    add({ id: "seo-title", category: "seo", label: "Meta title", status: "pass", detail: `${title.length} karakter.`, fixable: false });
  }

  const description = extractMetaDescription(html);
  if (!description) {
    add({
      id: "seo-description",
      category: "seo",
      label: "Meta description",
      status: "fail",
      detail: "Meta description belum ada.",
      fixable: true,
    });
  } else if (description.length < 50 || description.length > 160) {
    add({
      id: "seo-description",
      category: "seo",
      label: "Meta description",
      status: "warn",
      detail: `Panjang description ${description.length} karakter (disarankan 50–160).`,
      fixable: description.length > 160,
    });
  } else {
    add({
      id: "seo-description",
      category: "seo",
      label: "Meta description",
      status: "pass",
      detail: `${description.length} karakter.`,
      fixable: false,
    });
  }

  add({
    id: "seo-lang",
    category: "seo",
    label: "Atribut bahasa halaman",
    status: hasHtmlLang(html) ? "pass" : "fail",
    detail: hasHtmlLang(html) ? "Atribut lang pada <html> terpasang." : "Tambahkan lang=\"id\" pada tag <html>.",
    fixable: true,
  });
  add({
    id: "seo-viewport",
    category: "seo",
    label: "Meta viewport",
    status: hasViewport(html) ? "pass" : "fail",
    detail: hasViewport(html) ? "Viewport responsif terpasang." : "Meta viewport belum ada — halaman tidak responsif di ponsel.",
    fixable: true,
  });
  const headings = inspectHeadings(html);
  const h1s = headings.filter((item) => item.level === 1);
  add({
    id: "seo-h1",
    category: "seo",
    label: "Judul utama (H1)",
    status: h1s.length === 1 ? "pass" : h1s.length === 0 ? "fail" : "warn",
    detail:
      h1s.length === 1
        ? "Ada satu H1 sebagai judul utama."
        : h1s.length === 0
          ? "Belum ada H1 di halaman."
          : `Ada ${h1s.length} H1 — sebaiknya satu saja per halaman.`,
    fixable: true,
  });

  /* ---------------- Accessibility ---------------- */
  const missingAlt = imagesMissingAlt(html);
  add({
    id: "a11y-img-alt",
    category: "a11y",
    label: "Alt gambar",
    status: missingAlt === 0 ? "pass" : "fail",
    detail: missingAlt === 0 ? "Semua <img> punya atribut alt." : `${missingAlt} gambar belum punya atribut alt.`,
    fixable: missingAlt > 0,
  });

  const pairs = findContrastPairs(html);
  const failingPairs = pairs.filter((pair) => pair.ratio < CONTRAST_AA);
  const worst = pairs.slice().sort((a, b) => a.ratio - b.ratio)[0];
  if (pairs.length === 0) {
    add({
      id: "a11y-contrast",
      category: "a11y",
      label: "Kontras warna",
      status: "pass",
      detail: "Tidak ada pasangan warna teks/latar eksplisit yang bisa diukur otomatis.",
      fixable: false,
    });
  } else if (failingPairs.length === 0) {
    add({
      id: "a11y-contrast",
      category: "a11y",
      label: "Kontras warna",
      status: "pass",
      detail: `Kontras terendah ${worst.ratio.toFixed(2)}:1 (${pairs.length} pasangan diperiksa).`,
      fixable: false,
    });
  } else {
    const belowLarge = failingPairs.filter((pair) => pair.ratio < CONTRAST_LARGE).length;
    add({
      id: "a11y-contrast",
      category: "a11y",
      label: "Kontras warna",
      status: belowLarge > 0 ? "fail" : "warn",
      detail: `${failingPairs.length} pasangan warna di bawah 4.5:1 (terendah ${worst.ratio.toFixed(2)}:1 — ${worst.foreground} di atas ${worst.background}).`,
      fixable: true,
    });
  }

  const skippedHeadings = headings.filter((item) => item.skipped || item.duplicateH1).length;
  add({
    id: "a11y-headings",
    category: "a11y",
    label: "Hierarki heading",
    status: headings.length === 0 ? "warn" : skippedHeadings === 0 ? "pass" : "fail",
    detail:
      headings.length === 0
        ? "Tidak ada heading yang terdeteksi."
        : skippedHeadings === 0
          ? "Urutan heading berurutan."
          : `${skippedHeadings} heading melompati level atau H1 ganda.`,
    fixable: skippedHeadings > 0,
  });

  const smallFonts = smallFontInfo(html);
  add({
    id: "a11y-font-size",
    category: "a11y",
    label: "Ukuran teks mobile",
    status: smallFonts.count === 0 ? "pass" : "fail",
    detail:
      smallFonts.count === 0
        ? `Semua ukuran teks ≥ ${MIN_FONT_PX}px.`
        : `${smallFonts.count} teks di bawah ${MIN_FONT_PX}px (${smallFonts.samples.join(", ")}).`,
    fixable: smallFonts.count > 0,
  });

  const unlabeled = unlabeledControls(html);
  add({
    id: "a11y-controls",
    category: "a11y",
    label: "Label tombol & input",
    status: unlabeled === 0 ? "pass" : unlabeled <= 2 ? "warn" : "fail",
    detail: unlabeled === 0 ? "Tombol dan input punya label." : `${unlabeled} tombol/input tanpa label teks atau aria-label.`,
    fixable: false,
  });

  /* ---------------- Performance ---------------- */
  const sizeKb = Math.round(new Blob([html]).size / 1024);
  add({
    id: "perf-size",
    category: "performance",
    label: "Ukuran halaman",
    status: sizeKb <= 150 ? "pass" : sizeKb <= 450 ? "warn" : "fail",
    detail: `${sizeKb.toLocaleString("id-ID")} KB (idealnya di bawah 150 KB).`,
    fixable: false,
  });
  const blocking = blockingScripts(html);
  add({
    id: "perf-scripts",
    category: "performance",
    label: "Skrip eksternal blocking",
    status: blocking === 0 ? "pass" : "fail",
    detail: blocking === 0 ? "Tidak ada skrip eksternal yang memblokir render." : `${blocking} skrip eksternal tanpa defer/async.`,
    fixable: blocking > 0,
  });
  const lazyCount = eagerImages(html);
  add({
    id: "perf-img-lazy",
    category: "performance",
    label: "Lazy loading gambar",
    status: lazyCount === 0 ? "pass" : lazyCount <= 3 ? "warn" : "fail",
    detail: lazyCount === 0 ? "Gambar di bawah lipatan memakai loading=\"lazy\"." : `${lazyCount} gambar belum memakai loading="lazy".`,
    fixable: lazyCount > 0,
  });
  const tagCount = (html.match(/<[a-zA-Z]/g) ?? []).length;
  add({
    id: "perf-dom",
    category: "performance",
    label: "Jumlah elemen DOM",
    status: tagCount <= 900 ? "pass" : tagCount <= 1500 ? "warn" : "fail",
    detail: `${tagCount.toLocaleString("id-ID")} elemen (idealnya < 900).`,
    fixable: false,
  });

  const scores: Record<AuditCategory, number> = {
    seo: scoreChecks(checks, "seo"),
    a11y: scoreChecks(checks, "a11y"),
    performance: scoreChecks(checks, "performance"),
  };
  const score = Math.round(scores.seo * 0.3 + scores.a11y * 0.5 + scores.performance * 0.2);
  const grade = score >= 90 ? "A" : score >= 75 ? "B" : score >= 60 ? "C" : "D";
  const counts = {
    pass: checks.filter((check) => check.status === "pass").length,
    warn: checks.filter((check) => check.status === "warn").length,
    fail: checks.filter((check) => check.status === "fail").length,
  };
  const summary =
    counts.fail === 0 && counts.warn === 0
      ? "Semua pemeriksaan lolos."
      : `${counts.pass} lolos · ${counts.warn} peringatan · ${counts.fail} perlu diperbaiki.`;
  return { score, grade, checks, counts, scores, summary };
}

/* ------------------------------------------------------------------ */
/* Auto-fix                                                            */
/* ------------------------------------------------------------------ */

function escapeHtmlText(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function insertHeadSnippet(html: string, snippet: string): string {
  const headClose = html.search(/<\/head\s*>/i);
  if (headClose !== -1) return `${html.slice(0, headClose)}  ${snippet}\n${html.slice(headClose)}`;
  const headOpen = /<head\b[^>]*>/i.exec(html);
  if (headOpen) {
    const end = headOpen.index + headOpen[0].length;
    return `${html.slice(0, end)}\n  ${snippet}${html.slice(end)}`;
  }
  const htmlOpen = /<html\b[^>]*>/i.exec(html);
  if (htmlOpen) {
    const end = htmlOpen.index + htmlOpen[0].length;
    return `${html.slice(0, end)}\n<head>\n  ${snippet}\n</head>${html.slice(end)}`;
  }
  return `<head>\n  ${snippet}\n</head>\n${html}`;
}

function setOrAddAttribute(openingTag: string, name: string, value: string): string {
  const paired = new RegExp(`(\\s${name}\\s*=\\s*)(?:"[^"]*"|'[^']*'|[^\\s"'=<>]+)`, "i");
  if (paired.test(openingTag)) return openingTag.replace(paired, ` ${name}="${value}"`);
  const closeIdx = openingTag.lastIndexOf(">");
  if (closeIdx === -1) return openingTag;
  const selfClose = /\/\s*>$/.test(openingTag);
  const beforeClose = openingTag.slice(0, selfClose ? closeIdx - 1 : closeIdx).replace(/\s+$/, "");
  return `${beforeClose} ${name}="${value}"${selfClose ? " />" : ">"}`;
}

function fixHeadingHierarchy(html: string): { html: string; changed: boolean } {
  let changed = false;
  let prev = 0;
  let seenH1 = false;
  const stack: { from: number; to: number }[] = [];
  const out = html.replace(/<(\/?)(h[1-6])\b[^>]*>/gi, (match, slash: string, tag: string) => {
    const level = Number(tag[1]);
    if (!slash) {
      let next = level;
      if (prev === 0) next = 1;
      else if (level === 1 && seenH1) next = 2;
      if (next > prev + 1 && prev > 0) next = prev + 1;
      if (next < 1) next = 1;
      if (next === 1) seenH1 = true;
      prev = next;
      stack.push({ from: level, to: next });
      if (next !== level) {
        changed = true;
        return match.replace(/^<h[1-6]\b/i, `<h${next}`);
      }
      return match;
    }
    for (let i = stack.length - 1; i >= 0; i--) {
      if (stack[i].from === level) {
        const mapped = stack[i].to;
        stack.splice(i, 1);
        if (mapped !== level) {
          changed = true;
          return match.replace(/^<\/h[1-6]/i, `</h${mapped}`);
        }
        return match;
      }
    }
    return match;
  });
  return { html: out, changed };
}

function clampFontSizes(html: string): { html: string; changed: boolean } {
  let changed = false;
  const next = html
    .replace(/font-size(\s*:\s*)(\d+(?:\.\d+)?)px/gi, (match, pre: string, raw: string) => {
      const px = Number(raw);
      if (!Number.isFinite(px) || px <= 0 || px >= MIN_FONT_PX) return match;
      changed = true;
      return `font-size${pre}${MIN_FONT_PX}px`;
    })
    .replace(/\btext-\[(\d+(?:\.\d+)?)px\]/g, (match, raw: string) => {
      const px = Number(raw);
      if (!Number.isFinite(px) || px <= 0 || px >= MIN_FONT_PX) return match;
      changed = true;
      return `text-[${MIN_FONT_PX}px]`;
    });
  return { html: next, changed };
}

function fixInlineAndRuleContrast(html: string): { html: string; changed: boolean } {
  let changed = false;

  // Inline styles.
  let out = html.replace(/(<[a-zA-Z][^>]*?\bstyle\s*=\s*)(?:"([^"]*)"|'([^']*)')/g, (match, head: string, dq?: string, sq?: string) => {
    const style = dq ?? sq ?? "";
    const decls = parseStyleDeclarations(style);
    if (!decls.color || !decls.background) return match;
    if (contrastRatio(decls.color, decls.background) >= CONTRAST_AA) return match;
    const replacement = readableColorOn(decls.background);
    const next = style.replace(
      /(^|;)(\s*color\s*:\s*)[^;!]+(!important)?/i,
      (_m, sep: string, pre: string, imp?: string) => `${sep}${pre}${replacement}${imp ? " !important" : ""}`,
    );
    if (next === style) return match;
    changed = true;
    const quote = dq !== undefined ? '"' : "'";
    return `${head}${quote}${next}${quote}`;
  });

  // CSS rules in <style> blocks.
  const styleRe = /<style\b([^>]*)>([\s\S]*?)<\/style\s*>/gi;
  out = out.replace(styleRe, (match, attrs: string, css: string) => {
    const nextCss = css.replace(/([^{}]+)\{([^{}]+)\}/g, (ruleMatch, selector: string, body: string) => {
      const decls = parseStyleDeclarations(body);
      if (!decls.color || !decls.background) return ruleMatch;
      if (contrastRatio(decls.color, decls.background) >= CONTRAST_AA) return ruleMatch;
      changed = true;
      const nextBody = body.replace(
        /(^|;)(\s*color\s*:\s*)[^;!]+(!important)?/i,
        (_m, sep: string, pre: string, imp?: string) =>
          `${sep}${pre}${readableColorOn(decls.background!)}${imp ? " !important" : ""}`,
      );
      return `${selector}{${nextBody}}`;
    });
    return nextCss === css ? match : `<style${attrs}>${nextCss}</style>`;
  });

  // Tailwind paired utilities on the same element.
  const config = extractConfigColors(out);
  if (Object.keys(config).length > 0) {
    out = out.replace(/<([a-zA-Z][a-zA-Z0-9:-]*)((?:[^>"']|"[^"]*"|'[^']*')*)>/g, (match, tagName: string, attrs: string) => {
      const classMatch = /(\bclass\s*=\s*)(["'])([\s\S]*?)\2/i.exec(attrs);
      if (!classMatch) return match;
      const classes = classMatch[3].split(/\s+/).filter(Boolean);
      let fgToken: string | null = null;
      let fgColor: string | null = null;
      let bgColor: string | null = null;
      for (const token of classes) {
        const fg = colorFromClassToken(token, config, "text");
        if (fg) {
          fgColor = fg;
          fgToken = token;
        }
        const bg = colorFromClassToken(token, config, "bg");
        if (bg) bgColor = bg;
      }
      if (!fgToken || !fgColor || !bgColor) return match;
      if (contrastRatio(fgColor, bgColor) >= CONTRAST_AA) return match;
      changed = true;
      const replacement = contrastRatio("#ffffff", bgColor) >= contrastRatio("#000000", bgColor) ? "text-white" : "text-black";
      const nextAttrs = attrs.replace(classMatch[0], (full) => full.replace(new RegExp(`(^|\\s)${fgToken!.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=\\s|$)`), `$1${replacement}`));
      return `<${tagName}${nextAttrs}>`;
    });
  }

  return { html: out, changed };
}

export function autoFixAudit(html: string): AuditFixResult {
  const fixes: string[] = [];
  let out = html;

  /* Title */
  const title = extractTitle(out);
  const fallbackTitle = firstHeadingText(out) || "Landing Page Modern";
  if (!title) {
    const safe = escapeHtmlText(fallbackTitle.slice(0, 60));
    if (/<title\b[^>]*>\s*<\/title\s*>/i.test(out)) {
      out = out.replace(/<title\b[^>]*>\s*<\/title\s*>/i, `<title>${safe}</title>`);
    } else {
      out = insertHeadSnippet(out, `<title>${safe}</title>`);
    }
    fixes.push("Menambahkan meta title");
  } else if (title.length > 65) {
    const trimmed = `${title.slice(0, 62).trim()}…`;
    out = out.replace(/<title\b[^>]*>[\s\S]*?<\/title\s*>/i, `<title>${escapeHtmlText(trimmed)}</title>`);
    fixes.push("Memendekkan meta title agar ≤ 65 karakter");
  }

  /* Description */
  const description = extractMetaDescription(out);
  if (!description) {
    const seed = firstParagraphText(out) || `${fallbackTitle} — halaman landing page modern yang siap dipakai.`;
    const desc = seed.length > 155 ? `${seed.slice(0, 152).trim()}…` : seed;
    out = insertHeadSnippet(out, `<meta name="description" content="${escapeHtmlText(desc)}" />`);
    fixes.push("Menambahkan meta description");
  } else if (description.length > 160) {
    const desc = `${description.slice(0, 157).trim()}…`;
    out = out.replace(/(<meta\b[^>]*\bname\s*=\s*["']description["'][^>]*\bcontent\s*=\s*)(?:"[^"]*"|'[^']*')/i, `$1"${escapeHtmlText(desc)}"`);
    fixes.push("Memendekkan meta description agar ≤ 160 karakter");
  }

  /* lang + viewport */
  if (!hasHtmlLang(out)) {
    if (/<html\b[^>]*>/i.test(out)) {
      out = out.replace(/<html\b[^>]*>/i, (match) => setOrAddAttribute(match, "lang", "id"));
    } else {
      out = `<html lang="id">\n${out}\n</html>`;
    }
    fixes.push("Menambahkan atribut lang pada <html>");
  }
  if (!hasViewport(out)) {
    out = insertHeadSnippet(out, '<meta name="viewport" content="width=device-width, initial-scale=1.0" />');
    fixes.push("Menambahkan meta viewport responsif");
  }

  /* Heading hierarchy */
  const headingFix = fixHeadingHierarchy(out);
  if (headingFix.changed) {
    out = headingFix.html;
    fixes.push("Merapikan urutan heading (H1 → H2 → H3)");
  }

  /* Images */
  let altAdded = 0;
  out = out.replace(/<img\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi, (match, attrs: string) => {
    if (/\salt\s*=/i.test(attrs)) return match;
    altAdded += 1;
    return setOrAddAttribute(`<img${attrs}>`, "alt", "");
  });
  if (altAdded > 0) fixes.push(`Menambahkan atribut alt pada ${altAdded} gambar`);

  let lazyAdded = 0;
  let imgSeen = 0;
  out = out.replace(/<img\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi, (match, attrs: string) => {
    imgSeen += 1;
    if (imgSeen === 1 || /\bloading\s*=/i.test(attrs)) return match;
    lazyAdded += 1;
    return setOrAddAttribute(`<img${attrs}>`, "loading", "lazy");
  });
  if (lazyAdded > 0) fixes.push(`Menambahkan loading="lazy" pada ${lazyAdded} gambar`);

  /* Contrast */
  const contrastFix = fixInlineAndRuleContrast(out);
  if (contrastFix.changed) {
    out = contrastFix.html;
    fixes.push("Menyesuaikan warna teks agar kontras minimal 4.5:1");
  }

  /* Small fonts */
  const fontFix = clampFontSizes(out);
  if (fontFix.changed) {
    out = fontFix.html;
    fixes.push(`Menaikkan ukuran teks di bawah ${MIN_FONT_PX}px menjadi ${MIN_FONT_PX}px`);
  }

  /* Blocking external scripts */
  let deferred = 0;
  out = out.replace(/<script\b((?:[^>"']|"[^"]*"|'[^']*')*)>/gi, (match, attrs: string) => {
    if (!/\bsrc\s*=/i.test(attrs)) return match;
    if (/cdn\.tailwindcss\.com/i.test(attrs)) return match;
    if (/\b(?:defer|async)\b/i.test(attrs)) return match;
    if (/\btype\s*=\s*["']module["']/i.test(attrs)) return match;
    deferred += 1;
    return setOrAddAttribute(`<script${attrs}>`, "defer", "");
  });
  if (deferred > 0) fixes.push(`Menambahkan defer pada ${deferred} skrip eksternal`);

  return { html: out, fixes, changed: out !== html };
}
