/**
 * Best-effort local HTML -> React JSX conversion used when an inspire version
 * is viewed as JSX while AI is locked/unavailable. Handles attribute renames,
 * inline style objects, SVG camelCase attributes, void elements and embedded
 * CSS. Complex scripts are dropped; use AI conversion for full fidelity.
 */

const VOID_ELEMENTS = new Set([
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

const ATTR_MAP: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  minlength: "minLength",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  autoplay: "autoPlay",
  colspan: "colSpan",
  rowspan: "rowSpan",
  contenteditable: "contentEditable",
  crossorigin: "crossOrigin",
  srcset: "srcSet",
  novalidate: "noValidate",
  spellcheck: "spellCheck",
  enctype: "encType",
  viewbox: "viewBox",
  preserveaspectratio: "preserveAspectRatio",
  allowfullscreen: "allowFullScreen",
  frameborder: "frameBorder",
  usemap: "useMap",
  datetime: "dateTime",
  accesskey: "accessKey",
  inputmode: "inputMode",
  enterkeyhint: "enterKeyHint",
  nomodule: "noModule",
  playsinline: "playsInline",
  srcdoc: "srcDoc",
  referrerpolicy: "referrerPolicy",
  "xmlns:xlink": "xmlnsXlink",
  "xlink:href": "xlinkHref",
  "xlink:title": "xlinkTitle",
};

const BOOLEAN_ATTRS = new Set([
  "disabled",
  "checked",
  "selected",
  "readonly",
  "required",
  "multiple",
  "autoplay",
  "controls",
  "loop",
  "muted",
  "open",
  "hidden",
  "novalidate",
  "autofocus",
  "allowfullscreen",
  "playsinline",
  "nomodule",
  "default",
  "defer",
  "async",
  "reversed",
  "ismap",
  "itemscope",
]);

function mapAttrName(name: string): string {
  const raw = name.trim();
  const lower = raw.toLowerCase();
  if (ATTR_MAP[lower]) return ATTR_MAP[lower];
  if (lower.startsWith("data-") || lower.startsWith("aria-")) return lower;
  if (raw.includes("-")) {
    return raw.replace(/-([a-zA-Z])/g, (_m, c: string) => c.toUpperCase());
  }
  return raw;
}

function styleToObject(style: string): string {
  const parts: string[] = [];
  for (const declaration of style.split(";")) {
    const trimmed = declaration.trim();
    if (!trimmed) continue;
    const colon = trimmed.indexOf(":");
    if (colon <= 0) continue;
    const prop = trimmed.slice(0, colon).trim();
    const value = trimmed.slice(colon + 1).trim();
    if (!prop || !value) continue;
    if (prop.startsWith("--")) {
      parts.push(`${JSON.stringify(prop)}: ${JSON.stringify(value)}`);
      continue;
    }
    let key = prop.toLowerCase().replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase());
    if (key.startsWith("ms-")) key = `ms${key.slice(2)}`;
    const keyExpr = /^[a-zA-Z_$][\w$]*$/.test(key) ? key : JSON.stringify(key);
    parts.push(`${keyExpr}: ${JSON.stringify(value)}`);
  }
  return `style={{ ${parts.join(", ")} }}`;
}

function convertAttrs(rawAttrs: string): string {
  const out: string[] = [];
  const re = /([^\s=/>]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = re.exec(rawAttrs)) !== null) {
    const rawName = match[1];
    if (!rawName || rawName === "/") continue;
    const lower = rawName.toLowerCase();
    if (lower.startsWith("on") && lower.length > 2) continue;
    if (lower === "data-devinspo-font" || lower === "data-inspire-added") continue;

    const hasValue = match[2] !== undefined || match[3] !== undefined || match[4] !== undefined;
    const value = match[2] ?? match[3] ?? match[4] ?? "";
    const name = mapAttrName(rawName);

    if (lower === "style" && value) {
      out.push(styleToObject(value));
      continue;
    }
    if (BOOLEAN_ATTRS.has(lower)) {
      if (!hasValue || (value !== "false" && value !== "0")) out.push(name);
      continue;
    }
    if (!hasValue) {
      out.push(name);
      continue;
    }
    out.push(`${name}="${value.replace(/"/g, "&quot;").replace(/\n/g, " ")}"`);
  }
  return out.join(" ");
}

function convertTag(raw: string): string {
  const closing = raw.startsWith("</");
  const selfClosing = /\/\s*>$/.test(raw);
  let inner = raw.slice(closing ? 2 : 1, raw.length - 1).trim();
  if (selfClosing) inner = inner.replace(/\/\s*$/, "").trim();

  const spaceIdx = inner.search(/\s/);
  const tag = (spaceIdx === -1 ? inner : inner.slice(0, spaceIdx)).trim();
  const attrs = spaceIdx === -1 ? "" : inner.slice(spaceIdx + 1);
  const lowerTag = tag.toLowerCase();
  if (closing) return `</${lowerTag}>`;

  const attrText = attrs.trim();
  const converted = attrText ? convertAttrs(attrText) : "";
  const suffix = VOID_ELEMENTS.has(lowerTag) || selfClosing ? " />" : ">";
  return `<${lowerTag}${converted ? ` ${converted}` : ""}${suffix}`;
}

function convertMarkup(markup: string): string {
  const parts: string[] = [];
  const tokenRe = /(<!--[\s\S]*?-->|<\/?[a-zA-Z][^>]*>)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenRe.exec(markup)) !== null) {
    if (match.index > lastIndex) {
      const text = markup.slice(lastIndex, match.index).replace(/\{/g, "&#123;").replace(/\}/g, "&#125;");
      parts.push(text);
    }
    const token = match[0];
    if (token.startsWith("<!--")) {
      const comment = token.slice(4, -3).replace(/\*\//g, "* /").trim();
      if (comment) parts.push(`{/* ${comment} */}`);
    } else {
      parts.push(convertTag(token));
    }
    lastIndex = match.index + token.length;
  }
  if (lastIndex < markup.length) {
    parts.push(markup.slice(lastIndex).replace(/\{/g, "&#123;").replace(/\}/g, "&#125;"));
  }
  return parts.join("").trim();
}

export function inspireHtmlToJsx(html: string, title = "Inspire"): string {
  const styles: string[] = [];
  const styleRe = /<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi;
  let styleMatch: RegExpExecArray | null;
  while ((styleMatch = styleRe.exec(html)) !== null) {
    styles.push(styleMatch[1]);
  }

  const fontLinks: string[] = [];
  const linkRe = /<link\b[^>]*href\s*=\s*["'](https:\/\/fonts\.googleapis\.com\/[^"']+)["'][^>]*>/gi;
  let linkMatch: RegExpExecArray | null;
  while ((linkMatch = linkRe.exec(html)) !== null) {
    if (!fontLinks.includes(linkMatch[1])) fontLinks.push(linkMatch[1]);
  }

  const bodyMatch = /<body\b[^>]*>([\s\S]*?)<\/body\s*>/i.exec(html);
  let body = bodyMatch
    ? bodyMatch[1]
    : html
        .replace(/<!doctype[^>]*>/i, "")
        .replace(/<head\b[\s\S]*?<\/head\s*>/i, "")
        .replace(/<\/?html\b[^>]*>/gi, "");

  body = body
    .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, "")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript\s*>/gi, "")
    .replace(/<!--\s*devinspo:hidden:[^>]*-->/gi, "");

  const imports = fontLinks.map((href) => `@import url("${href}");`).join("\n");
  const css = [imports, ...styles]
    .filter((chunk) => chunk && chunk.trim())
    .join("\n")
    .replace(/\\/g, "\\\\")
    .replace(/`/g, "\\`")
    .replace(/\$\{/g, "\\${");

  const markup = convertMarkup(body);
  const safeTitle = title.replace(/\*\//g, "* /").replace(/\s+/g, " ").trim() || "Inspire";

  return [
    'import React from "react";',
    "",
    "/**",
    ` * ${safeTitle}`,
    " * Diekspor dari Mode Inspirasi DevInspo UI (konversi lokal).",
    " * Salin ke proyek React/Next.js yang sudah memakai Tailwind CSS.",
    " * Catatan: script interaktif dari sumber tidak disertakan pada konversi lokal.",
    " */",
    "export default function InspirePage() {",
    "  return (",
    '    <div className="inspire-page">',
    "      <style>{`",
    css,
    "      `}</style>",
    `      ${markup}`,
    "    </div>",
    "  );",
    "}",
    "",
  ].join("\n");
}
