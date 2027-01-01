/**
 * Types and presets for "Mode Inspirasi" — import an open-source HTML page and
 * restyle/edit it locally (colors, geometry, typography, sections) without a
 * build step, optionally followed by AI-driven semantic edits.
 */

export type InspireToneId =
  | "original"
  | "violet"
  | "ocean"
  | "emerald"
  | "sunset"
  | "rose"
  | "amber"
  | "lime"
  | "mono"
  | "custom";

export type InspireGeometryId = "original" | "sharp" | "soft" | "round" | "pill" | "brutal";

export type InspireFontId = "original" | "modern" | "editorial" | "tech" | "elegant" | "friendly";

export type InspireSectionKind =
  | "navbar"
  | "hero"
  | "logos"
  | "features"
  | "process"
  | "stats"
  | "showcase"
  | "team"
  | "pricing"
  | "testimonials"
  | "faq"
  | "cta"
  | "contact"
  | "footer"
  | "unknown";

export type InspireAddKind =
  | "features"
  | "stats"
  | "pricing"
  | "testimonials"
  | "faq"
  | "cta"
  | "team"
  | "process"
  | "showcase"
  | "contact";

export interface InspireAddedSection {
  id: string;
  kind: InspireAddKind;
}

export interface InspireTextEdit {
  /** Original text content (trimmed) inside the source HTML. */
  from: string;
  /** Replacement text (plain text, escaped when rendered). */
  to: string;
  /**
   * When true, replace matching substrings inside any text node instead of
   * requiring the node's whole text to equal `from` (used by command edits).
   */
  partial?: boolean;
}

export type InspireElementTarget = "hero-title" | "hero-lead" | "cta";

/** Semantic text override for a well-known element (keeps base HTML intact). */
export interface InspireElementEdit {
  target: InspireElementTarget;
  text: string;
}

/** Text size scale steps (mapped to Tailwind text-* classes). */
export type InspireScale = "sm" | "lg" | "xl";

/**
 * Optional fine-grained visual adjustments produced by local commands or
 * AI refine fallbacks. Every key is optional so older persisted versions stay
 * valid; an empty object is normalised to undefined.
 */
export interface InspireTweaks {
  /** Shift body/non-heading Tailwind text-size classes. */
  textScale?: InspireScale;
  /** Shift heading (h1-h6) Tailwind text-size classes. */
  headingScale?: InspireScale;
  /** Shift section padding/margin/gap Tailwind spacing classes. */
  density?: "compact" | "roomy";
  /** Shift max-w-* container classes. */
  container?: "narrow" | "wide";
  uppercaseHeadings?: boolean;
  headingWeight?: "light" | "bold" | "black";
  headingAlign?: "left" | "center" | "right";
  tracking?: "tight" | "wide";
  buttons?: "pill" | "square" | "outline" | "big" | "small";
  /** Target appearance; rendered as a colour-preserving page inversion when it differs from the source. */
  theme?: "dark" | "light";
  shadow?: "none" | "soft" | "hard";
  /** Disable CSS animations/transitions. */
  motion?: "none";
}

/** Language used for copy inside sections added from the panel or commands. */
export type InspireContentLang = "id" | "en";

/** A direct style edit applied to one element selected in the preview. */
export interface InspireElementStyle {
  /** Structural selector computed in the preview iframe. */
  selector: string;
  tag: string;
  /** Short label for the panel list and version summary. */
  label: string;
  color?: string;
  background?: string;
  fontSize?: string;
  fontWeight?: string;
  textAlign?: "left" | "center" | "right";
}

/** Replacement image source for one <img> selected in the preview. */
export interface InspireImageEdit {
  selector: string;
  tag: "img";
  /** HTTP(S), relative, or base64 data URL. */
  src: string;
  alt?: string;
}

/** A duplicated section cloned from a detected source block. */
export interface InspireBlockClone {
  id: string;
  sourceKey: string;
}

/** Identifies a section targeted by move/duplicate/delete actions. */
export type InspireSectionTarget =
  | { kind: "block"; key: string }
  | { kind: "clone"; id: string }
  | { kind: "added"; id: string };

/** Editable state attached to a version created through Mode Inspirasi. */
export interface InspireState {
  /** Stable id of the imported base source (survives visual-only edits). */
  sourceId: string;
  /** Clean source HTML without injected overrides/added sections. */
  baseHtml: string;
  sourceName?: string;
  tone: InspireToneId;
  customPrimary: string;
  customAccent: string;
  geometry: InspireGeometryId;
  font: InspireFontId;
  /** Keys of detected sections that should be hidden (e.g. "4:pricing"). */
  hiddenSections: string[];
  addedSections: InspireAddedSection[];
  /** Language for copy in added sections (defaults to Indonesian). */
  contentLang?: InspireContentLang;
  /** Inline text edits made by clicking text in the preview or typing commands. */
  textEdits: InspireTextEdit[];
  /** Semantic text overrides (heading, hero lead, main CTA). */
  elementEdits?: InspireElementEdit[];
  /** Fine-grained visual adjustments from commands (scale, dark theme, density, ...). */
  tweaks?: InspireTweaks;
  /** Order of detected source blocks (plus `clone:<id>` entries). */
  blockOrder?: string[];
  /** Sections duplicated from a detected source block. */
  sectionClones?: InspireBlockClone[];
  /** Per-element style overrides from the preview element toolbar. */
  elementStyles?: InspireElementStyle[];
  /** Image replacements from the preview element toolbar. */
  imageEdits?: InspireImageEdit[];
}

export interface InspireTonePreset {
  id: Exclude<InspireToneId, "original" | "custom">;
  name: string;
  primary: string;
  accent: string;
  primaryFamily: string;
  accentFamily: string;
}

export const INSPIRE_TONES: InspireTonePreset[] = [
  { id: "violet", name: "Ungu Elektrik", primary: "#8b5cf6", accent: "#22d3ee", primaryFamily: "violet", accentFamily: "cyan" },
  { id: "ocean", name: "Biru Samudra", primary: "#0ea5e9", accent: "#6366f1", primaryFamily: "sky", accentFamily: "indigo" },
  { id: "emerald", name: "Hijau Zamrud", primary: "#10b981", accent: "#f59e0b", primaryFamily: "emerald", accentFamily: "amber" },
  { id: "sunset", name: "Oranye Senja", primary: "#f97316", accent: "#e11d48", primaryFamily: "orange", accentFamily: "rose" },
  { id: "rose", name: "Merah Mawar", primary: "#f43f5e", accent: "#f59e0b", primaryFamily: "rose", accentFamily: "amber" },
  { id: "amber", name: "Emas Hangat", primary: "#f59e0b", accent: "#0d9488", primaryFamily: "amber", accentFamily: "teal" },
  { id: "lime", name: "Neon Lime", primary: "#84cc16", accent: "#06b6d4", primaryFamily: "lime", accentFamily: "cyan" },
  { id: "mono", name: "Monokrom", primary: "#18181b", accent: "#71717a", primaryFamily: "zinc", accentFamily: "zinc" },
];

export interface InspireGeometryPreset {
  id: InspireGeometryId;
  name: string;
  hint: string;
  /** Target corner radius in px (0 for brutal, 24 for cards in pill mode). */
  radius: number;
  buttonRadius: number | "pill";
}

export const INSPIRE_GEOMETRIES: InspireGeometryPreset[] = [
  { id: "original", name: "Asli", hint: "Ikuti desain sumber", radius: -1, buttonRadius: -1 },
  { id: "sharp", name: "Tajam", hint: "Sudut siku & tegas", radius: 2, buttonRadius: 2 },
  { id: "soft", name: "Lembut", hint: "Sudut 12 px", radius: 12, buttonRadius: 10 },
  { id: "round", name: "Bulat", hint: "Sudut 24 px", radius: 24, buttonRadius: 16 },
  { id: "pill", name: "Kapsul", hint: "Tombol & input kapsul", radius: 24, buttonRadius: "pill" },
  { id: "brutal", name: "Brutal", hint: "Siku, border tebal, bayangan keras", radius: 0, buttonRadius: 0 },
];

export interface InspireFontPreset {
  id: InspireFontId;
  name: string;
  hint: string;
  heading: string;
  body: string;
  mono: string;
  /** Google Fonts families + weights to load inside the preview iframe. */
  google: { family: string; weights: string }[];
}

export const INSPIRE_FONTS: InspireFontPreset[] = [
  { id: "original", name: "Asli", hint: "Ikuti font sumber", heading: "", body: "", mono: "", google: [] },
  {
    id: "modern",
    name: "Modern",
    hint: "Plus Jakarta Sans · Inter",
    heading: "Plus Jakarta Sans",
    body: "Inter",
    mono: "JetBrains Mono",
    google: [
      { family: "Plus Jakarta Sans", weights: "500;600;700;800" },
      { family: "Inter", weights: "400;500;600;700" },
      { family: "JetBrains Mono", weights: "400;500;600" },
    ],
  },
  {
    id: "editorial",
    name: "Editorial",
    hint: "Playfair Display · Source Sans 3",
    heading: "Playfair Display",
    body: "Source Sans 3",
    mono: "JetBrains Mono",
    google: [
      { family: "Playfair Display", weights: "600;700;800" },
      { family: "Source Sans 3", weights: "400;500;600;700" },
      { family: "JetBrains Mono", weights: "400;500;600" },
    ],
  },
  {
    id: "tech",
    name: "Tech",
    hint: "Space Grotesk · IBM Plex Sans",
    heading: "Space Grotesk",
    body: "IBM Plex Sans",
    mono: "JetBrains Mono",
    google: [
      { family: "Space Grotesk", weights: "500;600;700" },
      { family: "IBM Plex Sans", weights: "400;500;600;700" },
      { family: "JetBrains Mono", weights: "400;500;600" },
    ],
  },
  {
    id: "elegant",
    name: "Elegan",
    hint: "DM Serif Display · DM Sans",
    heading: "DM Serif Display",
    body: "DM Sans",
    mono: "JetBrains Mono",
    google: [
      { family: "DM Serif Display", weights: "400" },
      { family: "DM Sans", weights: "400;500;600;700" },
      { family: "JetBrains Mono", weights: "400;500;600" },
    ],
  },
  {
    id: "friendly",
    name: "Ramah",
    hint: "Nunito · Nunito Sans",
    heading: "Nunito",
    body: "Nunito Sans",
    mono: "JetBrains Mono",
    google: [
      { family: "Nunito", weights: "600;700;800" },
      { family: "Nunito Sans", weights: "400;500;600;700" },
      { family: "JetBrains Mono", weights: "400;500;600" },
    ],
  },
];

export const INSPIRE_SECTION_LABELS: Record<InspireSectionKind, string> = {
  navbar: "Navbar",
  hero: "Hero",
  logos: "Logo / Partner",
  features: "Fitur / Layanan",
  process: "Proses",
  stats: "Statistik",
  showcase: "Galeri / Produk",
  team: "Tim",
  pricing: "Harga / Paket",
  testimonials: "Testimoni",
  faq: "FAQ",
  cta: "Call to Action",
  contact: "Kontak",
  footer: "Footer",
  unknown: "Bagian lain",
};

export const INSPIRE_ADD_SECTIONS: { id: InspireAddKind; label: string }[] = [
  { id: "features", label: "Fitur" },
  { id: "stats", label: "Statistik" },
  { id: "pricing", label: "Harga" },
  { id: "testimonials", label: "Testimoni" },
  { id: "faq", label: "FAQ" },
  { id: "cta", label: "CTA" },
  { id: "process", label: "Proses" },
  { id: "team", label: "Tim" },
  { id: "showcase", label: "Galeri" },
  { id: "contact", label: "Kontak" },
];

export const INSPIRE_REFINE_SUGGESTIONS = [
  "Buat tema gelap",
  "Ganti warna utama ke biru",
  "Perbesar judul",
  "Buat sudut lebih lembut",
  "Ganti font ke editorial",
  "Tambah bagian FAQ",
  "Tambah bagian testimoni",
  "Hapus bagian pricing",
];

export const INSPIRE_ELEMENT_LABELS: Record<InspireElementTarget, string> = {
  "hero-title": "Judul hero",
  "hero-lead": "Deskripsi hero",
  cta: "Tombol utama",
};

/** Human-readable labels for active tweak chips in the panel. */
export function describeInspireTweak(key: keyof InspireTweaks, value: InspireTweaks[keyof InspireTweaks]): string {
  switch (key) {
    case "textScale":
      return value === "sm" ? "Teks lebih kecil" : value === "lg" ? "Teks lebih besar" : "Teks ekstra besar";
    case "headingScale":
      return value === "sm" ? "Judul lebih kecil" : value === "lg" ? "Judul lebih besar" : "Judul ekstra besar";
    case "density":
      return value === "compact" ? "Tampilan rapat" : "Tampilan lega";
    case "container":
      return value === "narrow" ? "Konten lebih sempit" : "Konten lebih lebar";
    case "uppercaseHeadings":
      return "Judul kapital";
    case "headingWeight":
      return value === "light" ? "Judul lebih tipis" : value === "bold" ? "Judul lebih tebal" : "Judul sangat tebal";
    case "headingAlign":
      return value === "center" ? "Judul rata tengah" : value === "right" ? "Judul rata kanan" : "Judul rata kiri";
    case "tracking":
      return value === "tight" ? "Huruf lebih rapat" : "Huruf lebih renggang";
    case "buttons":
      return value === "pill"
        ? "Tombol kapsul"
        : value === "square"
          ? "Tombol kotak"
          : value === "outline"
            ? "Tombol outline"
            : value === "big"
              ? "Tombol lebih besar"
              : "Tombol lebih kecil";
    case "theme":
      return value === "dark" ? "Tema gelap" : "Tema terang";
    case "shadow":
      return value === "none" ? "Tanpa bayangan" : value === "soft" ? "Bayangan lembut" : "Bayangan keras";
    case "motion":
      return "Animasi dimatikan";
    default:
      return key;
  }
}

/** Maximum characters accepted when pasting source code. */
export const INSPIRE_MAX_CHARS = 100000;

export interface InspireDetectedSection {
  key: string;
  kind: InspireSectionKind;
  label: string;
  heading: string;
}

export interface InspireAnalysis {
  title: string;
  primary: string;
  accent: string;
  colorFamilies: string[];
  tailwind: boolean;
  fonts: string[];
  isDark: boolean;
  sections: InspireDetectedSection[];
  chars: number;
}
