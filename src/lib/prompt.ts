import type { DesignInputs, DesignSpec, OutputFormat } from "./types";
import { categoryName, paletteLabel, styleName } from "./labels";

/* ------------------------------------------------------------------ */
/* System prompts (see PRD section 8)                                  */
/* ------------------------------------------------------------------ */

const HTML_RULES = `Aturan wajib:
- Hasilkan SATU file HTML5 lengkap (mulai dari <!DOCTYPE html> sampai </html>) yang langsung bisa dirender di dalam iframe.
- Gunakan Tailwind CSS lewat CDN https://cdn.tailwindcss.com dan konfigurasikan warna brand di <script>tailwind.config = { theme: { extend: { colors: { brand: {...}, accent: '...' } } } }</script>.
- Tulis CSS kustom (font Google via @import, variabel warna, keyframes, efek kaca/bayangan) di dalam tag <style>.
- Font Google boleh dimuat lewat @import di dalam <style>.
- Ikon memakai SVG inline (gaya Lucide: stroke 2, tanpa fill, viewBox 0 0 24 24). Jangan memakai library eksternal selain Tailwind CDN.
- Jangan memakai gambar dari URL eksternal yang bisa gagal dimuat; buat visual dekoratif dengan gradien, pola CSS, inisial, atau SVG.
- Desain harus responsif (mobile-first), kontras teks terjaga, aksesibel (alt, aria-label, label form, fokus terlihat), dan punya detail halus seperti hover, transisi, dan animasi ringan.
- Semua teks dan copy dalam Bahasa Indonesia yang natural dan meyakinkan (kecuali istilah teknis yang lazim).
- Jangan memberi penjelasan apa pun di luar kode. Jangan membungkus kode dengan markdown fence.`;

export function buildSystemPrompt(format: OutputFormat, mode: "generate" | "refine" | "convert"): string {
  if (format === "jsx") {
    const base = `Kamu adalah Senior UI/UX Designer dan Frontend Developer React.
Tugasmu membuat SATU komponen React fungsional (JSX) untuk landing page yang siap ditempel ke proyek React/Next.js dengan Tailwind CSS.
Aturan wajib:
- Satu file komponen: boleh "import React from \\"react\\";" lalu "export default function NamaKomponen() { return (...); }".
- Gunakan className (bukan class), atribut JSX yang benar (htmlFor, strokeWidth, tabIndex, dsb), dan semua tag non-void harus ditutup rapi.
- Semua CSS kustom (font Google via @import, variabel warna, keyframes, efek kaca/bayangan) diletakkan di <style>{\`...\`}</style> di dalam komponen.
- Warna brand memakai variabel CSS (mis. var(--brand-500), var(--accent)) atau arbitrary value Tailwind (mis. bg-[var(--brand-500)]).
- Ikon memakai SVG inline gaya Lucide. Tanpa gambar eksternal dan tanpa library tambahan.
- Responsif, kontras baik, aksesibel, ada hover/transisi halus. Copy dalam Bahasa Indonesia.
- Jangan memasang ulang <script src="https://cdn.tailwindcss.com"> karena proyek React sudah memakai Tailwind.
- Kembalikan HANYA kode JSX tanpa penjelasan dan tanpa markdown fence.`;
    if (mode === "convert") {
      return `${base}\n\nTugas khusus: konversi kode HTML/Tailwind yang diberikan pengguna menjadi satu komponen React (JSX) yang setara. Pertahankan teks, struktur, ikon, dan tampilan visualnya. Pindahkan seluruh isi <style> ke <style>{\`...\`}</style> di dalam komponen.`;
    }
    return base;
  }

  const base = `Kamu adalah seorang Senior UI/UX Designer dan Frontend Developer. Tugasmu adalah membuat kode landing page satu file menggunakan HTML5 dan Tailwind CSS (via CDN https://cdn.tailwindcss.com). Pastikan desain modern, responsif, menggunakan kontras warna yang baik, tipografi yang rapi, dan ikon dari SVG inline.
${HTML_RULES}`;
  if (mode === "refine") {
    return `${base}\n\nKamu sedang merevisi landing page yang sudah ada berdasarkan instruksi pengguna. Pertahankan bagian yang tidak diminta untuk diubah, terapkan revisi secara menyeluruh dan konsisten, lalu kembalikan file HTML LENGKAP versi terbaru.`;
  }
  return base;
}

/* ------------------------------------------------------------------ */
/* User prompts                                                        */
/* ------------------------------------------------------------------ */

export function buildGeneratePrompt(args: {
  inputs: DesignInputs;
  spec: DesignSpec;
  title: string;
}): string {
  const { inputs, spec, title } = args;
  const lines: string[] = [
    "Buatkan landing page lengkap berdasarkan brief berikut.",
    "",
    `Brief pengguna: ${inputs.prompt.trim() || "(tidak ada, gunakan parameter di bawah)"}`,
    inputs.reference.trim() ? `Referensi gaya: ${inputs.reference.trim()}` : "",
    "",
    "Parameter desain yang harus dipatuhi:",
    `- Gaya visual: ${styleName(spec.style)}`,
    `- Kategori / model bisnis: ${categoryName(spec.category)}`,
    `- Nama brand: ${spec.brandName}`,
    `- Judul halaman: ${title}`,
    `- Warna utama (primary): ${spec.primary.toUpperCase()} (palet ${paletteLabel(spec)})`,
    `- Warna aksen (accent): ${spec.accent.toUpperCase()}`,
    `- Section yang ditampilkan (urut): ${spec.sections.join(", ")}`,
    `- Ukuran hero: ${["normal", "besar", "sangat besar"][spec.heroScale - 1]}`,
    `- Karakter tipografi judul: ${spec.fontMood}`,
    `- Bentuk sudut: ${spec.radius}`,
    spec.headline ? `- Headline hero yang harus dipakai: ${spec.headline}` : "",
    "",
    "Kembalikan hanya file HTML lengkap.",
  ];
  return lines.filter((l, i, arr) => l !== "" || arr[i - 1] !== "").join("\n");
}

export function buildRefinePrompt(args: { currentCode: string; instruction: string }): string {
  return [
    "Berikut kode landing page saat ini:",
    "",
    args.currentCode.trim(),
    "",
    "---",
    `Instruksi revisi dari pengguna: ${args.instruction.trim()}`,
    "",
    "Terapkan revisi tersebut dan kembalikan file HTML lengkap yang sudah diperbarui (hanya kode, tanpa penjelasan).",
  ].join("\n");
}

export function buildConvertPrompt(args: { html: string }): string {
  return [
    "Ubah kode HTML berikut menjadi satu komponen React (JSX) yang setara:",
    "",
    args.html.trim(),
    "",
    "Kembalikan hanya kode JSX lengkap.",
  ].join("\n");
}

/* ------------------------------------------------------------------ */
/* Response cleanup                                                    */
/* ------------------------------------------------------------------ */

function fencedBlocks(text: string): { lang: string; body: string }[] {
  const blocks: { lang: string; body: string }[] = [];
  const re = /```([a-zA-Z0-9_+-]*)[ \t]*\r?\n([\s\S]*?)```/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text)) !== null) {
    blocks.push({ lang: m[1].toLowerCase(), body: m[2] });
  }
  return blocks;
}

/** Pull the actual code out of a model response (fences, preamble, trailing notes). */
export function extractCode(raw: string, format: OutputFormat): string {
  let text = raw.replace(/\r\n/g, "\n").trim();
  if (!text) return "";

  const blocks = fencedBlocks(text);
  if (blocks.length > 0) {
    const score = (b: { lang: string; body: string }): number => {
      let s = b.body.length;
      if (format === "html") {
        if (/<!doctype\s+html/i.test(b.body) || /<html[\s>]/i.test(b.body)) s += 100000;
        if (b.lang === "html") s += 5000;
      } else {
        if (/export\s+default\s+/.test(b.body)) s += 100000;
        if (b.lang === "jsx" || b.lang === "tsx" || b.lang === "javascript" || b.lang === "js") s += 5000;
      }
      return s;
    };
    text = blocks.slice().sort((a, b) => score(b) - score(a))[0].body.trim();
  } else if (text.startsWith("```")) {
    // Unterminated fence: drop the opening line.
    text = text.replace(/^```[^\n]*\n?/, "");
  }

  if (format === "html") {
    const starts = [text.search(/<!doctype\s+html/i), text.search(/<html[\s>]/i)].filter((n) => n >= 0);
    if (starts.length > 0) text = text.slice(Math.min(...starts));
    const lower = text.toLowerCase();
    const end = lower.lastIndexOf("</html>");
    if (end >= 0) text = text.slice(0, end + "</html>".length);
    return text.trim() + "\n";
  }

  // JSX
  const startMatch = text.match(/^(?:import\s|export\s+default\s|export\s+function\s|function\s+[A-Z]|const\s+[A-Z])/m);
  if (startMatch && startMatch.index && startMatch.index > 0) {
    text = text.slice(startMatch.index);
  }
  // Drop trailing commentary after the final closing brace.
  const lastBrace = text.lastIndexOf("}");
  if (lastBrace >= 0) {
    const tail = text.slice(lastBrace + 1).trim();
    if (tail && !tail.startsWith(";")) text = text.slice(0, lastBrace + 1);
  }
  return text.trim() + "\n";
}

export function isCompleteCode(text: string, format: OutputFormat): boolean {
  const t = text.trim();
  if (!t) return false;
  if (format === "html") {
    return /<html[\s>]/i.test(t) && /<\/html\s*>/i.test(t);
  }
  return t.length > 300 && /export\s+default\s+/.test(t) && /\breturn\b/.test(t);
}
