import type {
  CategoryId,
  DesignInputs,
  DesignSpec,
  FontMood,
  RadiusMood,
  SectionId,
  StyleId,
} from "./types";
import { deriveAccent, normalizeHex } from "./colors";
import { CATEGORIES, COLOR_WORDS, PALETTES, SECTION_LABELS, STYLES } from "./presets";
import { extractBrief } from "./generator/brief";
import { CATEGORY_DEFAULTS } from "./generator/content";

export const CANONICAL_SECTIONS: SectionId[] = [
  "navbar",
  "hero",
  "logos",
  "features",
  "process",
  "stats",
  "showcase",
  "team",
  "pricing",
  "testimonials",
  "faq",
  "cta",
  "footer",
];

export const DEFAULT_SECTIONS: Record<CategoryId, SectionId[]> = {
  saas: ["navbar", "hero", "logos", "features", "stats", "pricing", "testimonials", "faq", "cta", "footer"],
  portfolio: ["navbar", "hero", "logos", "features", "showcase", "stats", "testimonials", "cta", "footer"],
  ecommerce: ["navbar", "hero", "logos", "features", "showcase", "testimonials", "faq", "cta", "footer"],
  agency: ["navbar", "hero", "logos", "features", "stats", "showcase", "pricing", "testimonials", "cta", "footer"],
  event: ["navbar", "hero", "logos", "features", "stats", "showcase", "pricing", "testimonials", "faq", "cta", "footer"],
};

const PROTECTED_SECTIONS: SectionId[] = ["navbar", "hero", "footer"];

const SECTION_KEYWORDS: Partial<Record<SectionId, string[]>> = {
  logos: ["logo", "logos", "trusted", "didukung", "sponsor", "sponsors", "partner", "klien kami", "diliput"],
  features: ["fitur", "features", "feature", "layanan", "keunggulan"],
  process: [
    "proses kerja",
    "cara kerja",
    "section proses",
    "bagian proses",
    "langkah-langkah",
    "langkah demi langkah",
    "tahapan",
    "how it works",
    "alur pendaftaran",
    "alur pemesanan",
    "alur pemakaian",
    "alur onboarding",
  ],
  stats: ["statistik", "stats", "angka", "pencapaian", "metrik"],
  showcase: [
    "showcase",
    "galeri",
    "karya",
    "portofolio",
    "studi kasus",
    "speaker",
    "katalog",
    "produk unggulan",
    "produk terlaris",
    "tampilkan produk",
    "daftar produk",
    "lineup",
  ],
  team: [
    "tim kami",
    "team kami",
    "section tim",
    "bagian tim",
    "profil tim",
    "struktur tim",
    "pengurus",
    "mentor",
    "narasumber",
    "pembicara",
  ],
  pricing: ["pricing", "harga", "paket", "tiket", "biaya", "price", "plan", "bundling"],
  testimonials: ["testimoni", "testimonials", "testimonial", "ulasan", "review", "kata klien"],
  faq: ["faq", "tanya jawab", "pertanyaan umum", "q&a"],
  cta: ["cta", "ajakan", "newsletter", "call to action"],
};

const REMOVE_PREFIX =
  "(?:tanpa|tidak\\s+(?:perlu|usah|mau|ingin)|gak\\s+(?:perlu|usah|mau)|nggak\\s+(?:perlu|usah|mau)|jangan\\s+(?:ada|pakai|tampilkan|sertakan)|hapus(?:kan)?|hilangkan|buang|singkirkan|skip|remove|delete)";
const REMOVE_END_RE = new RegExp(`${REMOVE_PREFIX}\\s+(?:(?:section|bagian|halaman|adanya|ada)\\s+){0,2}$`, "i");
const ADD_VERB_RE =
  /\b(tambah(?:kan|in|ahkan)?|masuk(?:in|kan)|sertakan|pasang|sisipkan|add|include|tampilkan|munculkan|lengkapi(?:\s+dengan)?|adakan|bikin(?:kan)?\s+section)\b[^.;!?]*$/i;

function isWordChar(ch: string | undefined): boolean {
  return !!ch && /[a-z0-9]/i.test(ch);
}

function findKeywordPositions(text: string, keyword: string): number[] {
  const lower = text.toLowerCase();
  const kw = keyword.toLowerCase();
  const positions: number[] = [];
  let from = 0;
  while (from <= lower.length) {
    const idx = lower.indexOf(kw, from);
    if (idx === -1) break;
    if (!isWordChar(lower[idx - 1]) && !isWordChar(lower[idx + kw.length])) {
      positions.push(idx);
    }
    from = idx + 1;
  }
  return positions;
}

function hasKeyword(text: string, keyword: string): boolean {
  return findKeywordPositions(text, keyword).length > 0;
}

/* ------------------------------------------------------------------ */
/* Detection helpers                                                   */
/* ------------------------------------------------------------------ */

export function detectStyle(text: string): StyleId | null {
  const t = text.toLowerCase();
  const explicit = t.match(/\b(?:gaya|style|nuansa|bertema|tema)\s*[:=]?\s*([a-z0-9-]+)/);
  if (explicit) {
    const word = explicit[1];
    for (const s of STYLES) {
      if (s.keywords.some((k) => word === k || word.startsWith(k) || k.startsWith(word))) {
        return s.id;
      }
    }
  }
  let best: { id: StyleId; score: number } | null = null;
  for (const s of STYLES) {
    let score = 0;
    for (const k of s.keywords) {
      if (hasKeyword(t, k)) score += k.includes(" ") ? 2 : 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { id: s.id, score };
  }
  return best?.id ?? null;
}

export function detectCategory(text: string): CategoryId | null {
  const t = text.toLowerCase();
  const explicit = t.match(/\b(?:kategori|jenis|model|tipe)\s+(?:halaman\s+|web\s+|website\s+)?(?:jadi|ke|menjadi|=)?\s*([a-z-]+)/);
  if (explicit) {
    const word = explicit[1];
    for (const c of CATEGORIES) {
      if (c.id === word || c.keywords.some((k) => k === word || k.startsWith(word) || word.startsWith(k))) {
        return c.id;
      }
    }
  }
  let best: { id: CategoryId; score: number } | null = null;
  for (const c of CATEGORIES) {
    let score = 0;
    for (const k of c.keywords) {
      if (hasKeyword(t, k)) score += k.includes(" ") || k.length > 6 ? 2 : 1;
    }
    if (score > 0 && (!best || score > best.score)) best = { id: c.id, score };
  }
  return best?.id ?? null;
}

export interface DetectedColor {
  primary: string;
  accent: string;
  paletteId: string;
  name: string;
}

export function detectColor(text: string): DetectedColor | null {
  const hexMatch = text.match(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/);
  if (hexMatch) {
    const hex = normalizeHex(hexMatch[0]);
    if (hex) {
      return { primary: hex, accent: deriveAccent(hex), paletteId: "custom", name: hex };
    }
  }
  const t = text.toLowerCase();
  let earliest: { pos: number; palette: string } | null = null;
  for (const entry of COLOR_WORDS) {
    for (const word of entry.words) {
      const positions = findKeywordPositions(t, word);
      if (positions.length > 0) {
        const pos = positions[0];
        if (!earliest || pos < earliest.pos) earliest = { pos, palette: entry.palette };
      }
    }
  }
  if (!earliest) return null;
  const preset = PALETTES.find((p) => p.id === earliest!.palette);
  if (!preset) return null;
  return { primary: preset.primary, accent: preset.accent, paletteId: preset.id, name: preset.name };
}

export function detectRadius(text: string): RadiusMood {
  const t = text.toLowerCase();
  if (/\b(tidak|nggak|gak|jangan)\s+bulat\b/.test(t)) return "sharp";
  if (/\b(kotak|siku|tajam|sharp|lurus|kaku)\b/.test(t)) return "sharp";
  if (/\b(?:sudut|radius|corner|bentuk)\b[^.]*\btegas\b/.test(t)) return "sharp";
  if (/\b(bulat|rounded|melingkar|membulat|bulatkan)\b/.test(t)) return "round";
  return "default";
}

export function detectHeroScale(text: string): 1 | 2 | 3 {
  const t = text.toLowerCase();
  const mentionsHero = /\b(hero|judul|headline|title|heading|teks utama)\b/.test(t);
  if (!mentionsHero) return 1;
  if (/\b(sangat besar|extra besar|jumbo|raksasa|super besar|xl)\b/.test(t)) return 3;
  if (/\b(besar|perbesar|besarkan|gede|megah|gagah)\b/.test(t)) return 2;
  return 1;
}

export function detectFontMood(text: string): FontMood {
  const t = text.toLowerCase();
  if (/\b(serif|editorial)\b/.test(t)) return "editorial";
  if (/\b(mono|monospace|terminal|koding)\b/.test(t) && /\b(font|huruf|tipografi|judul|headline|gaya)\b/.test(t)) return "mono";
  if (/\b(font|huruf|tipografi)\b/.test(t)) {
    if (/\b(bold|tebal|berani)\b/.test(t)) return "bold";
    if (/\b(modern|sans|futuristik)\b/.test(t)) return "modern";
    if (/\b(default|standar|normal|kembalikan)\b/.test(t)) return "default";
  }
  return "default";
}

const BRAND_STOP = new Set([
  "anda",
  "kamu",
  "saya",
  "kami",
  "kita",
  "baru",
  "ini",
  "itu",
  "yang",
  "sendiri",
  "fiktif",
  "apa",
  "saja",
  "fashion",
  "lokal",
  "digital",
  "kreatif",
  "modern",
  "premium",
  "terbaik",
  "dan",
  "the",
  "and",
]);

function findBrandMatch(text: string): { name: string; raw: string } | null {
  const quoted = text.match(
    /\b(?:nama brand|nama merek|nama produk|brand(?:nya)?|merek(?:nya)?)\s*[:=]?\s*["“']([^"”']{2,30})["”']/i,
  );
  const assigned = text.match(
    /\b(?:nama brand|nama merek|brand(?:nya)?|merek(?:nya)?)\s+(?:jadi|ke|menjadi)\s+([A-Za-z0-9][A-Za-z0-9&.\- ]{1,24}?)(?=\s+(?:dengan|yang|untuk|bergaya|bertema|dan|di|ala|bernuansa)\b|[,.;!?]|$)/i,
  );
  const capital = text.match(/\b(?:untuk brand|nama brand|nama merek)\s+([A-Z][A-Za-z0-9&.-]*(?:\s+[A-Z][A-Za-z0-9&.-]*){0,2})/);
  const plain = text.match(/\b(?:nama brand|nama merek)\s+(?:adalah\s+|yaitu\s+)?([A-Za-z0-9][A-Za-z0-9&.-]{1,20})/i);
  const forQuoted = text.match(/\b(?:untuk|bernama|aplikasi|produk)\s+["“']([^"”']{2,30})["”']/i);
  const named = text.match(
    /\b(?:bernama|merek|brand)\s+([A-Z][A-Za-z0-9&.-]*(?:\s+[A-Z][A-Za-z0-9&.-]*){0,2})(?=\s+(?:dengan|yang|untuk|bergaya|bertema|dan|di|ala|bernuansa)\b|[,.;!?]|$)/,
  );
  const match = quoted ?? assigned ?? capital ?? plain ?? named ?? forQuoted;
  if (!match) return null;
  let name = match[1].trim().replace(/\s+/g, " ");
  if (!name || BRAND_STOP.has(name.toLowerCase())) return null;
  if (name === name.toLowerCase()) {
    name = name.replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return { name, raw: match[0] };
}

export function extractBrand(text: string): string | null {
  return findBrandMatch(text)?.name ?? null;
}

function findSectionActions(text: string, defaultAdd: boolean): Map<SectionId, "add" | "remove"> {
  const lower = text.toLowerCase();
  const actions = new Map<SectionId, "add" | "remove">();

  const clauseStartFor = (idx: number): number => {
    let start = 0;
    for (const ch of [".", ";", "!", "?", "\n"]) {
      const p = lower.lastIndexOf(ch, idx - 1);
      if (p > start - 1) start = Math.max(start, p + 1);
    }
    return start;
  };

  for (const [section, keywords] of Object.entries(SECTION_KEYWORDS) as [SectionId, string[]][]) {
    for (const kw of keywords) {
      for (const idx of findKeywordPositions(lower, kw)) {
        const start = clauseStartFor(idx);
        const window = lower.slice(start, idx);
        if (REMOVE_END_RE.test(window)) {
          actions.set(section, "remove");
        } else if (defaultAdd) {
          if (actions.get(section) !== "remove") actions.set(section, "add");
        } else if (ADD_VERB_RE.test(window)) {
          actions.set(section, "add");
        }
      }
    }
  }
  return actions;
}

export function sortSections(sections: SectionId[]): SectionId[] {
  return CANONICAL_SECTIONS.filter((s) => sections.includes(s));
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/* ------------------------------------------------------------------ */
/* Prompt → spec                                                       */
/* ------------------------------------------------------------------ */

export type LockedSelectors = Partial<Record<"style" | "category" | "palette", boolean>>;

export function parsePrompt(inputs: DesignInputs, locked: LockedSelectors = {}): DesignSpec {
  const prompt = inputs.prompt.trim();
  const reference = inputs.reference.trim();
  const brandMatch = findBrandMatch(prompt);
  const promptWithoutBrand = brandMatch ? prompt.replace(brandMatch.raw, " ") : prompt;
  const detectionText = reference ? `${promptWithoutBrand}. ${reference}` : promptWithoutBrand;

  const detectedStyle = detectStyle(detectionText);
  const style: StyleId = !locked.style && detectedStyle ? detectedStyle : inputs.style;

  const detectedCategory = detectCategory(detectionText);
  const category: CategoryId = !locked.category && detectedCategory ? detectedCategory : inputs.category;

  let primary: string;
  let accent: string;
  let paletteId = inputs.paletteId;
  const custom = normalizeHex(inputs.customColor);
  if (paletteId === "custom" && custom) {
    primary = custom;
    accent = deriveAccent(custom);
  } else {
    const preset = PALETTES.find((p) => p.id === paletteId) ?? PALETTES[0];
    primary = preset.primary;
    accent = preset.accent;
    paletteId = preset.id;
  }

  const detectedColor = !locked.palette ? detectColor(detectionText) : null;
  if (detectedColor) {
    primary = detectedColor.primary;
    accent = detectedColor.accent;
    paletteId = detectedColor.paletteId;
  }

  const actions = findSectionActions(prompt, true);
  let sections = [...DEFAULT_SECTIONS[category]];
  for (const [section, action] of actions) {
    if (action === "remove" && !PROTECTED_SECTIONS.includes(section)) {
      sections = sections.filter((s) => s !== section);
    } else if (action === "add" && !sections.includes(section)) {
      sections.push(section);
    }
  }
  // A structured brief block (e.g. "Proses:", "Tim:", "Fitur:") implies its section,
  // even when the wording never matches a section keyword.
  const brief = extractBrief(prompt, category);
  const briefSections: [SectionId, unknown][] = [
    ["logos", brief.logos],
    ["features", brief.features],
    ["process", brief.process],
    ["stats", brief.stats],
    ["showcase", brief.showcase],
    ["team", brief.team],
    ["pricing", brief.plans],
    ["testimonials", brief.testimonials],
    ["faq", brief.faqs],
  ];
  for (const [section, data] of briefSections) {
    if (data && !sections.includes(section) && actions.get(section) !== "remove") {
      sections.push(section);
    }
  }
  sections = sortSections(sections);

  const heroScale = detectHeroScale(prompt);
  const radius = detectRadius(prompt);
  const fontMood = detectFontMood(prompt);
  const brandName = brandMatch?.name ?? CATEGORY_DEFAULTS[category].brand;
  const seed = hashString(`${prompt}|${reference}|${style}|${category}|${paletteId}`) || 1;

  return {
    style,
    category,
    primary,
    accent,
    paletteId,
    reference: reference || undefined,
    brandName,
    sections,
    seed,
    heroScale,
    radius,
    fontMood,
  };
}

/* ------------------------------------------------------------------ */
/* Refine                                                              */
/* ------------------------------------------------------------------ */

export interface RefineResult {
  spec: DesignSpec;
  reply: string;
  changed: boolean;
}

const REFINE_HELP =
  "Saya belum menemukan perubahan spesifik dari instruksi itu. Coba sebutkan salah satu hal ini: warna (mis. “ganti warna utama ke biru”), section (mis. “tambah section FAQ” atau “hapus pricing”), gaya (“ganti gaya ke retro”), ukuran hero (“perbesar hero”), font (“ganti font ke serif”), atau bentuk sudut (“buat sudut lebih tegas”).";

export function applyRefine(spec: DesignSpec, instruction: string): RefineResult {
  const text = instruction.trim();
  const lower = text.toLowerCase();
  if (!text) return { spec, reply: REFINE_HELP, changed: false };

  const next: DesignSpec = { ...spec, sections: [...spec.sections] };
  const notes: string[] = [];
  const extraNotes: string[] = [];
  let changed = false;

  // 1. Headline override
  const headlineMatch = text.match(
    /(?:headline|judul utama|judul hero|hero title|judul)\s+(?:jadi|ke|menjadi|=)\s*["“']?(.+?)["”']?$/i,
  );
  if (headlineMatch && headlineMatch[1].trim().length > 2) {
    next.headline = headlineMatch[1].trim();
    notes.push(`headline hero diganti menjadi “${next.headline}”`);
    changed = true;
  }

  // 2. Brand name
  const brandMatch = findBrandMatch(text);
  if (brandMatch && brandMatch.name !== next.brandName) {
    next.brandName = brandMatch.name;
    notes.push(`nama brand diganti menjadi ${brandMatch.name}`);
    changed = true;
  }
  // Remove the brand phrase so it does not accidentally trigger style/color detection.
  const cleanText = brandMatch ? text.replace(brandMatch.raw, " ") : text;

  // 3. Category change
  const catMatch = lower.match(
    /\b(?:kategori|jenis|model|tipe)\s+(?:halaman\s+|web\s+|website\s+)?(?:jadi|ke|menjadi|=)?\s*([a-z-]+)/,
  );
  if (catMatch) {
    const newCategory = detectCategory(catMatch[1]) ?? detectCategory(lower.replace(/^.*?(?:kategori|jenis|model|tipe)/, ""));
    if (newCategory && newCategory !== next.category) {
      const oldDefault = CATEGORY_DEFAULTS[next.category].brand;
      if (next.brandName === oldDefault) next.brandName = CATEGORY_DEFAULTS[newCategory].brand;
      next.category = newCategory;
      next.sections = [...DEFAULT_SECTIONS[newCategory]];
      next.headline = undefined;
      const catName = CATEGORIES.find((c) => c.id === newCategory)?.name ?? newCategory;
      notes.push(`kategori diubah ke ${catName} dengan struktur section baru`);
      changed = true;
    }
  }

  // 4. Style change
  const newStyle = detectStyle(cleanText);
  if (newStyle && newStyle !== next.style) {
    next.style = newStyle;
    notes.push(`gaya diubah ke ${STYLES.find((s) => s.id === newStyle)?.name ?? newStyle}`);
    changed = true;
  } else if (
    !newStyle &&
    /\b(terang|light mode|cerah|lebih terang)\b/.test(lower) &&
    ["glassmorphism", "modern-dark", "synthwave", "terminal", "blueprint", "3d"].includes(next.style)
  ) {
    next.style = "minimalist";
    notes.push("gaya diubah ke Minimalist yang lebih terang");
    changed = true;
  }

  // 5. Colors
  const color = detectColor(cleanText);
  if (color) {
    const accentIntent = /\b(aksen|accent|sekunder|secondary|highlight)\b/.test(lower);
    if (accentIntent) {
      if (next.accent.toLowerCase() !== color.primary.toLowerCase()) {
        next.accent = color.primary;
        next.paletteId = "custom";
        notes.push(`warna aksen diubah ke ${color.name}`);
        changed = true;
      }
    } else if (next.primary.toLowerCase() !== color.primary.toLowerCase() || next.paletteId !== color.paletteId) {
      next.primary = color.primary;
      next.accent = color.accent;
      next.paletteId = color.paletteId;
      notes.push(`palet warna diubah ke ${color.name}`);
      changed = true;
    }
  }

  // 6. Sections
  const sectionActions = findSectionActions(text, false);
  for (const [section, action] of sectionActions) {
    const label = SECTION_LABELS[section];
    if (action === "add") {
      if (next.sections.includes(section)) {
        extraNotes.push(`section ${label} sudah ada di desain ini`);
      } else {
        next.sections = sortSections([...next.sections, section]);
        notes.push(`section ${label} ditambahkan`);
        changed = true;
      }
    } else {
      if (!next.sections.includes(section)) {
        extraNotes.push(`section ${label} memang tidak ada di desain ini`);
      } else if (PROTECTED_SECTIONS.includes(section)) {
        extraNotes.push(`section ${label} adalah bagian inti dan tidak bisa dihapus`);
      } else {
        next.sections = next.sections.filter((s) => s !== section);
        notes.push(`section ${label} dihapus`);
        changed = true;
      }
    }
  }

  // 7. Hero scale
  const shrink = /\b(perkecil|kecilin|kecilkan|lebih kecil)\b/.test(lower);
  const grow = /\b(perbesar|besarin|gedein|besarkan|lebih besar|lebih megah|lebih gagah)\b/.test(lower);
  const heroObject = /\b(hero|judul|headline|heading)\b/.test(lower);
  const bareGrow = /^(perbesar|lebih besar|besarin|gedein)\b/.test(lower);
  if ((grow && (heroObject || bareGrow)) || (shrink && heroObject)) {
    if (grow && (heroObject || bareGrow)) {
      if (next.heroScale < 3) {
        next.heroScale = (next.heroScale + 1) as 2 | 3;
        notes.push("ukuran hero diperbesar");
        changed = true;
      } else {
        extraNotes.push("ukuran hero sudah maksimal");
      }
    } else if (shrink && heroObject) {
      if (next.heroScale > 1) {
        next.heroScale = (next.heroScale - 1) as 1 | 2;
        notes.push("ukuran hero diperkecil");
        changed = true;
      } else {
        extraNotes.push("ukuran hero sudah paling kecil");
      }
    }
  }

  // 8. Corner radius
  const resetRadius = /\b(?:sudut|radius|corner)[^.]*\b(?:normal|standar|default|kembalikan)\b/.test(lower);
  const sharpIntent =
    /\b(tidak|nggak|gak|jangan)\s+bulat\b/.test(lower) ||
    /\b(kotak|siku|tajam|sharp|lurus|kaku)\b/.test(lower) ||
    /\b(?:sudut|radius|corner|bentuk)\b[^.]*\btegas\b/.test(lower);
  const roundIntent = /\b(bulat|rounded|melingkar|membulat|bulatkan)\b/.test(lower);
  if (resetRadius && next.radius !== "default") {
    next.radius = "default";
    notes.push("bentuk sudut dikembalikan ke bawaan gaya");
    changed = true;
  } else if (sharpIntent && next.radius !== "sharp") {
    next.radius = "sharp";
    notes.push("sudut dibuat lebih tegas (kotak)");
    changed = true;
  } else if (roundIntent && !sharpIntent && next.radius !== "round") {
    next.radius = "round";
    notes.push("sudut dibuat lebih bulat");
    changed = true;
  }

  // 9. Font mood
  const fontContext = /\b(font|huruf|tipografi|tulisan|teks|judul|headline)\b/.test(lower);
  let newFont: FontMood | null = null;
  if (/\bserif\b|\beditorial\b/.test(lower)) newFont = "editorial";
  else if (/\b(mono|monospace|terminal|koding)\b/.test(lower) && fontContext) newFont = "mono";
  else if (fontContext) {
    if (/\b(bold|tebal|berani)\b/.test(lower)) newFont = "bold";
    else if (/\b(modern|sans|futuristik)\b/.test(lower)) newFont = "modern";
    else if (/\b(default|standar|normal|kembalikan)\b/.test(lower)) newFont = "default";
  }
  if (newFont && newFont !== next.fontMood) {
    next.fontMood = newFont;
    const names: Record<FontMood, string> = {
      default: "bawaan gaya",
      modern: "modern (Space Grotesk)",
      editorial: "serif editorial (Fraunces)",
      mono: "monospace (JetBrains Mono)",
      bold: "tebal (Archivo Black)",
    };
    notes.push(`tipografi diubah ke ${names[newFont]}`);
    changed = true;
  }

  const merged = [...notes, ...extraNotes.map((n) => `Catatan: ${n}`)];

  if (changed) {
    return {
      spec: next,
      reply: `Selesai! ${merged.join(". ")}.`.replace(/\.\./g, "."),
      changed: true,
    };
  }
  if (merged.length > 0) {
    return {
      spec,
      reply: merged.map((n) => n.charAt(0).toUpperCase() + n.slice(1)).join(". ") + ".",
      changed: false,
    };
  }
  return { spec, reply: REFINE_HELP, changed: false };
}
