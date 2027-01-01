import type { CategoryId, SectionId, StyleId } from "./types";

export interface StylePreset {
  id: StyleId;
  name: string;
  tagline: string;
  recommendedPalette: string;
  /** Short keywords that map prompts to this style */
  keywords: string[];
}

export const STYLES: StylePreset[] = [
  {
    id: "minimalist",
    name: "Minimalist",
    tagline: "Bersih, lapang, editorial",
    recommendedPalette: "stone",
    keywords: ["minimal", "minimalis", "bersih", "clean", "simple", "simpel"],
  },
  {
    id: "glassmorphism",
    name: "Glassmorphism",
    tagline: "Kaca buram, gradasi lembut",
    recommendedPalette: "violet",
    keywords: ["glass", "glassmorphism", "kaca", "blur", "frosted", "kaca buram"],
  },
  {
    id: "brutalism",
    name: "Brutalism",
    tagline: "Berani, tebal, penuh kontras",
    recommendedPalette: "amber",
    keywords: ["brutal", "brutalism", "brutalis", "neobrutalism", "tebal", "gebukan", "raw"],
  },
  {
    id: "corporate",
    name: "Corporate",
    tagline: "Rapi, terpercaya, profesional",
    recommendedPalette: "sky",
    keywords: ["corporate", "korporat", "profesional", "professional", "bisnis", "enterprise", "formal"],
  },
  {
    id: "modern-dark",
    name: "Modern Dark",
    tagline: "Gelap, premium, berkelas",
    recommendedPalette: "indigo",
    keywords: ["dark", "gelap", "modern dark", "neon", "premium", "futuristik", "futuristic", "hacker"],
  },
  {
    id: "retro",
    name: "Retro",
    tagline: "Hangat, klasik, playful",
    recommendedPalette: "orange",
    keywords: ["retro", "vintage", "klasik", "70an", "80an", "groovy", "hangat", "playful"],
  },
  {
    id: "aurora",
    name: "Aurora",
    tagline: "Pastel bercahaya, gradasi lembut",
    recommendedPalette: "violet",
    keywords: ["aurora", "pastel", "gradasi", "gradient", "dreamy", "mesh", "lembut", "soft", "cahaya", "warna lembut"],
  },
  {
    id: "editorial",
    name: "Editorial",
    tagline: "Serif majalah, ritme baca rapi",
    recommendedPalette: "stone",
    keywords: ["editorial", "majalah", "magazine", "koran", "newspaper", "jurnal", "serif", "tipografi", "typographic", "cetak", "artikel"],
  },
  {
    id: "synthwave",
    name: "Synthwave",
    tagline: "Neon gelap, grid retro-futuristik",
    recommendedPalette: "violet",
    keywords: ["synthwave", "synth", "cyberpunk", "cyber", "retrowave", "vaporwave", "arcade", "miami", "neon gelap", "grid neon"],
  },
  {
    id: "clay",
    name: "Clay",
    tagline: "Bulat kenyal, lembut 3D",
    recommendedPalette: "sky",
    keywords: ["clay", "claymorphism", "neumorphism", "neumorfik", "kenyal", "bouncy", "timbul", "gelembung", "bubble", "chunky", "lucu", "ceria", "colorful", "warna-warni", "soft ui"],
  },
  {
    id: "terminal",
    name: "Terminal",
    tagline: "CRT monokrom, prompt konsol",
    recommendedPalette: "lime",
    keywords: ["terminal", "crt", "konsol", "console", "cli", "tui", "matrix", "green screen", "layar hijau", "hacker terminal", "komputer lama"],
  },
  {
    id: "riso",
    name: "Risograph",
    tagline: "Cetak zine, halftone, punk",
    recommendedPalette: "rose",
    keywords: ["riso", "risograph", "zine", "fanzine", "punk", "halftone", "duotone", "kolase", "collage", "xerox", "fotokopi", "poster cetak"],
  },
  {
    id: "memphis",
    name: "Memphis",
    tagline: "Geometris 90-an, confetti, ceria",
    recommendedPalette: "amber",
    keywords: ["memphis", "confetti", "squiggle", "pop art", "popart", "90an", "90s", "bentuk acak", "kaleidoskop", "geometris penuh warna"],
  },
  {
    id: "blueprint",
    name: "Blueprint",
    tagline: "Cetak biru teknis, garis putus-putus",
    recommendedPalette: "sky",
    keywords: ["blueprint", "cetak biru", "blue print", "schematic", "skema", "denah", "drafting", "grid biru", "wireframe", "rekayasa", "teknik sipil"],
  },
  {
    id: "solarpunk",
    name: "Solarpunk",
    tagline: "Organik, hangat, hijau optimistis",
    recommendedPalette: "emerald",
    keywords: ["solarpunk", "organik", "organic", "botani", "botanical", "taman", "garden", "eco", "sustainable", "ramah lingkungan", "futuristik hijau", "alam terbuka"],
  },
  {
    id: "3d",
    name: "3D Immersive",
    tagline: "Kedalaman 3D, kartu melayang, parallax",
    recommendedPalette: "indigo",
    keywords: ["3d", "3d ui", "ui 3d", "web 3d", "desain 3d", "efek 3d", "gaya 3d", "tampilan 3d", "tiga dimensi", "spatial", "spasial", "immersive", "imersif", "isometric", "isometrik", "parallax", "kedalaman", "depth", "dimensi", "kartu melayang", "floating card", "glass 3d", "interaktif 3d"],
  },
];

export interface CategoryPreset {
  id: CategoryId;
  name: string;
  description: string;
  keywords: string[];
  navLabels: Partial<Record<SectionId, string>>;
}

export const CATEGORIES: CategoryPreset[] = [
  {
    id: "saas",
    name: "SaaS",
    description: "Aplikasi & software",
    keywords: ["saas", "software", "aplikasi", "app", "platform", "startup", "b2b", "tool", "dashboard", "ai"],
    navLabels: { features: "Fitur", showcase: "Solusi", pricing: "Harga", testimonials: "Testimoni", faq: "FAQ" },
  },
  {
    id: "portfolio",
    name: "Portfolio",
    description: "Personal & kreatif",
    keywords: ["portfolio", "portofolio", "personal", "freelancer", "desainer", "designer", "developer", "fotografer", "resume", "cv"],
    navLabels: { features: "Layanan", showcase: "Karya", stats: "Tentang", pricing: "Harga", testimonials: "Testimoni", faq: "FAQ", cta: "Kontak" },
  },
  {
    id: "ecommerce",
    name: "E-Commerce",
    description: "Toko & produk",
    keywords: ["ecommerce", "e-commerce", "toko", "shop", "store", "jualan", "belanja", "fashion", "skincare", "kuliner", "katalog"],
    navLabels: { features: "Keunggulan", showcase: "Produk", pricing: "Promo", testimonials: "Ulasan", faq: "Bantuan", cta: "Newsletter" },
  },
  {
    id: "agency",
    name: "Agency",
    description: "Studio & jasa",
    keywords: ["agency", "agensi", "studio", "biro", "konsultan", "digital agency", "branding", "creative"],
    navLabels: { features: "Layanan", showcase: "Studi Kasus", stats: "Angka", pricing: "Paket", testimonials: "Klien", faq: "FAQ", cta: "Kontak" },
  },
  {
    id: "event",
    name: "Event",
    description: "Konferensi & acara",
    keywords: ["event", "acara", "konferensi", "conference", "seminar", "festival", "summit", "webinar", "meetup", "tiket"],
    navLabels: { features: "Kenapa Hadir", showcase: "Speaker", stats: "Acara", pricing: "Tiket", testimonials: "Kata Mereka", faq: "FAQ", cta: "Daftar" },
  },
];

export interface PalettePreset {
  id: string;
  name: string;
  primary: string;
  accent: string;
}

export const PALETTES: PalettePreset[] = [
  { id: "indigo", name: "Indigo", primary: "#6366f1", accent: "#f59e0b" },
  { id: "violet", name: "Violet", primary: "#8b5cf6", accent: "#f472b6" },
  { id: "sky", name: "Sky", primary: "#0ea5e9", accent: "#a78bfa" },
  { id: "emerald", name: "Emerald", primary: "#10b981", accent: "#fbbf24" },
  { id: "lime", name: "Neon Lime", primary: "#84cc16", accent: "#22d3ee" },
  { id: "amber", name: "Amber", primary: "#f59e0b", accent: "#0d9488" },
  { id: "orange", name: "Orange", primary: "#f97316", accent: "#facc15" },
  { id: "rose", name: "Rose", primary: "#f43f5e", accent: "#fbbf24" },
  { id: "stone", name: "Stone", primary: "#57534e", accent: "#f97316" },
  { id: "mono", name: "Mono", primary: "#27272a", accent: "#a1a1aa" },
];

/** Keyword → color name mapping (Indonesian + English). */
export const COLOR_WORDS: { words: string[]; palette: string }[] = [
  { words: ["indigo", "nila"], palette: "indigo" },
  { words: ["ungu", "purple", "violet", "lavender", "lilac"], palette: "violet" },
  { words: ["biru", "blue", "sky", "langit", "azure", "navy"], palette: "sky" },
  { words: ["hijau", "green", "emerald", "mint", "tosca", "teal"], palette: "emerald" },
  { words: ["lime", "neon hijau", "neon green", "acid"], palette: "lime" },
  { words: ["kuning", "yellow", "emas", "gold", "amber"], palette: "amber" },
  { words: ["oranye", "orange", "jingga", "terracotta"], palette: "orange" },
  { words: ["merah", "red", "rose", "pink", "pink", "magenta", "fuchsia", "maroon"], palette: "rose" },
  { words: ["hitam", "black", "monokrom", "monochrome", "mono", "abu", "gray", "grey", "netral", "neutral"], palette: "mono" },
];

export const SECTION_LABELS: Record<SectionId, string> = {
  navbar: "Navbar",
  hero: "Hero",
  logos: "Logo / Trusted By",
  features: "Fitur / Layanan",
  process: "Proses / Cara Kerja",
  stats: "Statistik",
  showcase: "Showcase / Produk",
  team: "Tim / Pembicara",
  pricing: "Pricing / Paket",
  testimonials: "Testimoni",
  faq: "FAQ",
  cta: "Call to Action",
  footer: "Footer",
};

/** Sections that can be added/removed by refine (non-structural ones). */
export const OPTIONAL_SECTIONS: SectionId[] = [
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
];

/** Order of section labels shown in refine help and summary. */
export const ORDERED_SECTIONS: SectionId[] = [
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

export const EXAMPLE_PROMPTS: { label: string; prompt: string }[] = [
  {
    label: "SaaS gelap neon",
    prompt:
      "Buat landing page SaaS untuk manajemen proyek dengan gaya modern dark, nuansa gelap neon, ada section pricing 3 kolom dan testimoni.",
  },
  {
    label: "Portfolio minimalis",
    prompt:
      "Portfolio minimalis untuk product designer, bersih ala editorial, warna netral, lengkapi dengan karya terbaru dan testimoni klien.",
  },
  {
    label: "Toko online retro",
    prompt:
      "Landing page toko online fashion lokal dengan gaya retro hangat, warna oranye, tampilkan produk unggulan, ulasan pembeli, dan FAQ.",
  },
  {
    label: "Agensi brutalist",
    prompt:
      "Landing page agency kreatif bergaya brutalism dengan warna kuning tegas, ada studi kasus, paket harga, dan testimoni klien.",
  },
  {
    label: "Event glassmorphism",
    prompt:
      "Landing page event konferensi teknologi 2027 dengan gaya glassmorphism ungu, daftar speaker, harga tiket 3 tier, dan FAQ.",
  },
  {
    label: "Portfolio retro playful",
    prompt:
      "Portfolio fotografer dengan gaya retro playful warna hijau, tampilkan galeri karya, statistik pengalaman, dan ajakan menghubungi.",
  },
  {
    label: "SaaS aurora pastel",
    prompt:
      "Landing page SaaS kolaborasi tim dengan gaya aurora pastel warna ungu, suasana lembut dan bercahaya, lengkap dengan fitur, harga, dan testimoni.",
  },
  {
    label: "Studio editorial serif",
    prompt:
      "Landing page studio arsitektur bergaya editorial majalah, tipografi serif, warna netral hangat, ada studi kasus, proses kerja, dan testimoni klien.",
  },
  {
    label: "Event synthwave neon",
    prompt:
      "Landing page festival musik elektronik dengan gaya synthwave neon gelap, daftar lineup, harga tiket 3 tier, dan FAQ.",
  },
  {
    label: "Toko online clay ceria",
    prompt:
      "Landing page toko online perlengkapan anak dengan gaya clay ceria warna-warni, tampilkan produk unggulan, ulasan pembeli, dan FAQ.",
  },
  {
    label: "Terminal hacker",
    prompt:
      "Landing page tool developer CLI dengan gaya terminal CRT hijau, nuansa konsol retro, fitur, harga, dan FAQ.",
  },
  {
    label: "Zine risograph punk",
    prompt:
      "Landing page festival zine musik independen bergaya risograph halftone, kolase punk, jadwal acara, tiket, dan FAQ.",
  },
  {
    label: "Blueprint teknik",
    prompt:
      "Landing page studio arsitektur dengan gaya blueprint teknis, grid biru dan garis putus-putus, studi kasus, proses, dan testimoni.",
  },
  {
    label: "Solarpunk hijau",
    prompt:
      "Landing page komunitas kota hijau dengan gaya solarpunk organik, warna hijau hangat, program, statistik dampak, dan FAQ.",
  },
  {
    label: "SaaS 3D interaktif",
    prompt:
      "Landing page SaaS kolaborasi visual dengan gaya 3D UI interaktif, kartu kaca melayang, kedalaman parallax, fitur, harga, dan testimoni.",
  },
  {
    label: "Portfolio 3D spatial",
    prompt:
      "Portfolio desainer produk dengan gaya 3D immersive, kartu karya melayang dan efek kedalaman, layanan, karya, dan kontak.",
  },
];

export const REFINE_SUGGESTIONS = [
  "Perbesar ukuran hero",
  "Ganti warna utama ke biru",
  "Tambah section FAQ",
  "Tambahkan section pricing",
  "Hapus section pricing",
  "Ganti font ke serif elegan",
  "Buat sudut lebih tegas",
  "Ganti gaya ke glassmorphism",
  "Ganti gaya ke aurora",
  "Ganti gaya ke editorial",
  "Ganti gaya ke synthwave",
  "Ganti gaya ke clay",
  "Ganti gaya ke terminal",
  "Ganti gaya ke risograph",
  "Ganti gaya ke memphis",
  "Ganti gaya ke blueprint",
  "Ganti gaya ke solarpunk",
  "Ganti gaya ke 3d",
];

export const QUICK_STYLE_LIST = STYLES;
