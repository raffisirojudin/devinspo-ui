import type { CategoryId, StyleId } from "../types";

/**
 * Offline design recipe library.
 *
 * Each recipe bundles a coherent set of section layouts and a decorative motif
 * so a generated page reads as one art direction instead of randomly mixed
 * blocks. No network access is required — recipes are curated locally.
 */

export type Motif = "grid" | "dots" | "stripes" | "glow" | "none";

export interface RecipePrefs {
  hero?: "split" | "reverse" | "centered" | "stacked";
  logos?: "row" | "marquee";
  features?: "cards" | "numbered" | "editorial";
  process?: "list" | "cards";
  team?: "list" | "grid" | "grid-alt";
  showcase?: "rows" | "grid";
  pricing?: "stacked" | "columns";
  testimonials?: "wall" | "marquee" | "grid";
  faq?: "accordion" | "grid";
  cta?: "centered" | "split";
}

export interface DesignRecipe {
  id: string;
  name: string;
  description: string;
  /** Styles this recipe is designed for. */
  styles: StyleId[];
  /** When set, the recipe is only eligible for these page categories. */
  categories?: CategoryId[];
  motif: Motif;
  prefs: RecipePrefs;
}

const ALL_STYLES: StyleId[] = [
  "minimalist",
  "glassmorphism",
  "brutalism",
  "corporate",
  "modern-dark",
  "retro",
  "aurora",
  "editorial",
  "synthwave",
  "clay",
  "terminal",
  "riso",
  "memphis",
  "blueprint",
  "solarpunk",
  "3d",
];

export const DESIGN_RECIPES: DesignRecipe[] = [
  {
    id: "editorial-ledger",
    name: "Editorial Ledger",
    description: "Typographic, datar, dan rapi dengan alur baca seperti laporan kurasi.",
    styles: ["minimalist", "corporate", "modern-dark", "retro", "glassmorphism", "editorial", "terminal", "blueprint"],
    motif: "none",
    prefs: {
      hero: "reverse",
      logos: "row",
      features: "editorial",
      process: "list",
      team: "list",
      showcase: "rows",
      pricing: "stacked",
      testimonials: "wall",
      faq: "accordion",
      cta: "split",
    },
  },
  {
    id: "product-bento",
    name: "Product Bento",
    description: "Fokus ke produk: panel visual padat, kartu fitur, dan ritme grid.",
    styles: ["glassmorphism", "modern-dark", "corporate", "aurora", "synthwave", "clay", "memphis", "solarpunk", "3d"],
    motif: "glow",
    prefs: {
      hero: "split",
      logos: "marquee",
      features: "cards",
      process: "cards",
      team: "grid",
      showcase: "grid",
      pricing: "columns",
      testimonials: "grid",
      faq: "accordion",
      cta: "centered",
    },
  },
  {
    id: "bold-poster",
    name: "Bold Poster",
    description: "Komposisi poster: headline besar, blok tebal, dan kontras tinggi.",
    styles: ["brutalism", "retro", "minimalist", "riso", "memphis", "terminal"],
    motif: "stripes",
    prefs: {
      hero: "stacked",
      logos: "marquee",
      features: "numbered",
      process: "cards",
      team: "list",
      showcase: "rows",
      pricing: "stacked",
      testimonials: "grid",
      faq: "accordion",
      cta: "split",
    },
  },
  {
    id: "calm-grid",
    name: "Calm Grid",
    description: "Simetris dan tenang dengan hero terpusat serta grid yang lapang.",
    styles: ["corporate", "minimalist", "glassmorphism", "retro", "aurora", "editorial", "clay", "blueprint", "solarpunk", "3d"],
    motif: "dots",
    prefs: {
      hero: "centered",
      logos: "row",
      features: "editorial",
      process: "cards",
      team: "grid",
      showcase: "grid",
      pricing: "stacked",
      testimonials: "wall",
      faq: "grid",
      cta: "centered",
    },
  },
  {
    id: "launch-split",
    name: "Launch Split",
    description: "Hero asimetris untuk peluncuran produk dengan bukti sosial bergerak.",
    styles: ["corporate", "glassmorphism", "modern-dark", "synthwave", "terminal", "blueprint"],
    motif: "glow",
    prefs: {
      hero: "reverse",
      logos: "marquee",
      features: "cards",
      process: "cards",
      team: "grid-alt",
      showcase: "grid",
      pricing: "columns",
      testimonials: "marquee",
      faq: "grid",
      cta: "split",
    },
  },
  {
    id: "story-wall",
    name: "Story Wall",
    description: "Naratif: kutipan besar, daftar bernomor, dan alur horizontal yang jelas.",
    styles: ["minimalist", "corporate", "modern-dark", "glassmorphism", "aurora", "editorial", "solarpunk"],
    motif: "grid",
    prefs: {
      hero: "split",
      logos: "row",
      features: "editorial",
      process: "list",
      team: "grid",
      showcase: "rows",
      pricing: "stacked",
      testimonials: "wall",
      faq: "grid",
      cta: "centered",
    },
  },
  {
    id: "signal-band",
    name: "Signal Band",
    description: "Hero terpusat dengan band informasi dan aksen dekoratif berulang.",
    styles: ["brutalism", "modern-dark", "retro", "synthwave", "clay", "riso", "memphis"],
    motif: "dots",
    prefs: {
      hero: "centered",
      logos: "marquee",
      features: "numbered",
      process: "cards",
      team: "grid",
      showcase: "grid",
      pricing: "stacked",
      testimonials: "marquee",
      faq: "accordion",
      cta: "split",
    },
  },
  {
    id: "type-specimen",
    name: "Type Specimen",
    description: "Tipografi sebagai bintang utama dengan garis, nomor, dan label tegas.",
    styles: ["brutalism", "retro", "corporate", "editorial", "synthwave", "riso", "terminal", "blueprint"],
    motif: "grid",
    prefs: {
      hero: "reverse",
      logos: "row",
      features: "numbered",
      process: "cards",
      team: "grid",
      showcase: "rows",
      pricing: "columns",
      testimonials: "grid",
      faq: "accordion",
      cta: "split",
    },
  },
  {
    id: "studio-case",
    name: "Studio Case",
    description: "Format studi kasus: karya sebagai daftar editorial dan proses yang runtut.",
    styles: ALL_STYLES,
    categories: ["portfolio", "agency", "ecommerce", "event"],
    motif: "grid",
    prefs: {
      hero: "stacked",
      logos: "row",
      features: "editorial",
      process: "list",
      team: "grid",
      showcase: "rows",
      pricing: "stacked",
      testimonials: "grid",
      faq: "accordion",
      cta: "centered",
    },
  },
  {
    id: "magazine-spread",
    name: "Magazine Spread",
    description: "Tata letak majalah: hero asimetris, fitur editorial, dan ritme garis yang tenang.",
    styles: ["editorial", "minimalist", "corporate"],
    motif: "none",
    prefs: {
      hero: "reverse",
      logos: "row",
      features: "editorial",
      process: "list",
      team: "list",
      showcase: "rows",
      pricing: "stacked",
      testimonials: "wall",
      faq: "accordion",
      cta: "split",
    },
  },
  {
    id: "aurora-flow",
    name: "Aurora Flow",
    description: "Gradasi lembut, kartu kaca pastel, dan alur visual yang lapang.",
    styles: ["aurora", "glassmorphism", "clay"],
    motif: "glow",
    prefs: {
      hero: "centered",
      logos: "marquee",
      features: "cards",
      process: "cards",
      team: "grid",
      showcase: "grid",
      pricing: "columns",
      testimonials: "grid",
      faq: "grid",
      cta: "centered",
    },
  },
  {
    id: "neon-arcade",
    name: "Neon Arcade",
    description: "Hero terpusat bercahaya, kartu bernomor, dan marquee bergerak.",
    styles: ["synthwave", "modern-dark"],
    motif: "grid",
    prefs: {
      hero: "centered",
      logos: "marquee",
      features: "numbered",
      process: "cards",
      team: "grid-alt",
      showcase: "grid",
      pricing: "columns",
      testimonials: "marquee",
      faq: "grid",
      cta: "split",
    },
  },
  {
    id: "clay-playground",
    name: "Clay Playground",
    description: "Bentuk bulat kenyal, kartu timbul, dan komposisi playful.",
    styles: ["clay", "aurora", "retro"],
    motif: "dots",
    prefs: {
      hero: "split",
      logos: "row",
      features: "cards",
      process: "cards",
      team: "grid",
      showcase: "grid",
      pricing: "stacked",
      testimonials: "grid",
      faq: "accordion",
      cta: "centered",
    },
  },
  {
    id: "debug-console",
    name: "Debug Console",
    description: "Alur log vertikal: hero terpusat, proses bernomor, dan panel konsol rapat.",
    styles: ["terminal", "modern-dark", "blueprint"],
    motif: "grid",
    prefs: {
      hero: "centered",
      logos: "row",
      features: "numbered",
      process: "list",
      team: "list",
      showcase: "rows",
      pricing: "stacked",
      testimonials: "grid",
      faq: "accordion",
      cta: "centered",
    },
  },
  {
    id: "zine-cut",
    name: "Zine Cut",
    description: "Kolase potongan poster: headline besar, fitur editorial, dan ritme baris tegas.",
    styles: ["riso", "brutalism", "editorial"],
    motif: "dots",
    prefs: {
      hero: "stacked",
      logos: "marquee",
      features: "editorial",
      process: "list",
      team: "list",
      showcase: "rows",
      pricing: "columns",
      testimonials: "wall",
      faq: "accordion",
      cta: "split",
    },
  },
  {
    id: "confetti-pop",
    name: "Confetti Pop",
    description: "Komposisi playful: hero terbelah, kartu angka, dan marquee ceria.",
    styles: ["memphis", "clay", "retro"],
    motif: "dots",
    prefs: {
      hero: "split",
      logos: "marquee",
      features: "numbered",
      process: "cards",
      team: "grid-alt",
      showcase: "grid",
      pricing: "columns",
      testimonials: "marquee",
      faq: "grid",
      cta: "split",
    },
  },
  {
    id: "schematic-sheet",
    name: "Schematic Sheet",
    description: "Lembar teknis: hero terstack, fitur editorial, dan proses runtut.",
    styles: ["blueprint", "corporate", "terminal"],
    motif: "grid",
    prefs: {
      hero: "stacked",
      logos: "row",
      features: "editorial",
      process: "list",
      team: "list",
      showcase: "rows",
      pricing: "stacked",
      testimonials: "grid",
      faq: "accordion",
      cta: "centered",
    },
  },
  {
    id: "garden-loop",
    name: "Garden Loop",
    description: "Alur organik hangat: hero asimetris, kartu fitur, dan cerita panjang.",
    styles: ["solarpunk", "minimalist", "corporate"],
    motif: "glow",
    prefs: {
      hero: "reverse",
      logos: "row",
      features: "cards",
      process: "cards",
      team: "grid",
      showcase: "rows",
      pricing: "stacked",
      testimonials: "marquee",
      faq: "grid",
      cta: "centered",
    },
  },
  {
    id: "depth-stage",
    name: "Depth Stage",
    description: "Panggung 3D: lapisan melayang, kartu kaca timbul, dan ritme visual yang hidup.",
    styles: ["3d", "glassmorphism", "aurora", "synthwave"],
    motif: "glow",
    prefs: {
      hero: "split",
      logos: "row",
      features: "cards",
      process: "cards",
      team: "grid",
      showcase: "grid",
      pricing: "stacked",
      testimonials: "grid",
      faq: "accordion",
      cta: "centered",
    },
  },
];

/** Styles whose process list/card preference is inverted by the renderer. */
const EDITORIAL_PROCESS_STYLES: StyleId[] = ["minimalist", "modern-dark", "glassmorphism", "editorial", "synthwave", "terminal", "blueprint"];

function hashString(text: string): number {
  let hash = 2166136261;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

/** Deterministically choose a recipe for the given seed, style and category. */
export function pickRecipe(seed: number, style: StyleId, category: CategoryId): DesignRecipe {
  const eligible = DESIGN_RECIPES.filter(
    (recipe) => recipe.styles.includes(style) && (!recipe.categories || recipe.categories.includes(category)),
  );
  const pool = eligible.length > 0 ? eligible : DESIGN_RECIPES.filter((recipe) => recipe.styles.includes(style));
  const fallback = pool.length > 0 ? pool : DESIGN_RECIPES;
  const index = hashString(`${seed}|${style}|${category}|${fallback.length}`) % fallback.length;
  return fallback[index];
}

/** Translate semantic recipe preferences into the numeric rolls used by sections. */
export function resolveRecipeVariants(recipe: DesignRecipe, style: StyleId): Partial<Record<string, number>> {
  const p = recipe.prefs;
  const out: Partial<Record<string, number>> = {};

  switch (p.hero) {
    case "reverse":
      out.hero = 0;
      break;
    case "split":
      out.hero = 1;
      break;
    case "centered":
      out.hero = 2;
      break;
    case "stacked":
      out.hero = 3;
      break;
  }

  if (p.logos) out.logos = p.logos === "marquee" ? 2 : 0;

  switch (p.features) {
    case "cards":
      out.features = 0;
      break;
    case "numbered":
      out.features = 1;
      break;
    case "editorial":
      out.features = 2;
      break;
  }

  if (p.process) {
    const editorial = EDITORIAL_PROCESS_STYLES.includes(style);
    if (p.process === "list") out.process = editorial ? 1 : 0;
    else out.process = editorial ? 0 : 1;
  }

  switch (p.team) {
    case "list":
      out.team = 0;
      break;
    case "grid":
      out.team = 1;
      break;
    case "grid-alt":
      out.team = 2;
      break;
  }

  if (p.showcase) out.showcase = p.showcase === "rows" ? 0 : 1;
  if (p.pricing) out.pricing = p.pricing === "stacked" ? 0 : 1;

  switch (p.testimonials) {
    case "wall":
      out.testimonials = 0;
      break;
    case "marquee":
      out.testimonials = 1;
      break;
    case "grid":
      out.testimonials = 2;
      break;
  }

  if (p.faq) out.faq = p.faq === "grid" ? 1 : 0;
  if (p.cta) out.cta = p.cta === "split" ? 1 : 0;

  return out;
}
