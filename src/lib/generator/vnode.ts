export type AttrValue = string | number | boolean | undefined | null;

export interface VNode {
  tag: string;
  attrs: Record<string, AttrValue>;
  children: Child[];
}

export type Child = string | number | VNode | null | undefined | false | Child[];

export function h(
  tag: string,
  attrs: Record<string, AttrValue> | null,
  ...children: Child[]
): VNode {
  return { tag, attrs: attrs ?? {}, children };
}

export function cx(...parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(" ");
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

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function attrsToHtml(attrs: Record<string, AttrValue>): string {
  const out: string[] = [];
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    if (value === true) {
      out.push(key);
    } else {
      out.push(`${key}="${escapeHtml(String(value))}"`);
    }
  }
  return out.length ? " " + out.join(" ") : "";
}

function flatten(children: Child[]): (VNode | string)[] {
  const out: (VNode | string)[] = [];
  for (const child of children) {
    if (child === null || child === undefined || child === false) continue;
    if (Array.isArray(child)) {
      out.push(...flatten(child));
    } else if (typeof child === "number") {
      out.push(String(child));
    } else {
      out.push(child);
    }
  }
  return out;
}

/** Serialize a node tree into readable, indented HTML. */
export function renderHtml(node: VNode | VNode[] | string, depth = 0): string {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) {
    return node.map((n) => renderHtml(n, depth)).join("\n");
  }
  const pad = "  ".repeat(depth);
  const { tag, attrs, children } = node;

  if (tag === "") {
    // fragment
    return flatten(children)
      .map((c) => renderHtml(c, depth))
      .join("\n");
  }

  const open = `<${tag}${attrsToHtml(attrs)}`;

  if (VOID_TAGS.has(tag)) {
    return `${pad}${open} />`;
  }

  const kids = flatten(children);
  if (kids.length === 0) {
    return `${pad}${open}></${tag}>`;
  }

  const onlyText = kids.every((k) => typeof k === "string");
  if (onlyText) {
    const text = kids.join("");
    if (!text.includes("\n") && text.length <= 120) {
      return `${pad}${open}>${escapeHtml(text)}</${tag}>`;
    }
  }

  const inner = kids
    .map((child) =>
      typeof child === "string"
        ? `${"  ".repeat(depth + 1)}${escapeHtml(child)}`
        : renderHtml(child, depth + 1),
    )
    .join("\n");

  return `${pad}${open}>\n${inner}\n${pad}</${tag}>`;
}

const JSX_ATTR_MAP: Record<string, string> = {
  class: "className",
  for: "htmlFor",
  tabindex: "tabIndex",
  readonly: "readOnly",
  maxlength: "maxLength",
  minlength: "minLength",
  autocomplete: "autoComplete",
  autofocus: "autoFocus",
  novalidate: "noValidate",
  colspan: "colSpan",
  rowspan: "rowSpan",
  srcset: "srcSet",
  crossorigin: "crossOrigin",
  referrerpolicy: "referrerPolicy",
  allowfullscreen: "allowFullScreen",
  inputmode: "inputMode",
  contenteditable: "contentEditable",
  playsinline: "playsInline",
  viewbox: "viewBox",
  preserveaspectratio: "preserveAspectRatio",
  "http-equiv": "httpEquiv",
  acceptcharset: "acceptCharset",
  enctype: "encType",
  datetime: "dateTime",
  accesskey: "accessKey",
  spellcheck: "spellCheck",
  srcdoc: "srcDoc",
};

function toJsxAttrName(name: string): string {
  if (name.startsWith("data-") || name.startsWith("aria-")) return name;
  if (JSX_ATTR_MAP[name.toLowerCase()]) return JSX_ATTR_MAP[name.toLowerCase()];
  const camel = name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
  if (JSX_ATTR_MAP[camel.toLowerCase()]) return JSX_ATTR_MAP[camel.toLowerCase()];
  return camel;
}

/**
 * Convert Tailwind color token classes (bg-brand-600, hover:text-accent, ...)
 * into CSS-variable arbitrary values so the JSX works without a custom Tailwind config.
 */
export function toJsxClass(cls: string): string {
  return cls.replace(
    /((?:[a-zA-Z-]+:)*)(bg|text|border|from|via|to|ring|fill|stroke|outline|decoration|divide|placeholder|caret|accent)-(brand-\d+|accent)(?![-\w/])/g,
    (_m, variants: string, prop: string, token: string) =>
      `${variants}${prop}-[var(--${token})]`,
  );
}

function attrsToJsx(attrs: Record<string, AttrValue>, jsx: boolean): string {
  const out: string[] = [];
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === null || value === false) continue;
    const name = toJsxAttrName(key);
    if (value === true) {
      out.push(name);
      continue;
    }
    let str = String(value);
    if (jsx && name === "className") str = toJsxClass(str);
    out.push(`${name}="${str.replace(/"/g, "&quot;")}"`);
  }
  return out.length ? " " + out.join(" ") : "";
}

function escapeJsxText(text: string): string {
  return text.replace(/\{/g, "&#123;").replace(/\}/g, "&#125;");
}

function renderJsxNode(node: VNode | string, depth: number, asJsx: boolean): string {
  if (typeof node === "string") return escapeJsxText(node);
  const pad = "  ".repeat(depth);
  const { tag, attrs, children } = node;
  if (tag === "") {
    return flatten(children)
      .map((c) => renderJsxNode(c, depth, asJsx))
      .join("\n");
  }
  const open = `<${tag}${attrsToJsx(attrs, asJsx)}`;

  if (VOID_TAGS.has(tag)) {
    return `${pad}${open} />`;
  }

  const kids = flatten(children);
  if (kids.length === 0) {
    return `${pad}${open}></${tag}>`;
  }
  const onlyText = kids.every((k) => typeof k === "string");
  if (onlyText) {
    const text = kids.join("");
    if (!text.includes("\n") && text.length <= 120) {
      return `${pad}${open}>${escapeJsxText(text)}</${tag}>`;
    }
  }
  const inner = kids
    .map((child) =>
      typeof child === "string"
        ? `${"  ".repeat(depth + 1)}${escapeJsxText(child)}`
        : renderJsxNode(child, depth + 1, asJsx),
    )
    .join("\n");
  return `${pad}${open}>\n${inner}\n${pad}</${tag}>`;
}

/** Serialize nodes to JSX (with brand color vars applied). */
export function renderJsx(nodes: VNode[], depth = 0): string {
  return nodes.map((n) => renderJsxNode(n, depth, true)).join("\n");
}

/** Serialize nodes to plain HTML (used inside native HTML documents). */
export function renderHtmlMany(nodes: VNode[], depth = 0): string {
  return nodes.map((n) => renderHtml(n, depth)).join("\n");
}
