/**
 * Local (no-AI) instruction parser for Mode Inspirasi. Understands short
 * Indonesian/English commands about colors, geometry, fonts, sections and
 * literal text replacements so refine still works when AI is locked.
 */
import { deriveAccent, normalizeHex } from "../colors";
import {
  INSPIRE_ADD_SECTIONS,
  INSPIRE_SECTION_LABELS,
  type InspireAddKind,
  type InspireFontId,
  type InspireGeometryId,
  type InspireSectionKind,
  type InspireState,
  type InspireToneId,
} from "../inspire-types";
import { collapseText, detectInspireSections } from "./analysis";
import { addInspireTextEdit, renderInspireHtml, replaceTextNode } from "./transform";

export interface InspireInstructionResult {
  state: InspireState;
  reply: string;
  changed: boolean;
}

const TONE_PATTERNS: { re: RegExp; tone: InspireToneId; name: string }[] = [
  { re: /\b(lime|neon hijau|neon green|acid)\b/, tone: "lime", name: "Neon Lime" },
  { re: /\b(ungu|violet|purple|lavender|lilac)\b/, tone: "violet", name: "Ungu Elektrik" },
  { re: /\b(biru|blue|sky|langit|navy|azure)\b/, tone: "ocean", name: "Biru Samudra" },
  { re: /\b(hijau|green|emerald|mint|zamrud|tosca|teal)\b/, tone: "emerald", name: "Hijau Zamrud" },
  { re: /\b(oranye|orange|jingga|terracotta|senja)\b/, tone: "sunset", name: "Oranye Senja" },
  { re: /\b(merah|red|rose|pink|magenta|fuchsia)\b/, tone: "rose", name: "Merah Mawar" },
  { re: /\b(kuning|yellow|emas|gold|amber)\b/, tone: "amber", name: "Emas Hangat" },
  { re: /\b(monokrom|monochrome|hitam putih|abu-abu|greyscale|grayscale|mono)\b/, tone: "mono", name: "Monokrom" },
];

const SECTION_PATTERNS: { re: RegExp; kind: InspireSectionKind }[] = [
  { re: /\b(pricing|harga|paket|price|plans?|biaya|langganan)\b/, kind: "pricing" },
  { re: /\b(testimoni|testimonial|testimonials|ulasan|review|reviews?)\b/, kind: "testimonials" },
  { re: /\b(faq|pertanyaan umum|pertanyaan)\b/, kind: "faq" },
  { re: /\b(fitur|features?|layanan|services?|keunggulan|benefit)\b/, kind: "features" },
  { re: /\b(statistik|stats?|angka|metrik|metrics?|numbers)\b/, kind: "stats" },
  { re: /\b(tim|team|anggota|pembicara|speakers?)\b/, kind: "team" },
  { re: /\b(proses|process|cara kerja|langkah|steps?)\b/, kind: "process" },
  { re: /\b(galeri|gallery|showcase|produk|karya|portofolio|portfolio|proyek|projects?)\b/, kind: "showcase" },
  { re: /\b(cta|call to action|ajakan)\b/, kind: "cta" },
  { re: /\b(kontak|contact|hubungi)\b/, kind: "contact" },
  { re: /\b(logo|partner|klien|clients?)\b/, kind: "logos" },
  { re: /\b(hero|banner utama|bagian atas)\b/, kind: "hero" },
  { re: /\b(footer|kaki halaman)\b/, kind: "footer" },
  { re: /\b(navbar|navigasi|menu atas)\b/, kind: "navbar" },
];

function detectSectionKind(text: string): InspireSectionKind | null {
  for (const item of SECTION_PATTERNS) {
    if (item.re.test(text)) return item.kind;
  }
  return null;
}

function parseTextReplacement(text: string): { from: string; to: string } | null {
  const quoted =
    /(?:ganti|ubah|replace)\s+(?:semua\s+)?(?:teks|tulisan|judul|kata|nama|label|text)?\s*["“”'`]([^"“”'`]+)["“”'`]\s*(?:menjadi|jadi|dengan|ke|with|to)\s*["“”'`]([^"“”'`]+)["“”'`]/i.exec(
      text,
    );
  if (quoted) return { from: quoted[1].trim(), to: quoted[2].trim() };
  const unquoted = /(?:ganti|ubah)\s+(?:semua\s+)?(?:teks|tulisan|judul|kata|nama)\s+(.+?)\s+(?:menjadi|jadi|dengan)\s+(.+)$/i.exec(
    text,
  );
  if (unquoted) return { from: unquoted[1].trim(), to: unquoted[2].trim() };
  return null;
}

function withTone(state: InspireState, tone: InspireToneId, customPrimary?: string, customAccent?: string): InspireState {
  return {
    ...state,
    tone,
    customPrimary: customPrimary ?? state.customPrimary,
    customAccent: customAccent ?? state.customAccent,
  };
}

function withGeometry(state: InspireState, geometry: InspireGeometryId): InspireState {
  return { ...state, geometry };
}

function withFont(state: InspireState, font: InspireFontId): InspireState {
  return { ...state, font };
}

const FALLBACK_REPLY =
  "Mesin lokal belum menemukan perintah yang cocok. Coba: “ganti warna utama ke biru”, “buat sudut lebih lembut”, “ganti font ke modern”, “tambah bagian FAQ”, “hapus bagian pricing”, atau “ganti teks 'Mulai' menjadi 'Coba Gratis'”.";

export function applyInspireInstruction(original: InspireState, rawInstruction: string): InspireInstructionResult {
  const instruction = collapseText(rawInstruction);
  const lower = instruction.toLowerCase();

  /* 1. Literal text replacement */
  const replacement = parseTextReplacement(instruction);
  if (replacement && replacement.from && replacement.to) {
    const { from, to } = replacement;
    const rendered = renderInspireHtml(original);
    const probe = replaceTextNode(rendered, from, to);
    if (probe.count > 0) {
      const state = { ...original, textEdits: addInspireTextEdit(original.textEdits, from, to) };
      return {
        state,
        reply: `Teks “${from}” diganti menjadi “${to}” (${probe.count} tempat).`,
        changed: true,
      };
    }
    return {
      state: original,
      reply: `Teks “${from}” tidak ditemukan di halaman. Pastikan tulisannya sama persis dengan yang tampil di pratinjau.`,
      changed: false,
    };
  }

  /* 2. Add / remove sections */
  const removeIntent = /\b(hapus|hilangkan|buang|remove|singkirkan|tanpa)\b/.test(lower);
  const addIntent = /\b(tambah|tambahkan|tambahin|pasang|add|sisipkan|masukkan)\b/.test(lower);
  if (removeIntent || addIntent) {
    const kind = detectSectionKind(lower);
    if (kind) {
      const label = INSPIRE_SECTION_LABELS[kind];
      if (addIntent && !removeIntent) {
        const addable = INSPIRE_ADD_SECTIONS.find((item) => item.id === kind);
        if (!addable) {
          return {
            state: original,
            reply: `Bagian ${label} tidak bisa ditambah lewat mesin lokal. Gunakan Mode AI atau tombol “Tambah bagian” di panel Mode Inspirasi.`,
            changed: false,
          };
        }
        const id = `add_${Date.now().toString(36)}_${original.addedSections.length}`;
        const state: InspireState = {
          ...original,
          addedSections: [...original.addedSections, { id, kind: addable.id as InspireAddKind }],
        };
        return { state, reply: `Bagian ${label} ditambahkan ke halaman.`, changed: true };
      }

      if (removeIntent) {
        const detected = detectInspireSections(original.baseHtml);
        const hidden = new Set(original.hiddenSections);
        const matches = detected.filter((section) => section.kind === kind && !hidden.has(section.key));
        if (matches.length === 0) {
          const already = detected.some((section) => section.kind === kind);
          return {
            state: original,
            reply: already
              ? `Bagian ${label} sudah disembunyikan dari halaman.`
              : `Bagian ${label} tidak ditemukan di kode sumber.`,
            changed: false,
          };
        }
        for (const match of matches) hidden.add(match.key);
        return {
          state: { ...original, hiddenSections: [...hidden] },
          reply: `Bagian ${label} dihapus dari tampilan.`,
          changed: true,
        };
      }
    }
  }

  /* 3. Tone / colors */
  const hexMatch = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/.exec(instruction);
  const toneContext =
    /\b(warna|tone|nuansa|tema|palet|palette|color|colors|skema)\b/.test(lower) ||
    /(ganti|ubah|jadikan|pakai|gunakan|buat).*\b(ungu|violet|purple|biru|blue|hijau|green|emerald|oranye|orange|merah|red|rose|kuning|yellow|emas|amber|lime|monokrom|mono|hitam putih)\b/.test(
      lower,
    );
  if (toneContext || hexMatch) {
    if (/\b(asli|original|semula|reset|kembalikan)\b/.test(lower) && toneContext) {
      if (original.tone !== "original") {
        return { state: withTone(original, "original"), reply: "Warna dikembalikan ke tone asli sumber.", changed: true };
      }
      return { state: original, reply: "Warna sudah memakai tone asli sumber.", changed: false };
    }
    if (hexMatch) {
      const primary = normalizeHex(`#${hexMatch[1]}`);
      if (primary) {
        const accent = deriveAccent(primary);
        return {
          state: withTone(original, "custom", primary, accent),
          reply: `Warna utama diganti ke ${primary.toUpperCase()} dengan aksen ${accent.toUpperCase()}.`,
          changed: true,
        };
      }
    }
    for (const item of TONE_PATTERNS) {
      if (item.re.test(lower)) {
        if (original.tone === item.tone) {
          return { state: original, reply: `Tone ${item.name} sudah aktif.`, changed: false };
        }
        return { state: withTone(original, item.tone), reply: `Tone warna diganti ke ${item.name}.`, changed: true };
      }
    }
  }

  /* 4. Geometry */
  const geometryContext =
    /\b(bentuk|sudut|geometri|radius|rounded|kotak|kapsul|brutal|tajam|lembut|bulat|siku|tegas|halus)\b/.test(lower) ||
    /(buat|bikin|ganti|ubah|jadikan).*\b(lembut|tajam|bulat|kapsul|brutal|siku)\b/.test(lower);
  if (geometryContext) {
    let geometry: InspireGeometryId | null = null;
    if (/\b(asli|original|semula|reset|kembalikan)\b/.test(lower)) geometry = "original";
    else if (/\b(brutal|neobrutal|neo-brutal)\b/.test(lower)) geometry = "brutal";
    else if (/\b(kapsul|pill)\b/.test(lower)) geometry = "pill";
    else if (/\b(tajam|siku|kotak|sharp|tegas)\b/.test(lower)) geometry = "sharp";
    else if (/\b(lembut|halus|soft)\b/.test(lower)) geometry = "soft";
    else if (/\b(bulat|membulat|round|melingkar)\b/.test(lower)) geometry = "round";
    if (geometry) {
      if (original.geometry === geometry) {
        return { state: original, reply: "Bentuk sudut sudah memakai pilihan tersebut.", changed: false };
      }
      const names: Record<InspireGeometryId, string> = {
        original: "Asli",
        sharp: "Tajam",
        soft: "Lembut",
        round: "Bulat",
        pill: "Kapsul",
        brutal: "Brutal",
      };
      return {
        state: withGeometry(original, geometry),
        reply: `Geometri bentuk diganti ke ${names[geometry]}.`,
        changed: true,
      };
    }
  }

  /* 5. Typography */
  if (/\b(font|huruf|tipografi|typeface)\b/.test(lower)) {
    let font: InspireFontId | null = null;
    if (/\b(asli|original|semula|reset|kembalikan)\b/.test(lower)) font = "original";
    else if (/\b(elegan|elegant|dm serif)\b/.test(lower)) font = "elegant";
    else if (/\b(editorial|serif|klasik|majalah|playfair)\b/.test(lower)) font = "editorial";
    else if (/\b(tech|teknologi|space grotesk|ibm plex)\b/.test(lower)) font = "tech";
    else if (/\b(ramah|friendly|nunito)\b/.test(lower)) font = "friendly";
    else if (/\b(modern|plus jakarta|inter|bersih)\b/.test(lower)) font = "modern";
    if (font) {
      if (original.font === font) {
        return { state: original, reply: "Font sudah memakai pilihan tersebut.", changed: false };
      }
      const names: Record<InspireFontId, string> = {
        original: "Asli",
        modern: "Modern",
        editorial: "Editorial",
        tech: "Tech",
        elegant: "Elegan",
        friendly: "Ramah",
      };
      return { state: withFont(original, font), reply: `Tipografi diganti ke gaya ${names[font]}.`, changed: true };
    }
  }

  return { state: original, reply: FALLBACK_REPLY, changed: false };
}
