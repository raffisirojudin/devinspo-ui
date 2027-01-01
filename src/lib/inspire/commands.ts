/**
 * Local (no-AI) instruction parser for Mode Inspirasi. Understands Indonesian
 * and English commands about colors, geometry, fonts, sections, semantic text
 * edits and fine-grained visual tweaks so refine still works when AI is locked.
 */
import { deriveAccent, normalizeHex } from "../colors";
import {
  INSPIRE_ADD_SECTIONS,
  INSPIRE_ELEMENT_LABELS,
  INSPIRE_FONTS,
  INSPIRE_GEOMETRIES,
  INSPIRE_SECTION_LABELS,
  type InspireAddKind,
  type InspireElementTarget,
  type InspireFontId,
  type InspireGeometryId,
  type InspireScale,
  type InspireSectionKind,
  type InspireState,
  type InspireToneId,
  type InspireTweaks,
} from "../inspire-types";
import { analyzeInspireSource, detectInspireBlocks } from "./analysis";
import {
  addInspireTextEdit,
  effectiveInspireColors,
  locateInspireElement,
  renderInspireHtml,
  replaceTextNode,
  resolveBlockTokens,
} from "./transform";

export interface InspireInstructionResult {
  state: InspireState;
  reply: string;
  changed: boolean;
}

interface SingleResult extends InspireInstructionResult {
  understood: boolean;
}

/* ------------------------------------------------------------------ */
/* Patterns & lookup tables                                            */
/* ------------------------------------------------------------------ */

const TONE_PATTERNS: { re: RegExp; tone: InspireToneId; name: string }[] = [
  {
    re: /\b(lime|neon hijau|neon green|hijau neon|hijau stabilo|stabilo|acid|olive|zaitun)\b/,
    tone: "lime",
    name: "Neon Lime",
  },
  {
    re: /\b(ungu|ungu muda|violet|purple|lavender|lilac|indigo|nila)\b/,
    tone: "violet",
    name: "Ungu Elektrik",
  },
  {
    re: /\b(biru|biru muda|biru tua|blue|sky|langit|navy|azure|laut|samudra|cyan|sian)\b/,
    tone: "ocean",
    name: "Biru Samudra",
  },
  {
    re: /\b(hijau|hijau muda|hijau tua|green|emerald|mint|zamrud|tosca|teal)\b/,
    tone: "emerald",
    name: "Hijau Zamrud",
  },
  {
    re: /\b(oranye|orange|jingga|terracotta|senja|coklat|cokelat|brown|peach)\b/,
    tone: "sunset",
    name: "Oranye Senja",
  },
  {
    re: /\b(merah|red|rose|pink|magenta|fuchsia|marun|maroon|crimson|scarlet|merah muda)\b/,
    tone: "rose",
    name: "Merah Mawar",
  },
  {
    re: /\b(kuning|yellow|emas|gold|amber|keemasan|mustard)\b/,
    tone: "amber",
    name: "Emas Hangat",
  },
  {
    re: /\b(monokrom|monochrome|monokromatik|hitam putih|hitam|black|putih|white|abu-abu|abu|gray|grey|greyscale|grayscale|mono|netral|tanpa warna)\b/,
    tone: "mono",
    name: "Monokrom",
  },
];

const NAMED_COLOR_HEX: { re: RegExp; hex: string; name: string }[] = [
  { re: /\b(hijau neon|neon hijau|hijau stabilo|stabilo|lime|acid)\b/, hex: "#84cc16", name: "lime" },
  { re: /\b(pink|magenta|fuchsia)\b/, hex: "#ec4899", name: "pink" },
  { re: /\b(merah|red|crimson|scarlet|marun|maroon)\b/, hex: "#ef4444", name: "merah" },
  { re: /\b(ungu|ungu muda|violet|purple|lavender|lilac|indigo)\b/, hex: "#8b5cf6", name: "ungu" },
  { re: /\b(biru|blue|navy|sky|azure)\b/, hex: "#3b82f6", name: "biru" },
  { re: /\b(tosca|teal|cyan)\b/, hex: "#14b8a6", name: "tosca" },
  { re: /\b(hijau|green|emerald|mint|zamrud)\b/, hex: "#22c55e", name: "hijau" },
  { re: /\b(oranye|orange|jingga|terracotta|senja)\b/, hex: "#f97316", name: "oranye" },
  { re: /\b(kuning|yellow|emas|gold|amber|mustard)\b/, hex: "#f59e0b", name: "emas" },
  { re: /\b(coklat|cokelat|brown)\b/, hex: "#92400e", name: "coklat" },
  { re: /\b(hitam|black)\b/, hex: "#18181b", name: "hitam" },
  { re: /\b(putih|white)\b/, hex: "#ffffff", name: "putih" },
  { re: /\b(abu-abu|abu|gray|grey|netral)\b/, hex: "#71717a", name: "abu-abu" },
];

const COLOR_WORDS =
  "(?:ungu|violet|purple|lavender|lilac|indigo|nila|biru|blue|sky|langit|navy|azure|laut|samudra|cyan|sian|hijau|green|emerald|mint|zamrud|tosca|teal|oranye|orange|jingga|terracotta|senja|coklat|cokelat|brown|peach|merah|red|rose|pink|magenta|fuchsia|marun|maroon|crimson|scarlet|kuning|yellow|emas|gold|amber|mustard|keemasan|lime|acid|stabilo|monokrom|monochrome|monokromatik|hitam putih|hitam|black|putih|white|abu-abu|abu|gray|grey|greyscale|grayscale|mono|netral)";
const COLOR_WORD_RE = new RegExp(`\\b${COLOR_WORDS}\\b`, "i");
const VERB_WORDS = "(?:ganti|ubah|tukar|jadikan|pakai|pake|gunakan|atur|set|bikin|buat|terapkan|apply|make|use|change|switch|turn)";
const RESET_RE = /\b(asli|original|semula|reset|kembalikan|balikkan|default|bawaan|standar|normal|awal)\b/;
const ACTION_START_RE =
  /^(?:ganti|ubah|tukar|jadikan|buat|bikin|bikinin|pakai|pake|gunakan|terapkan|set|toggle|tambah|tambahkan|tambahin|tambahahi|pasang|sisipkan|masukkan|hapus|hilangkan|buang|remove|sembunyikan|sembunyiin|hide|tampilkan|tampilin|munculkan|tunjukkan|perlihatkan|show|unhide|perbesar|perkecil|besarkan|kecilkan|perbesarkan|perkecilkan|pertebal|matikan|nonaktifkan|aktifkan|tanpa|reset|kembalikan|balikkan|bersihkan|rapatkan|rapetin|renggangkan|lebarin|sempitin|lakukan|kerjakan|jalankan|replace|change|edit|add|delete|make|use|switch|increase|decrease|enlarge|shrink|help|bantuan|lalu|kemudian|terus|then)\b/i;

const SECTION_PATTERNS: { re: RegExp; kind: InspireSectionKind }[] = [
  { re: /\b(pricing|harga|paket|price|plans?|biaya|langganan|tarif|subscription|tabel harga)\b/, kind: "pricing" },
  {
    re: /\b(testimoni|testimonial|testimonials|ulasan|review|reviews?|kesaksian|kata mereka|apa kata)\b/,
    kind: "testimonials",
  },
  { re: /\b(faq|pertanyaan umum|pertanyaan|tanya jawab|q&a|frequently asked)\b/, kind: "faq" },
  {
    re: /\b(fitur|fitur-fitur|features?|layanan|services?|keunggulan|benefit|manfaat|solusi|unggulan)\b/,
    kind: "features",
  },
  { re: /\b(statistik|stats?|angka|metrik|metrics?|numbers|pencapaian)\b/, kind: "stats" },
  { re: /\b(tim|team|anggota|pembicara|speakers?|founder|karyawan|staf|staff)\b/, kind: "team" },
  { re: /\b(proses|process|cara kerja|langkah|steps?|tahapan|how it works|alur)\b/, kind: "process" },
  {
    re: /\b(galeri|gallery|showcase|produk|products?|karya|portofolio|portfolio|proyek|projects?|katalog|catalog)\b/,
    kind: "showcase",
  },
  { re: /\b(cta|call to action|ajakan|promo|penawaran)\b/, kind: "cta" },
  { re: /\b(kontak|contact|hubungi|get in touch|formulir)\b/, kind: "contact" },
  { re: /\b(logo|logo-logo|partner|mitra|klien|clients?|dipercaya)\b/, kind: "logos" },
  { re: /\b(navbar|navigasi|menu atas|menu utama|header|nav)\b/, kind: "navbar" },
  { re: /\b(hero|banner utama|bagian atas|beranda|pembuka|jumbotron)\b/, kind: "hero" },
  { re: /\b(footer|kaki halaman|penutup halaman|bagian bawah)\b/, kind: "footer" },
];

const FONT_NAMES: Record<InspireFontId, string> = {
  original: "Asli",
  modern: "Modern",
  editorial: "Editorial",
  tech: "Tech",
  elegant: "Elegan",
  friendly: "Ramah",
};

const ORDINAL_WORDS: Record<string, number> = {
  pertama: 1,
  kesatu: 1,
  kedua: 2,
  ketiga: 3,
  keempat: 4,
  kelima: 5,
  keenam: 6,
  ketujuh: 7,
  kedelapan: 8,
  kesembilan: 9,
  kesepuluh: 10,
};

const HELP_REPLY =
  "Perintah lokal yang saya pahami:\n" +
  "• Warna: “ganti warna utama ke biru”, “warna aksen #f97316”, “warna asli”.\n" +
  "• Bentuk & font: “buat sudut kapsul”, “ganti font ke editorial”.\n" +
  "• Tampilan: “buat tema gelap”, “perbesar judul”, “perkecil teks”, “tampilan lebih lega”, “tombol jadi kapsul”, “tanpa bayangan”, “matikan animasi”.\n" +
  "• Bagian: “tambah bagian FAQ”, “hapus bagian pricing”, “tampilkan lagi footer”, “hapus bagian kedua”, “duplikat bagian hero”, “pindah bagian testimoni ke atas”.\n" +
  "• Bahasa konten: “bahasa inggris” / “bahasa indonesia” untuk section tambahan.\n" +
  "• Teks: “ganti judul menjadi Halo Dunia”, “ganti teks 'Mulai' menjadi 'Coba'”, “reset edit teks”, atau klik Edit teks di kanvas.\n" +
  "• Elemen: tombol “Pilih elemen” di kanvas untuk ganti warna, ukuran huruf, ketebalan, perataan, gambar, hingga duplikat/pindah/hapus bagian.\n" +
  "Bisa juga gabungkan beberapa perintah dengan “dan”, mis. “buat tema gelap dan tambah FAQ”.";

const FALLBACK_REPLY =
  "Perintah itu belum dikenali mesin lokal. Coba perintah seperti “buat tema gelap”, “ganti warna utama ke biru”, “perbesar judul”, “ganti teks 'Mulai' menjadi 'Coba'”, atau “tambah bagian FAQ”. Ketik “bantuan” untuk daftar lengkap; kontrol visual juga tersedia di panel Mode Inspirasi.";

/* ------------------------------------------------------------------ */
/* Small helpers                                                       */
/* ------------------------------------------------------------------ */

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

function withTweaks(state: InspireState, patch: Partial<InspireTweaks>): InspireState {
  const next: InspireTweaks = { ...(state.tweaks ?? {}) };
  for (const key of Object.keys(patch) as (keyof InspireTweaks)[]) {
    const value = patch[key];
    if (value === undefined) delete next[key];
    else (next as Record<string, unknown>)[key] = value;
  }
  const hasAny = (Object.keys(next) as (keyof InspireTweaks)[]).some((key) => next[key] !== undefined);
  return { ...state, tweaks: hasAny ? next : undefined };
}

function parseHexColor(text: string): string | null {
  const match = /#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/.exec(text);
  if (match) return normalizeHex(`#${match[1]}`);
  const rgb = /rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})/i.exec(text);
  if (rgb) {
    const toHex = (value: string) => Math.max(0, Math.min(255, Number(value))).toString(16).padStart(2, "0");
    return normalizeHex(`#${toHex(rgb[1])}${toHex(rgb[2])}${toHex(rgb[3])}`);
  }
  if (/\b(warna|color|tone|palet|palette)\b/i.test(text)) {
    const bare = /\b([0-9a-fA-F]{6})\b/.exec(text);
    if (bare && /\d/.test(bare[1])) return normalizeHex(`#${bare[1]}`);
  }
  return null;
}

function detectSectionKinds(text: string): InspireSectionKind[] {
  const found: { kind: InspireSectionKind; pos: number; order: number }[] = [];
  SECTION_PATTERNS.forEach((item, order) => {
    const match = item.re.exec(text);
    if (match) found.push({ kind: item.kind, pos: match.index, order });
  });
  found.sort((a, b) => a.pos - b.pos || a.order - b.order);
  const seen = new Set<InspireSectionKind>();
  const result: InspireSectionKind[] = [];
  for (const item of found) {
    if (seen.has(item.kind)) continue;
    seen.add(item.kind);
    result.push(item.kind);
  }
  return result;
}

function splitCommands(text: string): string[] {
  const out: string[] = [];
  let buffer = "";
  let closingQuote: string | null = null;
  let i = 0;
  const closingFor = (ch: string): string | null => {
    if (ch === '"') return '"';
    if (ch === "'") return "'";
    if (ch === "“") return "”";
    if (ch === "‘") return "’";
    if (ch === "`") return "`";
    return null;
  };
  const flush = () => {
    const trimmed = buffer.trim();
    if (trimmed) out.push(trimmed);
    buffer = "";
  };

  while (i < text.length) {
    const ch = text[i];
    if (closingQuote) {
      buffer += ch;
      if (ch === closingQuote) closingQuote = null;
      i += 1;
      continue;
    }
    const closing = closingFor(ch);
    if (closing) {
      closingQuote = closing;
      buffer += ch;
      i += 1;
      continue;
    }
    if (ch === ";" || ch === "\n") {
      flush();
      i += 1;
      continue;
    }
    if (ch === ",") {
      const rest = text.slice(i + 1).trimStart();
      if (ACTION_START_RE.test(rest)) {
        flush();
        i += 1;
        continue;
      }
    }
    const rest = text.slice(i);
    const match = /^\s+(?:dan|lalu|kemudian|serta|terus|plus|and|then)\s+/i.exec(rest);
    if (match) {
      const after = rest.slice(match[0].length);
      const always = /^(?:lalu|kemudian|serta|terus|then)\b/i.test(match[0].trim());
      if (always || ACTION_START_RE.test(after)) {
        flush();
        i += match[0].length;
        continue;
      }
    }
    buffer += ch;
    i += 1;
  }
  flush();
  return out;
}

/* ------------------------------------------------------------------ */
/* Text replacement & semantic element edits                           */
/* ------------------------------------------------------------------ */

function parseQuotedReplacement(text: string): { from: string; to: string } | null {
  const re =
    /(?:ganti|ubah|tukar|replace|change|edit)\s+(?:semua\s+|all\s+)?(?:(?:teks|tulisan|judul|kata|nama|label|frasa|text|copy|word|words)\s+)?["“”'`]([^"“”'`]+)["“”'`]\s*(?:menjadi|jadi|dengan|ke|with|to|into|=>|->)\s*["“”'`]([^"“”'`]+)["“”'`]/i;
  const match = re.exec(text);
  if (!match) return null;
  return { from: match[1].trim(), to: match[2].trim() };
}

function parseUnquotedReplacement(text: string): { from: string; to: string } | null {
  const english = /^replace\s+([\s\S]+?)\s+with\s+([\s\S]+)$/i.exec(text.trim());
  if (english) return { from: english[1].trim(), to: english[2].trim() };
  const re =
    /(?:ganti|ubah|tukar|replace|change|edit)\s+(?:semua\s+|all\s+)?(?:teks|tulisan|judul|kata|nama|label|frasa|text|copy|word|words)\s+([\s\S]+?)\s+(?:menjadi|jadi|dengan|ke|with|to|into)\s+([\s\S]+)$/i;
  const match = re.exec(text);
  if (!match) return null;
  return { from: match[1].trim(), to: match[2].trim() };
}

function applyTextReplacement(state: InspireState, fromRaw: string, toRaw: string): SingleResult {
  const from = fromRaw.trim();
  const to = toRaw.trim();
  if (!from || !to) {
    return {
      state,
      reply: "Sebutkan teks lama dan teks baru, mis. “ganti teks 'Mulai' menjadi 'Coba'”.",
      changed: false,
      understood: true,
    };
  }
  if (from === to) {
    return { state, reply: "Teks lama dan teks baru sama, tidak ada yang diubah.", changed: false, understood: true };
  }

  const existingExact = state.textEdits.find((edit) => !edit.partial && edit.from === from);
  const existingPartial = state.textEdits.find(
    (edit) => edit.partial && edit.from.toLowerCase() === from.toLowerCase(),
  );
  const rendered = renderInspireHtml(state);
  const exact = replaceTextNode(rendered, from, to);
  if (exact.count > 0) {
    return {
      state: { ...state, textEdits: addInspireTextEdit(state.textEdits, from, to) },
      reply: `Teks “${from}” diganti menjadi “${to}” (${exact.count} tempat).`,
      changed: true,
      understood: true,
    };
  }

  if (existingExact) {
    if (existingExact.to === to) {
      return { state, reply: `Teks “${from}” sudah diganti menjadi “${to}”.`, changed: false, understood: true };
    }
    const probe = replaceTextNode(rendered, existingExact.to, to, Boolean(existingExact.partial));
    if (probe.count > 0) {
      const edits = state.textEdits.map((edit) => (edit === existingExact ? { ...edit, to } : edit));
      return {
        state: { ...state, textEdits: edits },
        reply: `Teks “${from}” diganti menjadi “${to}” (${probe.count} tempat).`,
        changed: true,
        understood: true,
      };
    }
  }

  if (existingPartial) {
    if (existingPartial.to.toLowerCase() === to.toLowerCase()) {
      return { state, reply: `Teks “${from}” sudah diganti menjadi “${to}”.`, changed: false, understood: true };
    }
    const probe = replaceTextNode(rendered, existingPartial.to, to, true);
    if (probe.count > 0) {
      const edits = state.textEdits.map((edit) => (edit === existingPartial ? { ...edit, to } : edit));
      return {
        state: { ...state, textEdits: edits },
        reply: `Teks “${from}” diganti menjadi “${to}” (${probe.count} kemunculan).`,
        changed: true,
        understood: true,
      };
    }
  }

  if (from.length >= 2) {
    const partial = replaceTextNode(rendered, from, to, true);
    if (partial.count > 0) {
      return {
        state: { ...state, textEdits: addInspireTextEdit(state.textEdits, from, to, true) },
        reply: `Teks “${from}” diganti menjadi “${to}” (${partial.count} kemunculan).`,
        changed: true,
        understood: true,
      };
    }
  }

  return {
    state,
    reply: `Teks “${from}” tidak ditemukan di halaman. Pastikan tulisannya sama persis dengan yang tampil di pratinjau.`,
    changed: false,
    understood: true,
  };
}

const STYLE_VALUE_RE =
  /^(?:lebih\s+)?(?:besar|kecil|tebal|tipis|miring|rata|kapital|uppercase|lowercase|center|tengah|kanan|kiri|outline|transparan|kapsul|pill|kotak|persegi|bulat|gelap|terang|modern|elegan|editorial|tech|ramah|friendly)\b/i;

function parseElementTextEdit(instruction: string): { target: InspireElementTarget; text: string } | null {
  const patterns: { re: RegExp; target: InspireElementTarget }[] = [
    {
      re: /^(?:ganti|ubah|tukar|edit|set|tentukan|jadikan|buat)\s+(?:(?:teks|tulisan|label|text)\s+)?(?:tombol(?:\s+(?:utama|hero|aksi|cta))?|button(?:\s+(?:utama|hero|primary))?|cta|call to action)\s*(?:menjadi|jadi|ke|dengan|to|=|:)\s*([\s\S]+)$/i,
      target: "cta",
    },
    {
      re: /^(?:ganti|ubah|tukar|edit|set|tentukan|jadikan|buat)\s+(?:(?:teks|tulisan|text)\s+)?(?:subjudul|sub-judul|subtitle|tagline|deskripsi(?:\s+(?:hero|singkat|utama|produk))?|lead(?:\s+hero)?|paragraf\s+(?:pembuka|utama|hero)|teks\s+pembuka|keterangan(?:\s+hero)?)\s*(?:menjadi|jadi|ke|dengan|to|=|:)\s*([\s\S]+)$/i,
      target: "hero-lead",
    },
    {
      re: /^(?:ganti|ubah|tukar|edit|set|tentukan|jadikan|buat)\s+(?:(?:teks|tulisan|text)\s+)?(?:judul(?:\s+(?:hero|utama|halaman|situs|besar|website|web))?|headline|headlines|title)\s*(?:menjadi|jadi|ke|dengan|to|=|:)\s*([\s\S]+)$/i,
      target: "hero-title",
    },
  ];
  const trimmed = instruction.trim();
  for (const item of patterns) {
    const match = item.re.exec(trimmed);
    if (!match) continue;
    const raw = match[1].trim();
    const quoted = /^["“”'‘’`][\s\S]*["“”'‘’`]$/.test(raw);
    const text = quoted ? raw.slice(1, -1).trim() : raw;
    if (!text) continue;
    if (!quoted && STYLE_VALUE_RE.test(text)) continue;
    if (!quoted && item.target === "cta" && COLOR_WORD_RE.test(text)) continue;
    if (!quoted && item.target === "cta" && /^#[0-9a-f]{3,6}\b/i.test(text)) continue;
    return { target: item.target, text };
  }
  return null;
}

function applyElementText(state: InspireState, target: InspireElementTarget, text: string): SingleResult {
  const label = INSPIRE_ELEMENT_LABELS[target];
  const value = text.trim();
  if (!value) {
    return { state, reply: `Teks untuk ${label.toLowerCase()} tidak boleh kosong.`, changed: false, understood: true };
  }
  const location = locateInspireElement(state.baseHtml, target);
  if (!location) {
    return {
      state,
      reply: `${label} tidak ditemukan di kode sumber halaman ini.`,
      changed: false,
      understood: true,
    };
  }
  const existing = (state.elementEdits ?? []).find((edit) => edit.target === target);
  if (existing?.text === value) {
    return { state, reply: `${label} sudah bertuliskan “${value}”.`, changed: false, understood: true };
  }
  const rest = (state.elementEdits ?? []).filter((edit) => edit.target !== target);
  if (value === location.text.trim()) {
    if (!existing) {
      return { state, reply: `${label} sudah bertuliskan “${value}”.`, changed: false, understood: true };
    }
    return {
      state: { ...state, elementEdits: rest.length > 0 ? rest : undefined },
      reply: `${label} dikembalikan ke teks asli “${value}”.`,
      changed: true,
      understood: true,
    };
  }
  return {
    state: { ...state, elementEdits: [...rest, { target, text: value }] },
    reply: `${label} diganti menjadi “${value}”.`,
    changed: true,
    understood: true,
  };
}

/* ------------------------------------------------------------------ */
/* Button style tweaks                                                 */
/* ------------------------------------------------------------------ */

type ButtonTweak = NonNullable<InspireTweaks["buttons"]>;
const BUTTON_TWEAK_LABELS: Record<ButtonTweak, string> = {
  pill: "kapsul",
  square: "kotak",
  outline: "outline",
  big: "lebih besar",
  small: "lebih kecil",
};

function handleButtons(state: InspireState, lower: string, instruction: string): SingleResult | null {
  if (/^(?:ganti|ubah|tukar|edit)\s+(?:teks|tulisan|label|text)\b/i.test(instruction.trim())) return null;
  if (!/\b(tombol|tombolnya|button|buttons|cta)\b/.test(lower)) return null;
  const reset = RESET_RE.test(lower);
  const outline = /\b(outline|transparan|garis|ghost|tanpa latar|tanpa background|no background|border only|kerangka)\b/.test(
    lower,
  );
  const pill = /\b(kapsul|pill|bulat penuh|bulat|rounded-full|membulat)\b/.test(lower);
  const square = /\b(kotak|persegi|square|siku|tajam|kaku)\b/.test(lower);
  const small = /\b(kecil|kecilkan|perkecil|perkecilkan|kecilin|small|mini|lebih kecil|kurus)\b/.test(lower);
  const big = /\b(besar|besarkan|perbesar|perbesarkan|besarin|big|large|lebih besar|lebih panjang|gemuk|bongsor)\b/.test(
    lower,
  );
  if (!reset && !outline && !pill && !square && !small && !big) return null;

  let next: ButtonTweak | null = null;
  if (outline) next = "outline";
  else if (pill) next = "pill";
  else if (square) next = "square";
  else if (small) next = "small";
  else if (big) next = "big";

  const current = state.tweaks?.buttons;
  if (!next) {
    if (!current) {
      return { state, reply: "Gaya tombol sudah mengikuti desain asli.", changed: false, understood: true };
    }
    return {
      state: withTweaks(state, { buttons: undefined }),
      reply: "Gaya tombol dikembalikan ke bawaan.",
      changed: true,
      understood: true,
    };
  }
  if (current === next) {
    return { state, reply: `Gaya tombol sudah ${BUTTON_TWEAK_LABELS[next]}.`, changed: false, understood: true };
  }
  return {
    state: withTweaks(state, { buttons: next }),
    reply: `Gaya tombol diubah ke ${BUTTON_TWEAK_LABELS[next]}.`,
    changed: true,
    understood: true,
  };
}

/* ------------------------------------------------------------------ */
/* Sections: add, hide, show, reset                                    */
/* ------------------------------------------------------------------ */

function parseOrdinalIndex(lower: string, total: number): number | null {
  const word =
    /\b(pertama|kesatu|kedua|ketiga|keempat|kelima|keenam|ketujuh|kedelapan|kesembilan|kesepuluh)\b/.exec(lower);
  if (word) return ORDINAL_WORDS[word[1]] - 1;
  if (/\b(terakhir|terakhirnya|paling akhir|paling bawah)\b/.test(lower)) return total - 1;
  const num = /\b(?:bagian|section|seksi|blok|nomor)\s*(?:ke[-\s]?|#)?(\d{1,2})\b/.exec(lower);
  if (num) return Number(num[1]) - 1;
  return null;
}

function resetSections(state: InspireState): SingleResult {
  const hiddenCount = state.hiddenSections.length;
  const addedCount = state.addedSections.length;
  const cloneCount = state.sectionClones?.length ?? 0;
  if (hiddenCount === 0 && addedCount === 0 && cloneCount === 0 && !state.blockOrder) {
    return { state, reply: "Bagian halaman sudah dalam kondisi awal.", changed: false, understood: true };
  }
  return {
    state: {
      ...state,
      hiddenSections: [],
      addedSections: [],
      blockOrder: undefined,
      sectionClones: undefined,
    },
    reply:
      `Semua perubahan bagian direset (${hiddenCount} bagian ditampilkan lagi, ${addedCount} bagian tambahan` +
      `${cloneCount > 0 ? ` dan ${cloneCount} duplikat` : ""} dihapus).`,
    changed: true,
    understood: true,
  };
}

/* ------------------------------------------------------------------ */
/* Content language (ID / EN)                                          */
/* ------------------------------------------------------------------ */

function handleContentLang(state: InspireState, lower: string): SingleResult | null {
  const enRe =
    /\b(?:bahasa(?:nya)?\s+(?:inggris|english)|(?:ganti|ubah|pakai|gunakan|set|jadi(?:kan)?)\s+(?:bahasa|language|konten|copy)\s+(?:bagian\s+|tambahan\s+)?(?:ke\s+|jadi\s+|menjadi\s+)?(?:inggris|english)|(?:konten|copy|teks|section|bagian)\s+(?:bahasa\s+)?(?:inggris|english)|english\s+(?:copy|content|sections?|text)|in\s+english)\b/;
  const idRe =
    /\b(?:bahasa(?:nya)?\s+(?:indonesia|indonesian)|(?:ganti|ubah|pakai|gunakan|set|jadi(?:kan)?)\s+(?:bahasa|language|konten|copy)\s+(?:bagian\s+|tambahan\s+)?(?:ke\s+|jadi\s+|menjadi\s+)?(?:indonesia|indonesian)|(?:konten|copy|teks|section|bagian)\s+(?:bahasa\s+)?(?:indonesia|indonesian)|indonesian\s+(?:copy|content|sections?|text))\b/;
  const enMatch = enRe.exec(lower);
  const idMatch = idRe.exec(lower);
  if (!enMatch && !idMatch) return null;
  const target: "id" | "en" =
    enMatch && idMatch ? (enMatch.index > idMatch.index ? "en" : "id") : enMatch ? "en" : "id";
  const current = state.contentLang ?? "id";
  const label = target === "en" ? "Inggris" : "Indonesia";
  if (current === target) {
    return { state, reply: `Bahasa konten bagian tambahan sudah ${label}.`, changed: false, understood: true };
  }
  const hasAdded = state.addedSections.length > 0;
  return {
    state: { ...state, contentLang: target },
    reply: hasAdded
      ? `Bahasa konten bagian tambahan diubah ke ${label}.`
      : `Bahasa konten diatur ke ${label} (berlaku saat kamu menambah bagian baru).`,
    changed: true,
    understood: true,
  };
}

/* ------------------------------------------------------------------ */
/* Section reorder / duplicate commands                                */
/* ------------------------------------------------------------------ */

function handleSectionOps(state: InspireState, lower: string): SingleResult | null {
  const dupWord = /\b(duplikat(?:kan)?|gandakan|duplicate|clone|kopi|salin)\b/.test(lower);
  const moveWord = /\b(pindah(?:kan)?|geser|naikkan|turunkan|move|swap|tukar|urutkan)\b/.test(lower);
  if (!dupWord && !moveWord) return null;
  const hasTargetWord =
    /\b(bagian|section|seksi|blok|hero|navbar|footer|pricing|faq|testimoni|fitur|keunggulan|statistik|tim|kontak|galeri|proses|cta)\b/.test(
      lower,
    );
  if (!hasTargetWord) return null;

  const blocks = detectInspireBlocks(state.baseHtml);
  const clones = state.sectionClones ?? [];
  const hidden = new Set(state.hiddenSections);
  const tokens = resolveBlockTokens(blocks, clones, state.blockOrder);
  const blockMap = new Map(blocks.map((block) => [block.key, block]));
  const sourceKeyOf = (token: string): string => {
    if (!token.startsWith("clone:")) return token;
    return clones.find((clone) => clone.id === token.slice(6))?.sourceKey ?? "";
  };
  const visible = tokens.filter((token) => !hidden.has(sourceKeyOf(token)));
  const kinds = detectSectionKinds(lower);

  let targetToken: string | null = null;
  let targetAddedId: string | null = null;
  if (kinds.length > 0) {
    const kind = kinds[0];
    const found = visible.find((token) => blockMap.get(sourceKeyOf(token))?.kind === kind);
    if (found) targetToken = found;
    else {
      const added = state.addedSections.find((item) => item.kind === kind);
      if (added) targetAddedId = added.id;
    }
  } else {
    const ordinal = parseOrdinalIndex(lower, visible.length);
    if (ordinal !== null && ordinal >= 0 && ordinal < visible.length) targetToken = visible[ordinal];
  }
  if (!targetToken && !targetAddedId) {
    return {
      state,
      reply: "Bagian yang dimaksud tidak ditemukan. Sebut nama bagian (mis. hero, pricing, footer) atau nomornya.",
      changed: false,
      understood: true,
    };
  }

  const labelFor = (): string => {
    if (targetAddedId) {
      const added = state.addedSections.find((item) => item.id === targetAddedId);
      return added ? INSPIRE_SECTION_LABELS[added.kind] : "Tambahan";
    }
    const block = blockMap.get(sourceKeyOf(targetToken as string));
    return block ? INSPIRE_SECTION_LABELS[block.kind] : "Bagian";
  };
  const label = labelFor();

  if (dupWord) {
    if (targetAddedId) {
      const index = state.addedSections.findIndex((item) => item.id === targetAddedId);
      const source = state.addedSections[index];
      const id = `add_${source.kind}_${Date.now().toString(36)}_${state.addedSections.length}`;
      const next = [...state.addedSections.slice(0, index + 1), { id, kind: source.kind }, ...state.addedSections.slice(index + 1)];
      return {
        state: { ...state, addedSections: next },
        reply: `Bagian ${label} diduplikasi.`,
        changed: true,
        understood: true,
      };
    }
    const token = targetToken as string;
    const sourceKey = sourceKeyOf(token);
    const id = `clone_${Date.now().toString(36)}_${clones.length}`;
    const tokenIndex = tokens.indexOf(token);
    const nextTokens = tokens.slice();
    nextTokens.splice(tokenIndex + 1, 0, `clone:${id}`);
    return {
      state: {
        ...state,
        sectionClones: [...clones, { id, sourceKey }],
        blockOrder: nextTokens,
      },
      reply: `Bagian ${label} diduplikasi tepat di bawahnya.`,
      changed: true,
      understood: true,
    };
  }

  // Move up / down.
  const base = lower.replace(/\b(geser|pindah(?:kan)?|move|urutkan)\b/g, " ").trim();
  const isUp =
    /\b(ke\s+atas|atas|naik(?:kan)?|sebelum(?:nya)?|di\s+atas|move\s+up|up)\b/.test(base) ||
    /\bnaik\b/.test(lower);
  const isDown =
    /\b(ke\s+ bawah|bawah|turun(?:kan)?|setelah(?:nya)?|di\s+bawah|move\s+down|down)\b/.test(base) ||
    /\bturun\b/.test(lower);
  const direction = isUp && !isDown ? "up" : isDown && !isUp ? "down" : null;
  if (!direction) {
    return {
      state,
      reply: `Sebutkan arah pemindahan, mis. “pindah bagian ${label} ke atas” atau “ke bawah”.`,
      changed: false,
      understood: true,
    };
  }

  if (targetAddedId) {
    const index = state.addedSections.findIndex((item) => item.id === targetAddedId);
    const swapWith = direction === "up" ? index - 1 : index + 1;
    if (swapWith < 0 || swapWith >= state.addedSections.length) {
      return {
        state,
        reply: `Bagian ${label} sudah berada di urutan paling ${direction === "up" ? "atas" : "bawah"}.`,
        changed: false,
        understood: true,
      };
    }
    const next = state.addedSections.slice();
    [next[index], next[swapWith]] = [next[swapWith], next[index]];
    return {
      state: { ...state, addedSections: next },
      reply: `Bagian ${label} dipindahkan ke ${direction === "up" ? "atas" : "bawah"}.`,
      changed: true,
      understood: true,
    };
  }

  const token = targetToken as string;
  const visibleIndex = visible.indexOf(token);
  const neighborIndex = direction === "up" ? visibleIndex - 1 : visibleIndex + 1;
  if (neighborIndex < 0 || neighborIndex >= visible.length) {
    return {
      state,
      reply: `Bagian ${label} sudah berada di urutan paling ${direction === "up" ? "atas" : "bawah"}.`,
      changed: false,
      understood: true,
    };
  }
  const neighbor = visible[neighborIndex];
  const nextTokens = tokens.slice();
  const fromIndex = nextTokens.indexOf(token);
  const toIndex = nextTokens.indexOf(neighbor);
  [nextTokens[fromIndex], nextTokens[toIndex]] = [nextTokens[toIndex], nextTokens[fromIndex]];
  return {
    state: { ...state, blockOrder: nextTokens },
    reply: `Bagian ${label} dipindahkan ke ${direction === "up" ? "atas" : "bawah"}.`,
    changed: true,
    understood: true,
  };
}

function handleSections(state: InspireState, lower: string): SingleResult | null {
  const addIntent = /\b(tambah|tambahkan|tambahin|tambahahi|pasang|sisipkan|masukkan|insert|append|add)\b/.test(lower);
  const hideIntent =
    /\b(hapus|hilangkan|buang|remove|singkirkan|tanpa|sembunyikan|sembunyiin|hide|disable|matikan)\b/.test(lower);
  const showIntent =
    /\b(tampilkan|tampilin|munculkan|tunjukkan|perlihatkan|show|unhide|aktifkan|nyalakan|restore|kembalikan|balikkan|buka)\b/.test(
      lower,
    );
  const resetWord = RESET_RE.test(lower);
  const hasSectionWord = /\b(bagian|section|seksi|blok)\b/.test(lower);
  const allWord = /\b(semua|semuanya|all)\b/.test(lower);
  const kinds = detectSectionKinds(lower);
  const blocks = detectInspireBlocks(state.baseHtml);
  const trimmed = lower.trim();
  const allSectionsTarget =
    allWord &&
    (hasSectionWord ||
      /^(?:tolong\s+)?(?:tampilkan|tampilin|munculkan|tunjukkan|unhide|show|sembunyikan|sembunyiin|hide|hapus|hilangkan)\s+(?:semua|semuanya|all)(?:\s+bagian|\s+section)?$/i.test(
        trimmed,
      ));

  if (allSectionsTarget) {
    const isReset = /^(?:reset|bersihkan)\b/.test(trimmed) || /\breset\s+(?:semua\s+)?bagian\b/.test(trimmed);
    if (isReset) return resetSections(state);
    if (showIntent && !hideIntent) {
      if (state.hiddenSections.length === 0) {
        return { state, reply: "Semua bagian sudah tampil di halaman.", changed: false, understood: true };
      }
      return {
        state: { ...state, hiddenSections: [] },
        reply: `Semua bagian ditampilkan kembali (${state.hiddenSections.length} bagian).`,
        changed: true,
        understood: true,
      };
    }
    if (hideIntent && !addIntent) {
      const hiddenKeys = blocks.map((block) => block.key);
      const allHidden =
        blocks.length > 0 &&
        hiddenKeys.every((key) => state.hiddenSections.includes(key)) &&
        state.addedSections.length === 0;
      if (allHidden) {
        return { state, reply: "Semua bagian sudah disembunyikan.", changed: false, understood: true };
      }
      const addedNote = state.addedSections.length > 0 ? ` dan ${state.addedSections.length} bagian tambahan dihapus` : "";
      return {
        state: { ...state, hiddenSections: hiddenKeys, addedSections: [] },
        reply: `Semua ${blocks.length} bagian disembunyikan${addedNote}.`,
        changed: true,
        understood: true,
      };
    }
  }

  if (kinds.length === 0 && /^(?:reset|bersihkan)\b/.test(trimmed) && hasSectionWord) {
    return resetSections(state);
  }

  if (!addIntent && !hideIntent && !showIntent) return null;
  if (showIntent && !addIntent && !hideIntent && resetWord && kinds.length === 0 && !hasSectionWord) return null;

  if (kinds.length === 0) {
    if (hideIntent || showIntent) {
      const index = parseOrdinalIndex(lower, blocks.length);
      if (index === null) {
        const showAgain = showIntent && !hideIntent && /\b(lagi|kembali|tadi|sebelumnya|barusan|itu|dihapus|disembunyikan)\b/.test(lower);
        if (showAgain) {
          if (state.hiddenSections.length === 0) {
            return { state, reply: "Tidak ada bagian tersembunyi yang bisa ditampilkan.", changed: false, understood: true };
          }
          const targetKey = [...state.hiddenSections].reverse().find((key) => blocks.some((block) => block.key === key));
          if (!targetKey) {
            return {
              state: { ...state, hiddenSections: [] },
              reply: "Daftar bagian tersembunyi dibersihkan.",
              changed: true,
              understood: true,
            };
          }
          const targetBlock = blocks.find((block) => block.key === targetKey);
          const targetLabel = targetBlock
            ? `${INSPIRE_SECTION_LABELS[targetBlock.kind]}${targetBlock.heading ? ` (“${targetBlock.heading}”)` : ""}`
            : targetKey;
          return {
            state: { ...state, hiddenSections: state.hiddenSections.filter((key) => key !== targetKey) },
            reply: `Bagian ${targetLabel} ditampilkan kembali.`,
            changed: true,
            understood: true,
          };
        }
        return null;
      }
      if (blocks.length === 0) {
        return { state, reply: "Tidak ada bagian yang terdeteksi di halaman ini.", changed: false, understood: true };
      }
      if (index < 0 || index >= blocks.length) {
        return {
          state,
          reply: `Bagian nomor ${index + 1} tidak ditemukan (halaman punya ${blocks.length} bagian).`,
          changed: false,
          understood: true,
        };
      }
      const block = blocks[index];
      const label = `${INSPIRE_SECTION_LABELS[block.kind]}${block.heading ? ` (“${block.heading}”)` : ""}`;
      const hidden = new Set(state.hiddenSections);
      if (hideIntent && !showIntent) {
        if (hidden.has(block.key)) {
          return {
            state,
            reply: `Bagian ke-${index + 1} (${label}) sudah disembunyikan.`,
            changed: false,
            understood: true,
          };
        }
        hidden.add(block.key);
        return {
          state: { ...state, hiddenSections: [...hidden] },
          reply: `Bagian ke-${index + 1} (${label}) dihapus dari tampilan.`,
          changed: true,
          understood: true,
        };
      }
      if (showIntent && !hideIntent) {
        if (!hidden.has(block.key)) {
          return {
            state,
            reply: `Bagian ke-${index + 1} (${label}) sudah tampil di halaman.`,
            changed: false,
            understood: true,
          };
        }
        hidden.delete(block.key);
        return {
          state: { ...state, hiddenSections: [...hidden] },
          reply: `Bagian ke-${index + 1} (${label}) ditampilkan kembali.`,
          changed: true,
          understood: true,
        };
      }
    }
    return null;
  }

  if (hideIntent && !addIntent) {
    const addedOnly = /\b(tambahan|tambahanmu|tambahan nya|yang ditambah|added|extra)\b/.test(lower);
    const detectedOnly = /\b(asli|bawaan|dari sumber|source|sumber)\b/.test(lower);
    const hidden = new Set(state.hiddenSections);
    let added = state.addedSections.slice();
    let addedRemoved = 0;
    const changedLabels: string[] = [];
    const alreadyLabels: string[] = [];
    const missingLabels: string[] = [];
    for (const kind of kinds) {
      const label = INSPIRE_SECTION_LABELS[kind];
      const ofKind = blocks.filter((block) => block.kind === kind);
      const visible = ofKind.filter((block) => !hidden.has(block.key));
      const hiddenOnes = ofKind.filter((block) => hidden.has(block.key));
      const matchingAdded = added.filter((item) => item.kind === kind);
      let did = false;
      if (!addedOnly && visible.length > 0) {
        for (const block of visible) hidden.add(block.key);
        did = true;
        changedLabels.push(label);
      }
      if (!detectedOnly && matchingAdded.length > 0) {
        added = added.filter((item) => item.kind !== kind);
        addedRemoved += matchingAdded.length;
        did = true;
        if (!changedLabels.includes(label)) changedLabels.push(label);
      }
      if (!did) {
        if (addedOnly) missingLabels.push(label);
        else if (hiddenOnes.length > 0) alreadyLabels.push(label);
        else missingLabels.push(label);
      }
    }
    const notes: string[] = [];
    if (alreadyLabels.length > 0) notes.push(`Bagian ${alreadyLabels.join(", ")} sudah disembunyikan.`);
    if (missingLabels.length > 0) {
      notes.push(
        `Bagian ${addedOnly ? "tambahan " : ""}${missingLabels.join(", ")} tidak ditemukan di ${addedOnly ? "daftar bagian tambahan" : "kode sumber"}.`,
      );
    }
    if (changedLabels.length > 0) {
      const extra = addedRemoved > 0 ? ` (${addedRemoved} bagian tambahan ikut dihapus)` : "";
      return {
        state: { ...state, hiddenSections: [...hidden], addedSections: added },
        reply: `Bagian ${changedLabels.join(", ")} dihapus dari tampilan${extra}.${notes.length > 0 ? ` ${notes.join(" ")}` : ""}`,
        changed: true,
        understood: true,
      };
    }
    return { state, reply: notes.join(" ") || "Tidak ada bagian yang berubah.", changed: false, understood: true };
  }

  if (showIntent && !addIntent && !hideIntent) {
    const hidden = new Set(state.hiddenSections);
    const changedLabels: string[] = [];
    const alreadyLabels: string[] = [];
    const missingLabels: string[] = [];
    for (const kind of kinds) {
      const label = INSPIRE_SECTION_LABELS[kind];
      const ofKind = blocks.filter((block) => block.kind === kind);
      const hiddenOnes = ofKind.filter((block) => hidden.has(block.key));
      if (hiddenOnes.length > 0) {
        for (const block of hiddenOnes) hidden.delete(block.key);
        changedLabels.push(label);
      } else if (ofKind.length > 0 || state.addedSections.some((item) => item.kind === kind)) {
        alreadyLabels.push(label);
      } else {
        missingLabels.push(label);
      }
    }
    const notes: string[] = [];
    if (alreadyLabels.length > 0) notes.push(`Bagian ${alreadyLabels.join(", ")} sudah tampil di halaman.`);
    if (missingLabels.length > 0) notes.push(`Bagian ${missingLabels.join(", ")} tidak ditemukan di kode sumber.`);
    if (changedLabels.length > 0) {
      return {
        state: { ...state, hiddenSections: [...hidden] },
        reply: `Bagian ${changedLabels.join(", ")} ditampilkan kembali.${notes.length > 0 ? ` ${notes.join(" ")}` : ""}`,
        changed: true,
        understood: true,
      };
    }
    return { state, reply: notes.join(" ") || "Tidak ada bagian yang ditampilkan.", changed: false, understood: true };
  }

  if (addIntent && !hideIntent) {
    const addableKinds: InspireAddKind[] = [];
    const nonAddable: InspireSectionKind[] = [];
    for (const kind of kinds) {
      if (INSPIRE_ADD_SECTIONS.some((item) => item.id === kind)) addableKinds.push(kind as InspireAddKind);
      else nonAddable.push(kind);
    }
    if (addableKinds.length === 0) {
      return {
        state,
        reply: `Bagian ${nonAddable.map((kind) => INSPIRE_SECTION_LABELS[kind]).join(", ")} tidak tersedia sebagai bagian tambahan. Yang bisa ditambahkan: ${INSPIRE_ADD_SECTIONS.map((item) => item.label).join(", ")}.`,
        changed: false,
        understood: true,
      };
    }
    const allowDuplicate = /\b(lagi|dua|2|second|kedua|duplikat)\b/.test(lower);
    const added = state.addedSections.slice();
    const addedLabels: string[] = [];
    const notes: string[] = [];
    for (const kind of addableKinds) {
      const label = INSPIRE_SECTION_LABELS[kind];
      if (!allowDuplicate && added.some((item) => item.kind === kind)) {
        notes.push(`Bagian ${label} sudah pernah ditambahkan.`);
        continue;
      }
      const id = `add_${kind}_${Date.now().toString(36)}_${added.length}`;
      added.push({ id, kind });
      addedLabels.push(label);
    }
    if (nonAddable.length > 0) {
      notes.push(
        `Bagian ${nonAddable.map((kind) => INSPIRE_SECTION_LABELS[kind]).join(", ")} tidak bisa ditambahkan otomatis.`,
      );
    }
    if (addedLabels.length > 0) {
      return {
        state: { ...state, addedSections: added },
        reply: `Bagian ${addedLabels.join(", ")} ditambahkan ke halaman.${notes.length > 0 ? ` ${notes.join(" ")}` : ""}`,
        changed: true,
        understood: true,
      };
    }
    return { state, reply: notes.join(" ") || "Tidak ada bagian yang ditambahkan.", changed: false, understood: true };
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* Global reset & help                                                 */
/* ------------------------------------------------------------------ */

function isCleanState(state: InspireState): boolean {
  const hasTweaks =
    Boolean(state.tweaks) &&
    (Object.keys(state.tweaks ?? {}) as (keyof InspireTweaks)[]).some((key) => state.tweaks?.[key] !== undefined);
  return (
    state.tone === "original" &&
    state.geometry === "original" &&
    state.font === "original" &&
    state.hiddenSections.length === 0 &&
    state.addedSections.length === 0 &&
    state.textEdits.length === 0 &&
    (state.elementEdits?.length ?? 0) === 0 &&
    (state.elementStyles?.length ?? 0) === 0 &&
    (state.imageEdits?.length ?? 0) === 0 &&
    (state.sectionClones?.length ?? 0) === 0 &&
    !state.blockOrder &&
    !hasTweaks
  );
}

function handleFullReset(state: InspireState, lower: string): SingleResult | null {
  const trimmed = lower.trim();
  const bareReset = /^(?:reset|ulang|mulai ulang|dari awal|clear|bersihkan)(?:\s+(?:semua|dulu|dong|ya|saja))*$/.test(trimmed);
  const resetWord = /\b(reset|kembalikan|balikkan|bersihkan|restore|clear)\b/.test(trimmed);
  const clearAll = /^hapus\s+semua(?:\s+(?:perubahan|edit|editan|setting|pengaturan))?$/.test(trimmed);
  if (!resetWord && !bareReset && !clearAll) return null;
  if (
    !bareReset &&
    !clearAll &&
    !/\b(semua|semuanya|all|everything|desain|tampilan|halaman|karya|perubahan|edit|awal|total)\b/.test(trimmed)
  ) {
    return null;
  }
  if (
    /\b(teks|tulisan|text|warna|color|tone|font|huruf|tipografi|bentuk|sudut|geometri|jarak|spasi|bagian|section|tema|theme|tombol|button|bayangan|shadow|animasi|animation|judul|heading)\b/.test(
      trimmed,
    )
  ) {
    return null;
  }
  if (isCleanState(state)) {
    return { state, reply: "Tampilan sudah dalam kondisi awal.", changed: false, understood: true };
  }
  const analysis = analyzeInspireSource(state.baseHtml, state.sourceName);
  return {
    state: {
      ...state,
      tone: "original",
      customPrimary: analysis.primary,
      customAccent: analysis.accent,
      geometry: "original",
      font: "original",
      hiddenSections: [],
      addedSections: [],
      textEdits: [],
      elementEdits: undefined,
      tweaks: undefined,
      blockOrder: undefined,
      sectionClones: undefined,
      elementStyles: undefined,
      imageEdits: undefined,
    },
    reply: "Semua perubahan visual dan teks dikembalikan ke kondisi awal halaman.",
    changed: true,
    understood: true,
  };
}

function isHelpCommand(lower: string): boolean {
  const trimmed = lower.trim();
  if (["?", "help", "bantuan", "menu"].includes(trimmed)) return true;
  return (
    trimmed.length <= 90 &&
    /\b(help|bantuan|bantu|menu perintah|daftar perintah|perintah apa saja|perintah yang didukung|apa yang bisa (kamu|anda|aku)?\s*lakukan|bisa apa saja|kemampuanmu|command list|commands?)\b/.test(
      trimmed,
    )
  );
}

/* ------------------------------------------------------------------ */
/* Theme (dark / light)                                                */
/* ------------------------------------------------------------------ */

function handleTheme(state: InspireState, lower: string): SingleResult | null {
  const analysis = analyzeInspireSource(state.baseHtml, state.sourceName);
  const natural: "dark" | "light" = analysis.isDark ? "dark" : "light";
  const trimmed = lower.trim();
  const hitamPutih = /\bhitam\s+putih\b/.test(lower);
  const darkWord = /\b(gelap|gelapin|dark|malam|hitam)\b/.test(lower);
  const lightWord = /\b(terang|cerah|terangin|light|siang|putih)\b/.test(lower);
  const explicitColorTone =
    /\b(warna|tone|palet|color)\b/.test(lower) &&
    /\b(ungu|biru|hijau|merah|oranye|orange|kuning|emas|pink|violet|purple|tosca|teal|cyan|amber|lime|coklat|cokelat|brown|lime)\b/.test(
      lower,
    );
  const moreDark = /\b(lebih gelap|lebih redup|gelapin|gelapkan)\b/.test(lower);
  const moreLight = /\b(lebih terang|lebih cerah|terangin|cerahkan|lebih putih)\b/.test(lower);
  const exactDark = /^(?:tolong\s+)?(?:(?:buat|bikin|jadikan|pakai|gunakan)\s+)?(?:tema\s+|mode\s+)?(?:gelap|dark|malam)$/i.test(trimmed);
  const exactLight = /^(?:tolong\s+)?(?:(?:buat|bikin|jadikan|pakai|gunakan)\s+)?(?:tema\s+|mode\s+)?(?:terang|cerah|light|siang)$/i.test(trimmed);
  const themeDarkPhrase =
    /\b(?:tema|mode|theme)\b[^.?!]*\b(?:gelap|dark|malam)\b/.test(lower) ||
    /\b(?:gelap|dark|malam)\b[^.?!]*\b(?:tema|mode|theme)\b/.test(lower) ||
    /\b(?:gelap|dark)\s+mode\b/.test(lower) ||
    /\b(?:background|latar)\b[^.?!]*\b(?:gelap|dark|hitam|malam)\b/.test(lower);
  const themeLightPhrase =
    !hitamPutih &&
    (/\b(?:tema|mode|theme)\b[^.?!]*\b(?:terang|light|cerah|siang|putih)\b/.test(lower) ||
      /\b(?:terang|light|cerah)\b[^.?!]*\b(?:tema|mode|theme)\b/.test(lower) ||
      /\b(?:light)\s+mode\b/.test(lower) ||
      /\b(?:background|latar)\b[^.?!]*\b(?:terang|cerah|putih|light)\b/.test(lower));
  const pageDark =
    !explicitColorTone && /\b(?:halaman|tampilan|page|website|situs|semua)\b[^.?!]*\b(?:gelap|dark)\b/.test(lower);
  const pageLight =
    !explicitColorTone &&
    !hitamPutih &&
    /\b(?:halaman|tampilan|page|website|situs|semua)\b[^.?!]*\b(?:terang|cerah|light)\b/.test(lower);
  const explicitDark = !hitamPutih && (exactDark || moreDark || themeDarkPhrase || pageDark);
  const explicitLight = !hitamPutih && (exactLight || moreLight || themeLightPhrase || pageLight);
  const themeReset =
    /\b(tema|theme|mode|background|latar|tampilan|halaman)\b/.test(lower) &&
    RESET_RE.test(lower) &&
    !darkWord &&
    !lightWord;

  if (!explicitDark && !explicitLight && !themeReset) return null;

  if (themeReset) {
    const hasTheme = Boolean(state.tweaks?.theme);
    const hasTone = state.tone !== "original";
    if (!hasTheme && !hasTone) {
      return { state, reply: "Tema sudah mengikuti tampilan asli halaman.", changed: false, understood: true };
    }
    const next = withTweaks(state, { theme: undefined });
    const parts: string[] = [];
    if (hasTheme) parts.push("tema");
    if (hasTone) parts.push("warna");
    return {
      state: { ...next, tone: "original" },
      reply: `Tampilan asli halaman dikembalikan (${parts.join(" & ")}).`,
      changed: true,
      understood: true,
    };
  }

  const target: "dark" | "light" = explicitDark ? "dark" : "light";
  const current = state.tweaks?.theme;
  if (target === natural) {
    if (!current) {
      return {
        state,
        reply: `Halaman sudah bertema ${target === "dark" ? "gelap" : "terang"} bawaan.`,
        changed: false,
        understood: true,
      };
    }
    return {
      state: withTweaks(state, { theme: undefined }),
      reply: "Tema dikembalikan ke tampilan asli halaman.",
      changed: true,
      understood: true,
    };
  }
  if (current === target) {
    return {
      state,
      reply: `Tema ${target === "dark" ? "gelap" : "terang"} sudah aktif.`,
      changed: false,
      understood: true,
    };
  }
  return {
    state: withTweaks(state, { theme: target }),
    reply: `Tema halaman diubah ke ${target === "dark" ? "gelap" : "terang"} tanpa mengubah warna aksen.`,
    changed: true,
    understood: true,
  };
}

/* ------------------------------------------------------------------ */
/* Tone / colors                                                       */
/* ------------------------------------------------------------------ */

function handleTone(state: InspireState, instruction: string, lower: string): SingleResult | null {
  const hex = parseHexColor(instruction);
  const colorWordMatch = COLOR_WORD_RE.test(lower);
  const toneContext = /\b(warna|tone|nuansa|tema|palet|palette|color|colors|skema|scheme|cat)\b/.test(lower);
  const accent = /\b(aksen|accent|sekunder|secondary|pendukung)\b/.test(lower);
  const bareColor = new RegExp(`^\\s*(?:warna\\s+|tone\\s+)?${COLOR_WORDS}\\s*$`, "i").test(lower.trim());
  const verbColor = new RegExp(`\\b${VERB_WORDS}\\b[^.?!;]*\\b${COLOR_WORDS}\\b`, "i").test(lower);
  const resetWord = RESET_RE.test(lower);

  if (!hex && toneContext && resetWord && !colorWordMatch) {
    if (state.tone === "original") {
      return { state, reply: "Warna sudah memakai tone asli sumber.", changed: false, understood: true };
    }
    return {
      state: withTone(state, "original"),
      reply: "Warna dikembalikan ke tone asli sumber.",
      changed: true,
      understood: true,
    };
  }

  if (!hex && !(colorWordMatch && (toneContext || verbColor || bareColor || accent))) return null;

  if (accent) {
    let accentHex = hex;
    let colorName = "";
    if (!accentHex) {
      const named = NAMED_COLOR_HEX.find((item) => item.re.test(lower));
      if (named) {
        accentHex = named.hex;
        colorName = named.name;
      }
    }
    if (accentHex) {
      const normalized = normalizeHex(accentHex);
      if (normalized) {
        const analysis = analyzeInspireSource(state.baseHtml, state.sourceName);
        const colors = effectiveInspireColors(state, analysis);
        const primary = normalizeHex(state.tone === "custom" ? state.customPrimary : colors.primary) ?? colors.primary;
        if (
          state.tone === "custom" &&
          normalizeHex(state.customPrimary) === primary &&
          normalizeHex(state.customAccent) === normalized
        ) {
          return { state, reply: `Warna aksen sudah ${normalized.toUpperCase()}.`, changed: false, understood: true };
        }
        return {
          state: withTone(state, "custom", primary, normalized),
          reply: `Warna aksen diganti ke ${normalized.toUpperCase()}${colorName ? ` (${colorName})` : ""}; warna utama tetap ${primary.toUpperCase()}.`,
          changed: true,
          understood: true,
        };
      }
    }
  }

  if (hex) {
    const primary = normalizeHex(hex);
    if (primary) {
      const accentHex =
        state.tone === "custom" ? (normalizeHex(state.customAccent) ?? deriveAccent(primary)) : deriveAccent(primary);
      if (
        state.tone === "custom" &&
        normalizeHex(state.customPrimary) === primary &&
        normalizeHex(state.customAccent) === accentHex
      ) {
        return { state, reply: `Warna utama sudah ${primary.toUpperCase()}.`, changed: false, understood: true };
      }
      return {
        state: withTone(state, "custom", primary, accentHex),
        reply: `Warna utama diganti ke ${primary.toUpperCase()} dengan aksen ${accentHex.toUpperCase()}.`,
        changed: true,
        understood: true,
      };
    }
  }

  for (const item of TONE_PATTERNS) {
    if (item.re.test(lower)) {
      if (state.tone === item.tone) {
        return { state, reply: `Tone ${item.name} sudah aktif.`, changed: false, understood: true };
      }
      return {
        state: withTone(state, item.tone),
        reply: `Tone warna diganti ke ${item.name}.`,
        changed: true,
        understood: true,
      };
    }
  }

  if (toneContext && accent) {
    return {
      state,
      reply: "Sebutkan warna aksen, mis. “warna aksen #f97316” atau “aksen pink”.",
      changed: false,
      understood: true,
    };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Geometry & typography                                               */
/* ------------------------------------------------------------------ */

function handleGeometry(state: InspireState, lower: string): SingleResult | null {
  const trimmed = lower.trim();
  const hasFontWord = /\b(font|fonts|huruf|tipografi|typeface|jenis huruf)\b/.test(lower);
  const geoNoun =
    /\b(sudut|sudutnya|bentuk|geometri|radius|rounded|pojok|corner|corners|border-radius|kelengkungan|sisi)\b/.test(
      lower,
    );
  const geoAdj =
    /\b(brutal|neobrutal|neo-brutal|neobrutalism|brutalism|brutalist|kapsul|pill|tajam|siku|kotak|persegi|sharp|lembut|halus|soft|bulat|membulat|round|melingkar|lengkung|tegas|kaku)\b/.test(
      lower,
    );
  const bareGeo =
    /^(?:tolong\s+)?(?:(?:lebih|buat|bikin)\s+)?(?:lembut|halus|tajam|bulat|kapsul|brutal|kotak|siku|persegi|soft|sharp|round|pill)(?:\s+(?:dong|ya|saja|banget|sekali))?$/i.test(
      trimmed,
    );
  const verb = new RegExp(`\\b${VERB_WORDS}\\b|\\blebih\\b|\\bjadi\\b`, "i").test(lower);
  if (!geoNoun && !bareGeo && !(geoAdj && verb && !hasFontWord)) return null;
  if (hasFontWord && !geoNoun) return null;
  if (/\b(tombol|button)\b/.test(lower) && !geoNoun) return null;

  let geometry: InspireGeometryId | null = null;
  if (/\b(brutal|neobrutal|neo-brutal|neobrutalism|brutalism|brutalist)\b/.test(lower)) geometry = "brutal";
  else if (/\b(kapsul|pill)\b/.test(lower)) geometry = "pill";
  else if (/\b(tajam|siku|kotak|persegi|sharp|tegas|kaku|tanpa sudut|sudut 0)\b/.test(lower)) geometry = "sharp";
  else if (/\b(lebih lembut|lebih halus|lembut|halus|soft)\b/.test(lower)) geometry = "soft";
  else if (/\b(bulat|membulat|round|melingkar|lengkung|sudut besar|lebih bulat)\b/.test(lower)) geometry = "round";
  else if (RESET_RE.test(lower)) geometry = "original";

  if (!geometry) {
    if (geoNoun || bareGeo) {
      return {
        state,
        reply: `Pilih bentuk sudut: ${INSPIRE_GEOMETRIES.map((item) => item.name).join(", ")}. Contoh: “buat sudut kapsul”.`,
        changed: false,
        understood: true,
      };
    }
    return null;
  }
  if (state.geometry === geometry) {
    const name = INSPIRE_GEOMETRIES.find((item) => item.id === geometry)?.name ?? geometry;
    return { state, reply: `Bentuk sudut sudah memakai pilihan ${name}.`, changed: false, understood: true };
  }
  const name = INSPIRE_GEOMETRIES.find((item) => item.id === geometry)?.name ?? geometry;
  return {
    state: withGeometry(state, geometry),
    reply: `Bentuk sudut diganti ke ${name}.`,
    changed: true,
    understood: true,
  };
}

function handleFont(state: InspireState, lower: string): SingleResult | null {
  const hasFontWord = /\b(font|fonts|huruf|tipografi|typeface|jenis huruf)\b/.test(lower);
  const verbStyle = new RegExp(
    `\\b${VERB_WORDS}\\b[^.?!;]*\\b(serif|sans|sans-serif|monospace|editorial|elegan|elegant|futuristik|futuristic|tech|modern)\\b`,
    "i",
  ).test(lower);
  if (!hasFontWord && !verbStyle) return null;

  const resetWord = RESET_RE.test(lower);
  const hasStyleWord =
    /\b(elegan|elegant|mewah|luxury|lux|berkelas|premium|editorial|serif|klasik|classic|majalah|magazine|koran|newspaper|playfair|buku|book|tech|teknologi|technology|futuristik|futuristic|space grotesk|grotesk|grotesque|ibm plex|mono|monospace|koding|coding|developer|hacker|digital|ramah|friendly|santai|kasual|casual|ceria|playful|lucu|fun|hangat|warm|nunito|lembut|bulat|modern|bersih|clean|minimalis|minimalist|sans|jakarta|inter|neat|rapi)\b/.test(
      lower,
    );

  let font: InspireFontId | null = null;
  if (/\b(elegan|elegant|mewah|luxury|lux|dm serif|berkelas|premium)\b/.test(lower)) font = "elegant";
  else if (/\b(editorial|serif|klasik|classic|majalah|magazine|koran|newspaper|playfair|buku|book)\b/.test(lower)) {
    font = "editorial";
  } else if (
    /\b(tech|teknologi|technology|futuristik|futuristic|space grotesk|grotesk|grotesque|ibm plex|mono|monospace|koding|coding|developer|hacker|digital)\b/.test(
      lower,
    )
  ) {
    font = "tech";
  } else if (
    /\b(ramah|friendly|santai|kasual|casual|ceria|playful|lucu|fun|hangat|warm|nunito|lembut|bulat)\b/.test(lower)
  ) {
    font = "friendly";
  } else if (
    /\b(modern|bersih|clean|minimalis|minimalist|sans|sans-serif|jakarta|inter|plus jakarta|neat|rapi)\b/.test(lower)
  ) {
    font = "modern";
  } else if (resetWord && !hasStyleWord) {
    font = "original";
  }

  if (!font) {
    return {
      state,
      reply: `Sebutkan gaya font: ${INSPIRE_FONTS.filter((item) => item.id !== "original")
        .map((item) => item.name)
        .join(", ")}, atau “asli”. Contoh: “ganti font ke modern”.`,
      changed: false,
      understood: true,
    };
  }
  if (state.font === font) {
    return { state, reply: `Tipografi sudah memakai gaya ${FONT_NAMES[font]}.`, changed: false, understood: true };
  }
  return {
    state: withFont(state, font),
    reply: `Tipografi diganti ke gaya ${FONT_NAMES[font]}.`,
    changed: true,
    understood: true,
  };
}

/* ------------------------------------------------------------------ */
/* Text size, tracking, density, container width                       */
/* ------------------------------------------------------------------ */

function handleScale(state: InspireState, lower: string): SingleResult | null {
  const trimmed = lower.trim();
  const headingTarget = /\b(judul|judulnya|heading|headline|title|tittle)\b/.test(lower);
  const bodyTarget = /\b(teks|teksteks|tulisan|isi|paragraf|body|paragraph|konten|caption|copy|font|huruf)\b/.test(lower);
  const scaleWord =
    /\b(perbesar|perkecil|besarkan|kecilkan|perbesarkan|perkecilkan|besarin|kecilin|lebih besar|lebih kecil|lebih panjang|lebih pendek|ekstra besar|sangat besar|extra besar|jumbo|enlarge|shrink|bigger|smaller|larger|increase|decrease|ukuran|size)\b/.test(
      lower,
    );
  const bareScale =
    /^(?:tolong\s+)?(?:perbesar|perkecil|besarkan|kecilkan|perbesarkan|perkecilkan)(?:\s+(?:sedikit|dikit|teks|tulisan|font))?$/i.test(
      trimmed,
    );
  if (!scaleWord && !bareScale) return null;
  if (!headingTarget && !bodyTarget && !bareScale) return null;

  const target: "heading" | "text" = headingTarget ? "heading" : "text";
  const current: InspireScale | undefined = target === "heading" ? state.tweaks?.headingScale : state.tweaks?.textScale;
  const noun = target === "heading" ? "judul" : "teks";

  if (RESET_RE.test(lower)) {
    if (!current) return { state, reply: `Ukuran ${noun} sudah normal.`, changed: false, understood: true };
    const patch: Partial<InspireTweaks> = target === "heading" ? { headingScale: undefined } : { textScale: undefined };
    return {
      state: withTweaks(state, patch),
      reply: `Ukuran ${noun} dikembalikan ke ukuran normal.`,
      changed: true,
      understood: true,
    };
  }

  const wantsXl = /\b(ekstra besar|sangat besar|extra besar|jumbo|besar banget|besar sekali|2x|dua kali|extra large)\b/.test(
    lower,
  );
  const wantsSm =
    !wantsXl &&
    /\b(perkecil|kecilkan|perkecilkan|kecilin|lebih kecil|mengecil|mengecilkan|kecil|smaller|shrink|decrease|small)\b/.test(
      lower,
    );
  const wantsLg =
    !wantsXl &&
    !wantsSm &&
    /\b(perbesar|perbesarkan|besarkan|besarin|lebih besar|membesar|membesarkan|besar|enlarge|bigger|larger|increase|big|large)\b/.test(
      lower,
    );

  let next: InspireScale | undefined;
  if (wantsXl) {
    if (current === "xl") {
      return { state, reply: `Ukuran ${noun} sudah paling besar.`, changed: false, understood: true };
    }
    next = "xl";
  } else if (wantsSm) {
    if (current === "sm") {
      return { state, reply: `Ukuran ${noun} sudah paling kecil.`, changed: false, understood: true };
    }
    next = current === "xl" ? "lg" : current === "lg" ? undefined : "sm";
  } else if (wantsLg) {
    if (current === "xl") {
      return { state, reply: `Ukuran ${noun} sudah paling besar.`, changed: false, understood: true };
    }
    next = current === "lg" ? "xl" : "lg";
  } else {
    return {
      state,
      reply: `Sebutkan arah ukuran, mis. “perbesar ${noun}” atau “perkecil ${noun}”.`,
      changed: false,
      understood: true,
    };
  }

  const patch: Partial<InspireTweaks> = target === "heading" ? { headingScale: next } : { textScale: next };
  let reply: string;
  if (next === undefined) reply = `Ukuran ${noun} dikembalikan ke ukuran normal.`;
  else if (next === "sm") reply = `Ukuran ${noun} diperkecil.`;
  else if (next === "xl") reply = `Ukuran ${noun} diperbesar ke ukuran ekstra besar.`;
  else if (wantsSm) reply = `Ukuran ${noun} diperkecil satu tingkat.`;
  else reply = `Ukuran ${noun} diperbesar.`;
  return { state: withTweaks(state, patch), reply, changed: true, understood: true };
}

function handleTracking(state: InspireState, lower: string): SingleResult | null {
  const hasLetterWord = /\b(huruf|letter-spacing|kerning|tracking)\b/.test(lower);
  const hasSpacingWord = /\b(?:spasi|jarak)\s+(?:antar\s+)?huruf\b/.test(lower);
  if (!hasLetterWord && !hasSpacingWord) return null;

  const tight = /\b(rapat|rapatkan|rapetin|lebih rapat|tight|tighten|minus)\b/.test(lower);
  const wide = /\b(renggang|renggangkan|renggangin|lebih renggang|longgar|menjauh|wide|spaced|widen)\b/.test(lower);
  const resetWord = RESET_RE.test(lower);
  const explicitSpacing = /\b(letter-spacing|kerning|tracking|spasi|jarak)\b/.test(lower);

  if (!tight && !wide) {
    if (resetWord && explicitSpacing) {
      if (!state.tweaks?.tracking) {
        return { state, reply: "Spasi huruf sudah normal.", changed: false, understood: true };
      }
      return {
        state: withTweaks(state, { tracking: undefined }),
        reply: "Spasi huruf dikembalikan ke normal.",
        changed: true,
        understood: true,
      };
    }
    return null;
  }
  if (tight === wide) return null;

  const next: "tight" | "wide" = tight ? "tight" : "wide";
  if (state.tweaks?.tracking === next) {
    return {
      state,
      reply: `Spasi huruf sudah ${next === "tight" ? "rapat" : "renggang"}.`,
      changed: false,
      understood: true,
    };
  }
  return {
    state: withTweaks(state, { tracking: next }),
    reply: `Spasi huruf dibuat lebih ${next === "tight" ? "rapat" : "renggang"}.`,
    changed: true,
    understood: true,
  };
}

function handleDensity(state: InspireState, lower: string): SingleResult | null {
  const densityWord =
    /\b(rapat|padat|padet|compact|longgar|lega|roomy|spacious|airy|density|kepadatan|kerapatan|tighter|dense|renggang)\b/.test(
      lower,
    );
  const spacingWord =
    /\b(jarak|spasi|spacing|padding|margin|gap|ruang|section|bagian|tampilan|layout|halaman|elemen)\b/.test(lower);
  const resetWord = RESET_RE.test(lower);
  const resetSpacing =
    resetWord && /\b(jarak|spasi|spacing|padding|margin|gap|kepadatan|density|kerapatan)\b/.test(lower);
  const bare =
    /^(?:tolong\s+)?(?:rapatkan|rapetin|compactkan|longgarkan|legakan|(?:lebih\s+)?(?:rapat|padat|compact|longgar|lega|roomy))$/i.test(
      lower.trim(),
    );
  const makeDensity =
    /\b(?:buat|bikin|jadikan|ubah|ganti|atur|set)\b[^.?!;]*\blebih\s+(?:rapat|padat|compact|lega|longgar|roomy|renggang)\b/.test(
      lower,
    );
  if (!((densityWord && spacingWord) || resetSpacing || bare || makeDensity)) return null;

  const compact = /\b(rapat|padat|padet|compact|sempit|kecil|rapetin|rapatkan|tighter|dense|tight)\b/.test(lower);
  const roomy = /\b(lega|longgar|luas|airy|spacious|roomy|renggang|besar|lebar|longgarin|lebarkan|legakan)\b/.test(lower);

  if (resetSpacing || (resetWord && !compact && !roomy)) {
    if (!state.tweaks?.density) {
      return { state, reply: "Jarak antar bagian sudah normal.", changed: false, understood: true };
    }
    return {
      state: withTweaks(state, { density: undefined }),
      reply: "Jarak antar bagian dikembalikan ke normal.",
      changed: true,
      understood: true,
    };
  }
  if (compact === roomy) {
    return {
      state,
      reply: "Sebutkan arah kepadatan, mis. “tampilan lebih rapat” atau “tampilan lebih lega”.",
      changed: false,
      understood: true,
    };
  }
  const next: "compact" | "roomy" = compact ? "compact" : "roomy";
  if (state.tweaks?.density === next) {
    return {
      state,
      reply: `Jarak antar bagian sudah ${next === "compact" ? "rapat" : "lega"}.`,
      changed: false,
      understood: true,
    };
  }
  return {
    state: withTweaks(state, { density: next }),
    reply: `Jarak antar bagian dibuat lebih ${next === "compact" ? "rapat" : "lega"}.`,
    changed: true,
    understood: true,
  };
}

function handleContainer(state: InspireState, lower: string): SingleResult | null {
  const containerWord =
    /\b(konten|content|wadah|container|lebar halaman|area konten|max-w|layout|tata letak|halaman)\b/.test(lower);
  const wideWord = /\b(lebar|lebarkan|lebarin|perlebar|perlebarin|wide|wider|luas|melebar)\b/.test(lower);
  const narrowWord = /\b(sempit|sempitin|sempitkan|persempit|persempitin|narrow|narrower|kecil|kecilkan)\b/.test(lower);
  const bare = /^(?:tolong\s+)?(?:lebih\s+)?(?:lebar|sempit|wide|narrow)$/i.test(lower.trim());
  const resetWord = RESET_RE.test(lower);
  const explicitTarget = /\b(lebih lebar|lebih sempit|perlebar|persempit|lebarkan|sempitkan|wide|narrow)\b/.test(lower);
  const resetContainer =
    resetWord &&
    (containerWord || /\b(lebar|sempit|wide|narrow)\b/.test(lower)) &&
    !explicitTarget;

  if (!((containerWord && (wideWord || narrowWord)) || bare || resetContainer)) return null;

  if (resetContainer) {
    if (!state.tweaks?.container) {
      return { state, reply: "Lebar konten sudah mengikuti ukuran asli.", changed: false, understood: true };
    }
    return {
      state: withTweaks(state, { container: undefined }),
      reply: "Lebar konten dikembalikan ke ukuran asli.",
      changed: true,
      understood: true,
    };
  }
  if (wideWord === narrowWord) {
    return {
      state,
      reply: "Sebutkan arah lebar konten, mis. “konten lebih lebar” atau “konten lebih sempit”.",
      changed: false,
      understood: true,
    };
  }
  const next: "wide" | "narrow" = wideWord ? "wide" : "narrow";
  if (state.tweaks?.container === next) {
    return {
      state,
      reply: `Lebar konten sudah ${next === "wide" ? "lebar" : "sempit"}.`,
      changed: false,
      understood: true,
    };
  }
  return {
    state: withTweaks(state, { container: next }),
    reply: `Lebar konten dibuat lebih ${next === "wide" ? "lebar" : "sempit"}.`,
    changed: true,
    understood: true,
  };
}

/* ------------------------------------------------------------------ */
/* Heading style: uppercase, weight, alignment                         */
/* ------------------------------------------------------------------ */

function handleHeadingStyle(state: InspireState, lower: string): SingleResult | null {
  const headingWord =
    /\b(judul|judulnya|heading|headings|headline|title|titles|tittle|h1|h2|h3|header teks)\b/.test(lower);
  const uppercaseWord =
    /\b(kapital|kapitalkan|uppercase|upper case|all caps|caps|huruf besar|huruf besar semua|huruf kapital|besar semua|besar kan|hurufnya besar)\b/.test(
      lower,
    );
  const weightLight = /\b(lebih tipis|tipisin|tipis|langsing|light|ringan|thin|kurangi ketebalan|ketebalan normal)\b/.test(
    lower,
  );
  const weightBlack =
    /\b(sangat tebal|ekstra tebal|extra tebal|super tebal|paling tebal|black|ultra|heavy|extra bold|extrabold|bold sekali|tebal sekali|tebal banget)\b/.test(
      lower,
    );
  const weightBold = /\b(lebih tebal|pertebal|tebalkan|tebalin|bold|boldkan|gemuk|berani|tebal)\b/.test(lower);
  const alignCenter = /\b(rata tengah|tengahin|tengahkan|ke tengah|center|centered|align center|center align)\b/.test(lower);
  const alignRight = /\b(rata kanan|ke kanan|kananin|right|align right|right align)\b/.test(lower);
  const alignLeft = /\b(rata kiri|ke kiri|kirikan|left|align left|left align)\b/.test(lower);
  const resetWord = RESET_RE.test(lower);

  if (!headingWord && !uppercaseWord) return null;
  if (!uppercaseWord && !weightLight && !weightBlack && !weightBold && !alignCenter && !alignRight && !alignLeft && !resetWord) {
    return null;
  }
  if (!headingWord && !resetWord && (alignCenter || alignRight || alignLeft) && !/\brata (?:tengah|kanan|kiri)\b/.test(lower)) {
    return null;
  }

  if (resetWord) {
    const normalWord = /\b(normal|asli|bawaan|semula|default)\b/.test(lower);
    const clearUppercaseOnly =
      uppercaseWord && normalWord && !/tebal|tipis|rata|align|tengah|kanan|kiri/.test(lower);
    if (clearUppercaseOnly) {
      if (!state.tweaks?.uppercaseHeadings) {
        return { state, reply: "Judul sudah memakai huruf normal.", changed: false, understood: true };
      }
      return {
        state: withTweaks(state, { uppercaseHeadings: undefined }),
        reply: "Gaya huruf kapital pada judul dikembalikan ke normal.",
        changed: true,
        understood: true,
      };
    }
    const tweaks = state.tweaks ?? {};
    const clearUppercase = /kapital|uppercase|huruf besar/.test(lower);
    const clearAlign = /rata|align|tengah|kanan|kiri/.test(lower);
    const clearWeight = /tebal|tipis|bold|weight/.test(lower);
    const patch: Partial<InspireTweaks> = {};
    if (clearUppercase || (!clearAlign && !clearWeight)) patch.uppercaseHeadings = undefined;
    if (clearAlign || (!clearUppercase && !clearWeight)) patch.headingAlign = undefined;
    if (clearWeight || (!clearUppercase && !clearAlign)) patch.headingWeight = undefined;
    const anyActive =
      (patch.uppercaseHeadings === undefined && tweaks.uppercaseHeadings !== undefined) ||
      (patch.headingAlign === undefined && tweaks.headingAlign !== undefined) ||
      (patch.headingWeight === undefined && tweaks.headingWeight !== undefined);
    if (!anyActive) {
      return { state, reply: "Gaya judul sudah normal.", changed: false, understood: true };
    }
    return {
      state: withTweaks(state, patch),
      reply: "Gaya judul dikembalikan ke bawaan.",
      changed: true,
      understood: true,
    };
  }

  if (!headingWord) {
    if (uppercaseWord) {
      if (state.tweaks?.uppercaseHeadings) {
        return { state, reply: "Judul sudah memakai huruf kapital.", changed: false, understood: true };
      }
      return {
        state: withTweaks(state, { uppercaseHeadings: true }),
        reply: "Semua judul dibuat kapital (uppercase).",
        changed: true,
        understood: true,
      };
    }
    return null;
  }

  if (alignCenter || alignRight || alignLeft) {
    const next: "center" | "right" | "left" = alignCenter ? "center" : alignRight ? "right" : "left";
    if (state.tweaks?.headingAlign === next) {
      return {
        state,
        reply: `Judul sudah rata ${next === "center" ? "tengah" : next === "right" ? "kanan" : "kiri"}.`,
        changed: false,
        understood: true,
      };
    }
    return {
      state: withTweaks(state, { headingAlign: next }),
      reply: `Judul dibuat rata ${next === "center" ? "tengah" : next === "right" ? "kanan" : "kiri"}.`,
      changed: true,
      understood: true,
    };
  }

  if (weightLight || weightBlack || weightBold) {
    const next: "light" | "black" | "bold" = weightLight ? "light" : weightBlack ? "black" : "bold";
    if (state.tweaks?.headingWeight === next) {
      return {
        state,
        reply: `Ketebalan judul sudah ${next === "light" ? "tipis" : next === "bold" ? "tebal" : "sangat tebal"}.`,
        changed: false,
        understood: true,
      };
    }
    return {
      state: withTweaks(state, { headingWeight: next }),
      reply: `Ketebalan judul dibuat ${next === "light" ? "lebih tipis" : next === "bold" ? "lebih tebal" : "sangat tebal"}.`,
      changed: true,
      understood: true,
    };
  }

  if (uppercaseWord) {
    if (state.tweaks?.uppercaseHeadings) {
      return { state, reply: "Judul sudah memakai huruf kapital.", changed: false, understood: true };
    }
    return {
      state: withTweaks(state, { uppercaseHeadings: true }),
      reply: "Semua judul dibuat kapital (uppercase).",
      changed: true,
      understood: true,
    };
  }

  return null;
}

/* ------------------------------------------------------------------ */
/* Shadow                                                              */
/* ------------------------------------------------------------------ */

function handleShadow(state: InspireState, lower: string): SingleResult | null {
  const shadowWord = /\b(bayangan|bayangannya|shadow|shadows|drop shadow|elevasi|elevation)\b/.test(lower);
  const removeShadow =
    /\b(tanpa\s+(?:bayangan|shadow)|no\s+(?:shadow|box-shadow)|hilangkan\s+(?:semua\s+)?bayangan|hapus\s+(?:semua\s+)?bayangan|matikan\s+(?:semua\s+)?bayangan|nonaktifkan\s+bayangan|remove\s+shadow|flat|datar|tanpa elevasi)\b/.test(
      lower,
    );
  const resetShadow = !removeShadow && RESET_RE.test(lower) && shadowWord;
  const softWord = /\b(lembut|halus|soft|tipis|ringan|subtle|blur)\b/.test(lower);
  const hardWord = /\b(keras|tajam|hard|tebal|solid|brutal|offset|kotak|neo)\b/.test(lower);
  const explicitPhrase = /\b(tanpa\s+(?:bayangan|shadow)|no\s+(?:shadow|box-shadow))\b/.test(lower);
  if (!shadowWord && !explicitPhrase) return null;

  if (resetShadow) {
    if (!state.tweaks?.shadow) {
      return { state, reply: "Bayangan sudah mengikuti desain asli.", changed: false, understood: true };
    }
    return {
      state: withTweaks(state, { shadow: undefined }),
      reply: "Bayangan dikembalikan ke desain asli.",
      changed: true,
      understood: true,
    };
  }

  let next: "none" | "soft" | "hard" | null = null;
  if (removeShadow) next = "none";
  else if (hardWord && !softWord) next = "hard";
  else if (softWord && !hardWord) next = "soft";
  if (!next) {
    if (shadowWord) {
      return {
        state,
        reply: "Pilih gaya bayangan: “tanpa bayangan”, “bayangan lembut”, atau “bayangan keras”.",
        changed: false,
        understood: true,
      };
    }
    return null;
  }
  if (state.tweaks?.shadow === next) {
    const label = next === "none" ? "tanpa bayangan" : next === "soft" ? "bayangan lembut" : "bayangan keras";
    return { state, reply: `Tampilan sudah ${label}.`, changed: false, understood: true };
  }
  const reply =
    next === "none"
      ? "Semua bayangan dihilangkan."
      : next === "soft"
        ? "Bayangan dibuat lebih lembut."
        : "Bayangan dibuat keras bergaya brutal.";
  return { state: withTweaks(state, { shadow: next }), reply, changed: true, understood: true };
}

/* ------------------------------------------------------------------ */
/* Motion                                                              */
/* ------------------------------------------------------------------ */

function handleMotion(state: InspireState, lower: string): SingleResult | null {
  const motionWord =
    /\b(animasi|animation|animations|transisi|transition|transitions|gerakan|motion|efek gerak|hover effect|efek animasi)\b/.test(
      lower,
    );
  if (!motionWord) return null;
  const offWord =
    /\b(matikan|nonaktifkan|hilangkan|hapus|tanpa|disable|no|off|stop|hentikan|bekukan|freeze|kurangi|statis|static|instan|instant|langsung)\b/.test(
      lower,
    );
  const onWord =
    /\b(aktifkan|nyalakan|hidupkan|enable|kembalikan|balikkan|pasang|pakai|restore|tampilkan)\b/.test(lower);
  const alreadyOff = /\b(no animation|tanpa animasi|tanpa transisi|no transition|animasi mati|animasi statis)\b/.test(
    lower,
  );
  if ((offWord && !onWord) || alreadyOff) {
    if (state.tweaks?.motion === "none") {
      return { state, reply: "Animasi sudah dimatikan.", changed: false, understood: true };
    }
    return {
      state: withTweaks(state, { motion: "none" }),
      reply: "Animasi dan transisi dimatikan — halaman tampil statis.",
      changed: true,
      understood: true,
    };
  }
  if (onWord || RESET_RE.test(lower)) {
    if (!state.tweaks?.motion) {
      return { state, reply: "Animasi sudah mengikuti desain asli.", changed: false, understood: true };
    }
    return {
      state: withTweaks(state, { motion: undefined }),
      reply: "Animasi diaktifkan kembali mengikuti desain asli.",
      changed: true,
      understood: true,
    };
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* Text edits reset                                                    */
/* ------------------------------------------------------------------ */

function handleTextReset(state: InspireState, lower: string): SingleResult | null {
  const textWord = /\b(teks|tulisan|text|copywriting|copy|kata-kata|label)\b/.test(lower);
  const resetLike = /\b(reset|kembalikan|balikkan|bersihkan|clear|restore|pulihkan)\b/.test(lower);
  const removeEdit =
    /\b(hapus|hilangkan|buang)\b[^.?!;]*\b(edit|editan|perubahan|ubahan|modifikasi|semua|semuanya)\b/.test(lower);
  if (!textWord || (!resetLike && !removeEdit)) return null;
  if (
    /\b(warna|color|tone|font|huruf|tipografi|bentuk|sudut|geometri|jarak|spasi|layout|bagian|section|tema|theme|ukuran|size|skala|scale|judul|judulnya|heading|headline|title)\b/.test(
      lower,
    )
  ) {
    return null;
  }
  const count = state.textEdits.length + (state.elementEdits?.length ?? 0);
  if (count === 0) {
    return { state, reply: "Belum ada edit teks yang perlu direset.", changed: false, understood: true };
  }
  return {
    state: { ...state, textEdits: [], elementEdits: undefined },
    reply: `Semua edit teks dikembalikan ke teks asli (${count} edit dihapus).`,
    changed: true,
    understood: true,
  };
}

/* ------------------------------------------------------------------ */
/* Single-segment dispatcher                                           */
/* ------------------------------------------------------------------ */

function applySingle(state: InspireState, instruction: string): SingleResult {
  const trimmed = instruction.trim();
  const lower = trimmed.toLowerCase();
  const fallback: SingleResult = { state, reply: FALLBACK_REPLY, changed: false, understood: false };
  if (!trimmed) return fallback;

  if (isHelpCommand(lower)) {
    return { state, reply: HELP_REPLY, changed: false, understood: true };
  }

  const quoted = parseQuotedReplacement(trimmed);
  if (quoted) return applyTextReplacement(state, quoted.from, quoted.to);

  let result: SingleResult | null = handleTextReset(state, lower);
  if (result) return result;

  const elementEdit = parseElementTextEdit(trimmed);
  if (elementEdit) return applyElementText(state, elementEdit.target, elementEdit.text);

  result = handleButtons(state, lower, trimmed);
  if (result) return result;

  const unquoted = parseUnquotedReplacement(trimmed);
  if (unquoted) return applyTextReplacement(state, unquoted.from, unquoted.to);

  result = handleShadow(state, lower);
  if (result) return result;

  result = handleMotion(state, lower);
  if (result) return result;

  result = handleHeadingStyle(state, lower);
  if (result) return result;

  result = handleScale(state, lower);
  if (result) return result;

  result = handleTracking(state, lower);
  if (result) return result;

  result = handleDensity(state, lower);
  if (result) return result;

  result = handleContainer(state, lower);
  if (result) return result;

  result = handleFullReset(state, lower);
  if (result) return result;

  result = handleContentLang(state, lower);
  if (result) return result;

  result = handleSectionOps(state, lower);
  if (result) return result;

  result = handleSections(state, lower);
  if (result) return result;

  result = handleTheme(state, lower);
  if (result) return result;

  result = handleTone(state, trimmed, lower);
  if (result) return result;

  result = handleGeometry(state, lower);
  if (result) return result;

  result = handleFont(state, lower);
  if (result) return result;

  return fallback;
}

/**
 * Apply a (possibly multi-part) local instruction to an inspiration state.
 * Unknown instructions leave the state object untouched and return an
 * informative fallback reply so the chat UI never stays silent.
 */
export function applyInspireInstruction(original: InspireState, rawInstruction: string): InspireInstructionResult {
  const text = (rawInstruction ?? "").trim();
  if (!text) {
    return { state: original, reply: FALLBACK_REPLY, changed: false };
  }

  const segments = splitCommands(text).slice(0, 12);
  if (segments.length <= 1) {
    const single = applySingle(original, text);
    if (!single.understood) {
      return { state: original, reply: FALLBACK_REPLY, changed: false };
    }
    return { state: single.changed ? single.state : original, reply: single.reply, changed: single.changed };
  }

  let state = original;
  let changed = false;
  let anyUnderstood = false;
  const lines: string[] = [];
  for (const segment of segments) {
    const result = applySingle(state, segment);
    if (!result.understood) {
      const short = segment.length > 48 ? `${segment.slice(0, 47)}…` : segment;
      lines.push(`Perintah “${short}” belum dikenali mesin lokal.`);
      continue;
    }
    anyUnderstood = true;
    if (result.changed) {
      state = result.state;
      changed = true;
    }
    lines.push(result.reply);
  }

  if (!anyUnderstood) {
    return { state: original, reply: FALLBACK_REPLY, changed: false };
  }

  const reply = `Selesai — ${lines.length} perintah diproses:\n${lines
    .map((line, index) => `${index + 1}. ${line}`)
    .join("\n")}`;
  return { state: changed ? state : original, reply, changed };
}
