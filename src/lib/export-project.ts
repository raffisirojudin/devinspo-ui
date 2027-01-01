/**
 * Client-side project export: builds a ready-to-use ZIP (static HTML + local
 * Tailwind runtime when available, Tailwind CLI files and a React component
 * with separate content props) plus a single-file React export.
 */
import { slugify } from "./download";
import { inspireHtmlToJsx } from "./inspire/jsx";
import type { DesignVersion } from "./types";
import { createZip, type ZipEntry } from "./zip";

const TAILWIND_CDN_RE = /<script\b[^>]*\bsrc\s*=\s*["']https:\/\/cdn\.tailwindcss\.com\/?["'][^>]*>\s*<\/script\s*>/i;

export function sanitizeExportHtml(html: string): string {
  return html
    .replace(/\sdata-devinspo-block\s*=\s*"[^"]*"/gi, "")
    .replace(/\sdata-devinspo-clone\s*=\s*"[^"]*"/gi, "")
    .replace(/\sdata-inspire-added\s*=\s*"[^"]*"/gi, "")
    .replace(/\sdata-inspire-id\s*=\s*"[^"]*"/gi, "");
}

export function usesTailwindCdn(html: string): boolean {
  return TAILWIND_CDN_RE.test(html);
}

/** Extract the object literal assigned to `tailwind.config = {...}` from inline scripts. */
export function extractTailwindConfigObject(html: string): string | null {
  const scriptRe = /<script\b[^>]*>([\s\S]*?)<\/script\s*>/gi;
  let match: RegExpExecArray | null;
  while ((match = scriptRe.exec(html)) !== null) {
    const body = match[1];
    const startMatch = /tailwind\.config\s*=\s*\{/.exec(body);
    if (!startMatch) continue;
    const openIdx = body.indexOf("{", startMatch.index);
    if (openIdx === -1) continue;
    let depth = 0;
    let quote: string | null = null;
    for (let i = openIdx; i < body.length; i++) {
      const ch = body[i];
      if (quote) {
        if (ch === "\\") {
          i += 1;
          continue;
        }
        if (ch === quote) quote = null;
        continue;
      }
      if (ch === '"' || ch === "'" || ch === "`") {
        quote = ch;
        continue;
      }
      if (ch === "{") depth += 1;
      else if (ch === "}") {
        depth -= 1;
        if (depth === 0) return body.slice(openIdx, i + 1);
      }
    }
  }
  return null;
}

function stripTags(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeJsString(value: string): string {
  return JSON.stringify(value);
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

interface ReactContent {
  brandName: string;
  title: string;
  description: string;
  headline: string;
  subtitle: string;
  ctaLabel: string;
  primaryColor: string;
  accentColor: string;
}

function extractReactContent(version: DesignVersion, html: string): ReactContent {
  const titleTag = /<title\b[^>]*>([\s\S]*?)<\/title\s*>/i.exec(html);
  const title = stripTags(titleTag?.[1] ?? "") || version.title || "Landing Page";
  const metaDesc = /<meta\b[^>]*\bname\s*=\s*["']description["'][^>]*\bcontent\s*=\s*"([^"]*)"/i.exec(html);

  const h1Match = /<h1\b[^>]*>([\s\S]*?)<\/h1\s*>/i.exec(html);
  const headline = (h1Match && !h1Match[1].includes("<") ? stripTags(h1Match[1]) : "") || title;

  const pMatch = /<p\b[^>]*>([\s\S]*?)<\/p\s*>/i.exec(html);
  const pText = pMatch && !pMatch[1].includes("<") ? stripTags(pMatch[1]) : "";
  const subtitle = pText || headline;
  // Prefer real page copy over the version summary (which is often a command label).
  const description = stripTags(metaDesc?.[1] ?? "") || version.spec?.headline || pText || headline || title;

  let ctaLabel = "";
  const ctaRe = /<(a|button)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi;
  let ctaMatch: RegExpExecArray | null;
  let firstCta = "";
  while ((ctaMatch = ctaRe.exec(html)) !== null) {
    const inner = ctaMatch[2];
    if (inner.includes("<")) continue;
    const text = stripTags(inner);
    if (!text || text.length > 40) continue;
    if (!firstCta && ctaMatch[1].toLowerCase() === "a" && /\b(href\s*=\s*["']#|class\s*=\s*["'][^"']*btn)/i.test(ctaMatch[0])) {
      firstCta = text;
    }
    if (/\b(mulai|start|coba|try|daftar|sign\s*up|pesan|order|beli|buy|booking|hubungi|contact|get started|konsultasi)\b/i.test(text)) {
      ctaLabel = text;
      break;
    }
  }
  if (!ctaLabel) ctaLabel = firstCta || "Mulai Sekarang";

  const headerBrand = /<(?:header|nav)\b[^>]*>([\s\S]*?)<\/(?:header|nav)\s*>/i.exec(html);
  const brandAnchor = headerBrand ? /<a\b[^>]*>([\s\S]*?)<\/a\s*>/i.exec(headerBrand[1]) : null;
  let brandName = version.spec?.brandName ?? "";
  if (!brandName && brandAnchor && !brandAnchor[1].includes("<")) brandName = stripTags(brandAnchor[1]);
  if (!brandName) brandName = title.split(/\s+[—|-]\s+/)[0].trim().slice(0, 40) || "Brand";

  return {
    brandName,
    title,
    description,
    headline,
    subtitle,
    ctaLabel,
    primaryColor: version.spec?.primary ?? "#6366f1",
    accentColor: version.spec?.accent ?? "#f59e0b",
  };
}

function prepareHtmlForJsx(html: string, content: ReactContent): string {
  let out = html;
  const headlineEsc = escapeRegExp(content.headline);
  if (headlineEsc && content.headline.length >= 2) {
    out = out.replace(new RegExp(`(<h1\\b[^>]*>)\\s*${headlineEsc}\\s*(</h1\\s*>)`, "i"), "$1__DVS_HEADLINE__$2");
  }
  const subtitleEsc = escapeRegExp(content.subtitle);
  if (subtitleEsc && content.subtitle.length >= 8) {
    out = out.replace(new RegExp(`(<p\\b[^>]*>)\\s*${subtitleEsc}\\s*(</p\\s*>)`, "i"), "$1__DVS_SUBTITLE__$2");
  }
  const ctaEsc = escapeRegExp(content.ctaLabel);
  if (ctaEsc && content.ctaLabel.length >= 2) {
    let replacedCta = false;
    out = out.replace(/<(a|button)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi, (match, tag: string, attrs: string, inner: string) => {
      if (replacedCta || inner.includes("<") || stripTags(inner) !== content.ctaLabel) return match;
      replacedCta = true;
      return `<${tag}${attrs}>__DVS_CTA__</${tag}>`;
    });
  }
  const brandEsc = escapeRegExp(content.brandName);
  if (brandEsc && content.brandName.length >= 2) {
    out = out.replace(new RegExp(`>\\s*${brandEsc}\\s*<`), ">__DVS_BRAND__<");
  }
  return out;
}

function buildComponentSource(version: DesignVersion, html: string, separateContent: boolean): { component: string; contentFile: string } {
  const content = extractReactContent(version, html);
  const prepared = prepareHtmlForJsx(html, content);
  let jsx = inspireHtmlToJsx(prepared, content.title);

  // Rename the component and accept content props.
  jsx = jsx.replace(
    "export default function InspirePage() {\n  return (",
    [
      "export default function LandingPage({ content: props = defaultContent }) {",
      "  const { headline, subtitle, ctaLabel, brandName, primaryColor, accentColor } = { ...defaultContent, ...props };",
      "  return (",
    ].join("\n"),
  );

  // Inject prop tokens (they survived conversion as plain text).
  jsx = jsx
    .replaceAll("__DVS_HEADLINE__", "{headline}")
    .replaceAll("__DVS_SUBTITLE__", "{subtitle}")
    .replaceAll("__DVS_CTA__", "{ctaLabel}")
    .replaceAll("__DVS_BRAND__", "{brandName}");

  // Expose brand colors as CSS custom properties on the root wrapper.
  jsx = jsx.replace(
    '<div className="inspire-page">',
    '<div className="inspire-page" style={{ "--brand": primaryColor, "--accent": accentColor }}>',
  );

  const contentLiteral = [
    "export const defaultContent = {",
    `  brandName: ${escapeJsString(content.brandName)},`,
    `  title: ${escapeJsString(content.title)},`,
    `  description: ${escapeJsString(content.description)},`,
    `  headline: ${escapeJsString(content.headline)},`,
    `  subtitle: ${escapeJsString(content.subtitle)},`,
    `  ctaLabel: ${escapeJsString(content.ctaLabel)},`,
    `  primaryColor: ${escapeJsString(content.primaryColor)},`,
    `  accentColor: ${escapeJsString(content.accentColor)},`,
    "};",
    "",
    "export default defaultContent;",
    "",
  ].join("\n");

  if (separateContent) {
    jsx = jsx.replace(
      'import React from "react";',
      'import React from "react";\nimport defaultContent from "./content";',
    );
    return { component: jsx, contentFile: contentLiteral };
  }

  // Single-file variant: embed the content object before the component.
  jsx = jsx.replace(
    'import React from "react";',
    `import React from "react";\n\n${contentLiteral.replace(/export default defaultContent;\n?/, "")}`,
  );
  return { component: jsx, contentFile: "" };
}

/** Single-file React export with defaultContent separated from the component. */
export function buildReactExport(version: DesignVersion): string {
  const html = sanitizeExportHtml(version.html);
  return buildComponentSource(version, html, false).component;
}

function tailwindConfigFile(html: string): string {
  const objectLiteral = extractTailwindConfigObject(html);
  if (!objectLiteral) {
    return [
      "/** @type {import('tailwindcss').Config} */",
      "module.exports = {",
      '  content: ["./index.html"],',
      "  theme: { extend: {} },",
      "  plugins: [],",
      "};",
      "",
    ].join("\n");
  }
  return [
    "/** @type {import('tailwindcss').Config} */",
    "module.exports = {",
    '  content: ["./index.html"],',
    `  ...(${objectLiteral}),`,
    "};",
    "",
  ].join("\n");
}

function packageJsonFile(slug: string): string {
  return `${JSON.stringify(
    {
      name: slug,
      version: "1.0.0",
      private: true,
      scripts: {
        build: "tailwindcss -i ./src/input.css -o ./dist/styles.css --minify",
        watch: "tailwindcss -i ./src/input.css -o ./dist/styles.css --watch",
      },
      devDependencies: {
        tailwindcss: "^3.4.17",
      },
    },
    null,
    2,
  )}\n`;
}

function buildReadme(version: DesignVersion, options: { tailwind: boolean; hasRuntime: boolean; slug: string }): string {
  const lines = [
    `# ${version.title || "Landing Page"}`,
    "",
    "Diekspor dari DevInspo UI sebagai proyek siap pakai.",
    "",
    "## Struktur",
    "",
    "- `index.html` — halaman utama (tanpa dependensi CDN saat runtime Tailwind disertakan).",
  ];
  if (options.tailwind) {
    lines.push("- `assets/tailwind.js` — runtime Tailwind lokal (bila tersedia).");
    lines.push("- `tailwind.config.js` + `src/input.css` + `package.json` — konfigurasi build CSS produksi.");
  }
  lines.push("- `react/LandingPage.jsx` — komponen React siap tempel.");
  lines.push("- `react/content.js` — props konten terpisah (judul, subjudul, CTA, warna).");
  lines.push("");
  lines.push("## Menjalankan");
  lines.push("");
  if (options.tailwind && options.hasRuntime) {
    lines.push("1. Buka `index.html` langsung di browser (Tailwind dimuat dari `assets/tailwind.js`).");
    lines.push("2. Untuk CSS produksi (tanpa runtime): jalankan `npm install && npm run build`, lalu ganti tag `<script src=\"./assets/tailwind.js\"></script>` dengan `<link rel=\"stylesheet\" href=\"./dist/styles.css\" />`.");
  } else if (options.tailwind) {
    lines.push("1. Jalankan `npm install && npm run build` untuk menghasilkan `dist/styles.css`.");
    lines.push("2. Buka `index.html` di browser (sudah memuat `./dist/styles.css`, tanpa CDN).");
  } else {
    lines.push("1. Buka `index.html` langsung di browser — semua CSS sudah inline, tanpa CDN.");
  }
  lines.push("");
  lines.push("## Komponen React");
  lines.push("");
  lines.push("Salin folder `react/` ke proyek React/Next.js yang sudah memakai Tailwind CSS:");
  lines.push("");
  lines.push("```jsx");
  lines.push('import LandingPage from "./react/LandingPage";');
  lines.push('import content from "./react/content";');
  lines.push("");
  lines.push("export default function App() {");
  lines.push("  return <LandingPage content={{ ...content, headline: \"Judul baru\" }} />;");
  lines.push("}");
  lines.push("```");
  lines.push("");
  lines.push("Properti yang tersedia di `content`: `brandName`, `title`, `description`, `headline`, `subtitle`, `ctaLabel`, `primaryColor`, `accentColor`.");
  lines.push("");
  return lines.join("\n");
}

export interface ProjectExportOptions {
  /** Text content of a local Tailwind browser runtime (fetched by the caller). */
  tailwindRuntime?: string | null;
}

export function buildProjectEntries(version: DesignVersion, options: ProjectExportOptions = {}): ZipEntry[] {
  const html = sanitizeExportHtml(version.html);
  const slug = slugify(version.spec?.brandName || version.title || "devinspo-design");
  const tailwind = usesTailwindCdn(html);
  const runtime = tailwind && options.tailwindRuntime && options.tailwindRuntime.length > 1000 ? options.tailwindRuntime : null;
  const entries: ZipEntry[] = [];

  let indexHtml = html;
  if (tailwind) {
    if (runtime) {
      indexHtml = indexHtml.replace(TAILWIND_CDN_RE, '<script src="./assets/tailwind.js"></script>');
      entries.push({ name: "assets/tailwind.js", content: runtime });
    } else {
      indexHtml = indexHtml.replace(TAILWIND_CDN_RE, '<link rel="stylesheet" href="./dist/styles.css" />');
    }
  }
  entries.push({ name: "index.html", content: indexHtml });

  if (tailwind) {
    entries.push({ name: "tailwind.config.js", content: tailwindConfigFile(html) });
    entries.push({
      name: "src/input.css",
      content: "@tailwind base;\n@tailwind components;\n@tailwind utilities;\n",
    });
    entries.push({ name: "package.json", content: packageJsonFile(slug) });
  }

  const react = buildComponentSource(version, sanitizeExportHtml(version.html), true);
  entries.push({ name: "react/LandingPage.jsx", content: react.component });
  entries.push({ name: "react/content.js", content: react.contentFile });

  entries.push({
    name: "README.md",
    content: buildReadme(version, { tailwind, hasRuntime: Boolean(runtime), slug }),
  });
  return entries;
}

export function buildProjectZip(version: DesignVersion, options: ProjectExportOptions = {}): { fileName: string; bytes: Uint8Array } {
  const slug = slugify(version.spec?.brandName || version.title || "devinspo-design");
  const entries = buildProjectEntries(version, options);
  return { fileName: `${slug}-project.zip`, bytes: createZip(entries) };
}

/** Fetch the local Tailwind runtime proxy; resolves null when unavailable (offline). */
export async function fetchTailwindRuntime(timeoutMs = 8000): Promise<string | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch("/api/tailwind-runtime", { signal: controller.signal });
      if (!res.ok) return null;
      const text = await res.text();
      return text.length > 1000 ? text : null;
    } finally {
      clearTimeout(timer);
    }
  } catch {
    return null;
  }
}
