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
}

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
  /** Inline text edits made by clicking text in the preview. */
  textEdits: InspireTextEdit[];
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
  "Ganti warna utama ke biru",
  "Buat sudut lebih lembut",
  "Ganti font ke modern",
  "Tambah bagian testimoni",
  "Tambah bagian FAQ",
  "Hapus bagian pricing",
];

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
