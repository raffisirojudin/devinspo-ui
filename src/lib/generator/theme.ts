import type { DesignSpec, StyleId } from "../types";
import { bestTextOn, buildShades, rgba, type BrandShades } from "../colors";
import { h, type VNode } from "./vnode";

interface FontDef {
  google: string;
  stack: string;
}

const FONTS = {
  inter: { google: "Inter:wght@400;500;600;700", stack: "'Inter', ui-sans-serif, system-ui, sans-serif" },
  space: { google: "Space+Grotesk:wght@500;600;700", stack: "'Space Grotesk', 'Inter', sans-serif" },
  instrument: { google: "Instrument+Serif:ital@0;1", stack: "'Instrument Serif', Georgia, 'Times New Roman', serif" },
  archivo: { google: "Archivo+Black", stack: "'Archivo Black', 'Arial Black', Impact, sans-serif" },
  jakarta: { google: "Plus+Jakarta+Sans:wght@500;600;700;800", stack: "'Plus Jakarta Sans', 'Inter', sans-serif" },
  sora: { google: "Sora:wght@500;600;700;800", stack: "'Sora', 'Inter', sans-serif" },
  fraunces: { google: "Fraunces:opsz,wght@9..144,500;9..144,600;9..144,700", stack: "'Fraunces', Georgia, 'Times New Roman', serif" },
  dm: { google: "DM+Sans:wght@400;500;600;700", stack: "'DM Sans', ui-sans-serif, system-ui, sans-serif" },
  mono: { google: "JetBrains+Mono:wght@500;600;700", stack: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', monospace" },
  outfit: { google: "Outfit:wght@500;600;700;800", stack: "'Outfit', 'Inter', ui-sans-serif, system-ui, sans-serif" },
  playfair: {
    google: "Playfair+Display:ital,wght@0,500;0,600;0,700;0,800;1,500;1,600",
    stack: "'Playfair Display', Georgia, 'Times New Roman', serif",
  },
  orbitron: { google: "Orbitron:wght@600;700;800;900", stack: "'Orbitron', 'Space Grotesk', sans-serif" },
  nunito: { google: "Nunito:wght@600;700;800;900", stack: "'Nunito', 'Inter', ui-sans-serif, system-ui, sans-serif" },
  bebas: { google: "Bebas+Neue", stack: "'Bebas Neue', 'Archivo Black', Impact, sans-serif" },
} satisfies Record<string, FontDef>;

type FontKey = keyof typeof FONTS;

const STYLE_FONTS: Record<StyleId, { display: FontKey; body: FontKey }> = {
  minimalist: { display: "instrument", body: "inter" },
  glassmorphism: { display: "sora", body: "inter" },
  brutalism: { display: "archivo", body: "space" },
  corporate: { display: "jakarta", body: "inter" },
  "modern-dark": { display: "space", body: "inter" },
  retro: { display: "fraunces", body: "dm" },
  aurora: { display: "outfit", body: "dm" },
  editorial: { display: "playfair", body: "dm" },
  synthwave: { display: "orbitron", body: "space" },
  clay: { display: "nunito", body: "dm" },
  terminal: { display: "mono", body: "mono" },
  riso: { display: "bebas", body: "dm" },
  memphis: { display: "jakarta", body: "dm" },
  blueprint: { display: "space", body: "inter" },
  solarpunk: { display: "fraunces", body: "dm" },
  "3d": { display: "sora", body: "inter" },
};

const FONT_MOODS: Record<string, { display: FontKey; body: FontKey }> = {
  modern: { display: "space", body: "inter" },
  editorial: { display: "playfair", body: "dm" },
  mono: { display: "mono", body: "mono" },
  bold: { display: "archivo", body: "space" },
};

export interface Theme {
  style: StyleId;
  dark: boolean;
  primary: string;
  accent: string;
  shades: BrandShades;
  onBrand: string;
  onAccent: string;
  displayKey: FontKey;
  bodyKey: FontKey;
  googleFontsUrl: string;
  css: string;
  page: string;
  section: string;
  sectionLayer: string;
  heroPadding: string;
  nav: string;
  navInner: string;
  navLink: string;
  navCta: string;
  logoMark: string;
  logoText: string;
  eyebrow: string;
  h1: string;
  h2: string;
  h3: string;
  lead: string;
  sub: string;
  muted: string;
  card: string;
  cardHover: string;
  tile: string;
  panel: string;
  btnPrimary: string;
  btnSecondary: string;
  chip: string;
  iconWrap: string;
  sectionAlt: string;
  softBorder: string;
  hoverBg: string;
  highlight: string;
  badge: string;
  statValue: string;
  faqItem: string;
  footer: string;
  footerLink: string;
  input: string;
  avatar: string;
  tag: string;
  bgSoft: string;
  star: string;
  check: string;
  rule: string;
  label: string;
  num: string;
  backdrop: VNode[];
  radiusClass: string;
}

function buildFonts(spec: DesignSpec): { display: FontKey; body: FontKey; url: string } {
  const base = STYLE_FONTS[spec.style];
  const chosen = spec.fontMood !== "default" && FONT_MOODS[spec.fontMood] ? FONT_MOODS[spec.fontMood] : base;
  const keys = Array.from(new Set<FontKey>([chosen.display, chosen.body]));
  const url = `https://fonts.googleapis.com/css2?${keys
    .map((k) => `family=${FONTS[k].google}`)
    .join("&")}&display=swap`;
  return { display: chosen.display, body: chosen.body, url };
}

function heroHeading(style: StyleId, scale: 1 | 2 | 3): string {
  const sizes: Record<StyleId, [string, string, string]> = {
    minimalist: [
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-6xl sm:text-7xl lg:text-8xl",
      "text-6xl sm:text-7xl lg:text-8xl xl:text-9xl",
    ],
    glassmorphism: [
      "text-4xl sm:text-5xl lg:text-6xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl xl:text-8xl",
    ],
    brutalism: [
      "text-4xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-7xl lg:text-8xl",
      "text-5xl sm:text-7xl lg:text-8xl xl:text-9xl",
    ],
    corporate: [
      "text-4xl sm:text-5xl lg:text-6xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl xl:text-8xl",
    ],
    "modern-dark": [
      "text-4xl sm:text-5xl lg:text-6xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl xl:text-8xl",
    ],
    retro: [
      "text-4xl sm:text-5xl lg:text-6xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl xl:text-8xl",
    ],
    aurora: [
      "text-4xl sm:text-5xl lg:text-6xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl xl:text-8xl",
    ],
    editorial: [
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-6xl sm:text-7xl lg:text-8xl",
      "text-6xl sm:text-7xl lg:text-8xl xl:text-9xl",
    ],
    synthwave: [
      "text-4xl sm:text-5xl lg:text-6xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl xl:text-8xl",
    ],
    clay: [
      "text-4xl sm:text-5xl lg:text-6xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl xl:text-8xl",
    ],
    terminal: [
      "text-3xl sm:text-5xl lg:text-6xl",
      "text-4xl sm:text-6xl lg:text-7xl",
      "text-4xl sm:text-6xl lg:text-7xl xl:text-8xl",
    ],
    riso: [
      "text-5xl sm:text-7xl lg:text-8xl",
      "text-6xl sm:text-7xl lg:text-8xl",
      "text-6xl sm:text-8xl lg:text-9xl",
    ],
    memphis: [
      "text-4xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-7xl lg:text-8xl",
    ],
    blueprint: [
      "text-4xl sm:text-5xl lg:text-6xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl xl:text-8xl",
    ],
    solarpunk: [
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-6xl sm:text-7xl lg:text-8xl",
      "text-6xl sm:text-7xl lg:text-8xl xl:text-9xl",
    ],
    "3d": [
      "text-4xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-6xl lg:text-7xl",
      "text-5xl sm:text-7xl lg:text-8xl",
    ],
  };
  const prefixes: Record<StyleId, string> = {
    minimalist: "font-display leading-[1.02] tracking-tight",
    glassmorphism: "font-display font-bold leading-[1.08] tracking-tight",
    brutalism: "font-display uppercase leading-[0.95]",
    corporate: "font-display font-extrabold leading-[1.08] tracking-tight",
    "modern-dark": "font-display font-bold leading-[1.08] tracking-tight",
    retro: "font-display leading-[1.05]",
    aurora: "font-display font-bold leading-[1.06] tracking-tight",
    editorial: "font-display font-semibold leading-[1.01] tracking-tight",
    synthwave: "font-display font-extrabold uppercase leading-[1.06] tracking-tight",
    clay: "font-display font-black leading-[1.05] tracking-tight",
    terminal: "font-display font-bold leading-[1.08] tracking-tight",
    riso: "font-display uppercase leading-[0.9] tracking-tight",
    memphis: "font-display font-extrabold leading-[1.02] tracking-tight",
    blueprint: "font-display font-bold leading-[1.08] tracking-tight",
    solarpunk: "font-display font-semibold leading-[1.02] tracking-tight",
    "3d": "font-display font-extrabold leading-[1.03] tracking-tight",
  };
  return `${prefixes[style]} ${sizes[style][scale - 1]}`;
}

function heroPadding(scale: 1 | 2 | 3): string {
  if (scale === 3) return "pt-20 pb-28 sm:pt-28 sm:pb-36";
  if (scale === 2) return "pt-16 pb-24 sm:pt-24 sm:pb-32";
  return "pt-14 pb-20 sm:pt-20 sm:pb-28";
}

function radiusCss(radius: DesignSpec["radius"]): string {
  if (radius === "sharp") {
    return `.radius-sharp .rounded-full, .radius-sharp .rounded-3xl, .radius-sharp .rounded-2xl, .radius-sharp .rounded-xl, .radius-sharp .rounded-lg, .radius-sharp .rounded-md { border-radius: 0 !important; }`;
  }
  if (radius === "round") {
    return `.radius-round .rounded-none, .radius-round .rounded-sm, .radius-round .rounded-md, .radius-round .rounded-lg, .radius-round .rounded-xl { border-radius: 1.25rem !important; }
.radius-round .rounded-2xl, .radius-round .rounded-3xl { border-radius: 1.75rem !important; }
.radius-round .shadow-brutal, .radius-round .shadow-retro { border-radius: 1.5rem !important; }`;
  }
  return "";
}

export function buildTheme(spec: DesignSpec): Theme {
  const primary = spec.primary;
  const accent = spec.accent;
  const shades = buildShades(primary);
  const onBrand = bestTextOn(primary);
  const onAccent = bestTextOn(accent);
  const fonts = buildFonts(spec);
  const displayStack = FONTS[fonts.display].stack;
  const bodyStack = FONTS[fonts.body].stack;
  const glow = rgba(primary, 0.6);
  const glowSoft = rgba(primary, 0.35);
  const accentGlow = rgba(accent, 0.45);

  const rootVars = [
    `:root {`,
    ...Object.entries(shades).map(([k, v]) => `  --brand-${k}: ${v};`),
    `  --accent: ${accent};`,
    `}`,
  ].join("\n");

  const baseCss = `@import url('${fonts.url}');

${rootVars}

html { scroll-behavior: smooth; }
body { font-family: ${bodyStack}; }
.font-display { font-family: ${displayStack}; }
summary { list-style: none; }
summary::-webkit-details-marker { display: none; }
::selection { background: ${rgba(primary, 0.25)}; }
.bg-dots { background-image: radial-gradient(rgba(128, 128, 128, 0.28) 1px, transparent 1px); background-size: 22px 22px; }
.bg-stripes { background-image: repeating-linear-gradient(135deg, rgba(128, 128, 128, 0.14) 0, rgba(128, 128, 128, 0.14) 1px, transparent 1px, transparent 14px); }
.motif-fade { -webkit-mask-image: linear-gradient(to bottom, black, transparent 85%); mask-image: linear-gradient(to bottom, black, transparent 85%); }
@keyframes rise { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
.animate-rise { animation: rise 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both; }
@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12px); } }
.animate-float { animation: float 7s ease-in-out infinite; }
.animate-float-delay { animation: float 7s ease-in-out 1.6s infinite; }
@keyframes marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
.animate-marquee { animation: marquee 28s linear infinite; }
.marquee-wrap:hover .animate-marquee { animation-play-state: paused; }
@media (prefers-reduced-motion: reduce) { .animate-rise, .animate-float, .animate-float-delay, .animate-marquee { animation: none !important; } }`;

  const gridCss = `.bg-grid { background-image: linear-gradient(to right, rgba(128, 128, 128, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(128, 128, 128, 0.14) 1px, transparent 1px); background-size: 56px 56px; }`;
  const darkGridCss = `.bg-grid { background-image: linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px); background-size: 56px 56px; }`;

  const styleCss: Record<StyleId, string> = {
    minimalist: `${gridCss}
.rule { height: 1px; background: rgba(24, 24, 27, 0.12); }`,
    glassmorphism: `${darkGridCss}
.glass { background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.12); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px); }
.glass-strong { background: rgba(255, 255, 255, 0.1); border: 1px solid rgba(255, 255, 255, 0.18); backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px); }
.blob-a { background: radial-gradient(circle, ${rgba(primary, 0.55)} 0%, transparent 65%); }
.blob-b { background: radial-gradient(circle, ${accentGlow} 0%, transparent 65%); }
.blob-c { background: radial-gradient(circle, ${rgba(primary, 0.28)} 0%, transparent 65%); }
.text-gradient { background: linear-gradient(90deg, ${shades[300]}, ${accent}); -webkit-background-clip: text; background-clip: text; color: transparent; }`,
    brutalism: `.shadow-brutal { box-shadow: 6px 6px 0 0 #000; }
.shadow-brutal-sm { box-shadow: 3px 3px 0 0 #000; }
.shadow-brutal-lg { box-shadow: 10px 10px 0 0 #000; }
.grain { background-image: radial-gradient(rgba(0, 0, 0, 0.14) 1px, transparent 1px); background-size: 14px 14px; }`,
    corporate: `${gridCss}
.shadow-soft { box-shadow: 0 24px 60px -30px ${glowSoft}; }`,
    "modern-dark": `${darkGridCss}
.glow-brand { box-shadow: 0 0 46px -10px ${glow}; }
.text-gradient { background: linear-gradient(90deg, ${shades[300]}, ${accent}); -webkit-background-clip: text; background-clip: text; color: transparent; }
.beam { background: radial-gradient(ellipse 65% 42% at 50% -5%, ${rgba(primary, 0.18)} 0%, transparent 70%); }
.beam-accent { background: radial-gradient(circle, ${rgba(accent, 0.16)} 0%, transparent 65%); }
.glass { background: rgba(255, 255, 255, 0.04); border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }`,
    retro: `.shadow-retro { box-shadow: 6px 6px 0 0 #2b1b12; }
.shadow-retro-sm { box-shadow: 3px 3px 0 0 #2b1b12; }
.shadow-retro-lg { box-shadow: 10px 10px 0 0 #2b1b12; }
.retro-stripes { background-image: repeating-linear-gradient(45deg, ${rgba(primary, 0.12)} 0 12px, transparent 12px 24px); }
.retro-rays { background: repeating-conic-gradient(from 0deg, ${rgba(accent, 0.22)} 0deg 14deg, transparent 14deg 28deg); }
.retro-dots { background-image: radial-gradient(${rgba(primary, 0.22)} 1.5px, transparent 1.5px); background-size: 18px 18px; }`,
    aurora: `${gridCss}
.aurora-glass { background: rgba(255, 255, 255, 0.66); border: 1px solid rgba(255, 255, 255, 0.85); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); box-shadow: 0 18px 40px -24px rgba(76, 61, 180, 0.32); }
.aurora-a { background: radial-gradient(circle, ${rgba(primary, 0.42)} 0%, transparent 65%); }
.aurora-b { background: radial-gradient(circle, ${accentGlow} 0%, transparent 65%); }
.aurora-c { background: radial-gradient(circle, ${rgba(primary, 0.22)} 0%, transparent 65%); }
.text-gradient { background: linear-gradient(90deg, ${shades[600]}, ${accent}); -webkit-background-clip: text; background-clip: text; color: transparent; }`,
    editorial: `.rule { height: 1px; background: rgba(31, 27, 22, 0.18); }
.paper-grain { background-image: radial-gradient(rgba(31, 27, 22, 0.06) 1px, transparent 1px); background-size: 12px 12px; }
.paper-shadow { box-shadow: 0 24px 50px -38px rgba(31, 27, 22, 0.55); }`,
    synthwave: `${darkGridCss}
.neon-border { border: 1px solid rgba(255, 255, 255, 0.14); box-shadow: 0 0 0 1px ${rgba(primary, 0.25)}, 0 0 34px -12px ${rgba(primary, 0.75)}; }
.neon-text { text-shadow: 0 0 24px ${rgba(primary, 0.65)}; }
.glow-brand { box-shadow: 0 0 34px -8px ${glow}; }
.sunset { background: linear-gradient(180deg, ${rgba(accent, 0.42)} 0%, ${rgba(primary, 0.32)} 45%, transparent 100%); }
.scanlines { background-image: repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.035) 0 1px, transparent 1px 4px); }
.synth-grid { background-image: linear-gradient(to right, ${rgba(accent, 0.16)} 1px, transparent 1px), linear-gradient(to bottom, ${rgba(primary, 0.18)} 1px, transparent 1px); background-size: 44px 44px; }
.beam-accent { background: radial-gradient(circle, ${rgba(accent, 0.16)} 0%, transparent 65%); }
.text-gradient { background: linear-gradient(90deg, ${shades[300]}, ${accent}); -webkit-background-clip: text; background-clip: text; color: transparent; }`,
    clay: `.clay { background: #ffffff; box-shadow: 10px 10px 24px rgba(112, 104, 190, 0.22), -6px -6px 18px rgba(255, 255, 255, 0.9), inset -2px -2px 6px rgba(112, 104, 190, 0.08), inset 2px 2px 6px rgba(255, 255, 255, 0.95); }
.clay-soft { background: #fbfbff; box-shadow: 6px 6px 16px rgba(112, 104, 190, 0.16), -4px -4px 12px rgba(255, 255, 255, 0.85), inset -1px -1px 4px rgba(112, 104, 190, 0.06); }
.clay-inset { background: #eef0fb; box-shadow: inset 4px 4px 10px rgba(112, 104, 190, 0.18), inset -4px -4px 10px rgba(255, 255, 255, 0.9); }
.clay-blob-a { background: ${rgba(primary, 0.32)}; }
.clay-blob-b { background: ${rgba(accent, 0.3)}; }`,
    terminal: `${darkGridCss}
.crt-scan { background-image: repeating-linear-gradient(0deg, rgba(0, 0, 0, 0.3) 0 1px, transparent 1px 3px); }
.crt-vignette { background: radial-gradient(ellipse at center, transparent 52%, rgba(0, 0, 0, 0.6) 100%); }
.crt-glow { text-shadow: 0 0 14px ${rgba(primary, 0.7)}; }
.term-border { border: 1px solid ${rgba(primary, 0.45)}; box-shadow: inset 0 0 24px ${rgba(primary, 0.06)}, 0 0 30px -14px ${glow}; }
.blink { animation: blink 1.2s steps(2, start) infinite; }
@keyframes blink { to { visibility: hidden; } }
@media (prefers-reduced-motion: reduce) { .blink { animation: none !important; } }`,
    riso: `${gridCss}
.riso-shadow { box-shadow: 5px 5px 0 ${rgba(primary, 0.88)}; }
.riso-shadow-accent { box-shadow: 5px 5px 0 ${rgba(accent, 0.92)}; }
.riso-shadow-sm { box-shadow: 3px 3px 0 ${rgba(primary, 0.88)}; }
.riso-ink { text-shadow: 3px 3px 0 ${rgba(primary, 0.32)}; }
.riso-halftone { background-image: radial-gradient(${rgba(primary, 0.32)} 1.2px, transparent 1.3px); background-size: 8px 8px; }
.riso-halftone-accent { background-image: radial-gradient(${rgba(accent, 0.36)} 1.2px, transparent 1.3px); background-size: 10px 10px; }`,
    memphis: `.memphis-shadow { box-shadow: 6px 6px 0 #111; }
.memphis-shadow-sm { box-shadow: 3px 3px 0 #111; }
.memphis-dots { background-image: radial-gradient(#111 1.4px, transparent 1.5px); background-size: 16px 16px; }
.memphis-confetti { background-image: linear-gradient(45deg, transparent 46%, ${rgba(primary, 0.5)} 46% 54%, transparent 54%), linear-gradient(-45deg, transparent 46%, ${rgba(accent, 0.55)} 46% 54%, transparent 54%); background-size: 30px 30px; }
.memphis-ring { border-radius: 999px; }`,
    blueprint: `.bp-grid { background-image: linear-gradient(to right, rgba(255, 255, 255, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.08) 1px, transparent 1px); background-size: 24px 24px; }
.bp-grid-major { background-image: linear-gradient(to right, rgba(255, 255, 255, 0.14) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.14) 1px, transparent 1px); background-size: 120px 120px; }
.bp-frame { border: 1px dashed rgba(186, 224, 255, 0.45); box-shadow: inset 0 0 0 4px rgba(255, 255, 255, 0.03); }`,
    solarpunk: `.sol-mark { border-radius: 60% 40% 55% 45% / 55% 50% 50% 45%; }
.sol-card { border-radius: 1.75rem 3.5rem 1.75rem 3.5rem; }
.sol-panel { border-radius: 1.25rem 2.25rem 1.25rem 2.25rem; }
.sol-shadow { box-shadow: 0 24px 50px -30px rgba(46, 88, 44, 0.45); }
.sol-leaf { background: radial-gradient(circle, ${rgba(primary, 0.38)} 0%, transparent 68%); }
.sol-sun { background: radial-gradient(circle, ${rgba(accent, 0.45)} 0%, transparent 68%); }`,
    "3d": `.d3-space { background: radial-gradient(circle at 16% 10%, ${rgba(primary, 0.3)} 0%, transparent 34%), radial-gradient(circle at 84% 16%, ${rgba(accent, 0.2)} 0%, transparent 32%), radial-gradient(circle at 50% 100%, ${rgba(primary, 0.2)} 0%, transparent 48%), #070a1c; }
.d3-floor { position: absolute; left: -25%; right: -25%; bottom: -18%; height: 56vh; transform: perspective(760px) rotateX(64deg); transform-origin: center bottom; background-image: linear-gradient(to right, ${rgba(primary, 0.32)} 1px, transparent 1px), linear-gradient(to bottom, ${rgba(primary, 0.32)} 1px, transparent 1px); background-size: 64px 64px; -webkit-mask-image: linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.35) 42%, transparent 94%); mask-image: linear-gradient(to top, rgba(0, 0, 0, 0.8) 0%, rgba(0, 0, 0, 0.35) 42%, transparent 94%); opacity: 0.6; }
.d3-parallax { position: absolute; inset: 0; transform: translate3d(var(--px, 0px), var(--py, 0px), 0px); transition: transform 0.45s cubic-bezier(0.2, 0.8, 0.2, 1); }
.d3-orb { border-radius: 999px; background: radial-gradient(circle at 30% 26%, rgba(255, 255, 255, 0.96) 0%, ${shades[300]} 13%, ${primary} 48%, #0a0f25 100%); box-shadow: inset -26px -30px 54px rgba(2, 6, 23, 0.55), inset 12px 14px 28px rgba(255, 255, 255, 0.18), 0 42px 70px -24px ${glow}; }
.d3-orb-accent { background: radial-gradient(circle at 30% 26%, rgba(255, 255, 255, 0.96) 0%, ${accent} 24%, ${rgba(primary, 0.55)} 62%, #0b1026 100%); box-shadow: inset -26px -30px 54px rgba(2, 6, 23, 0.5), inset 12px 14px 28px rgba(255, 255, 255, 0.22), 0 42px 70px -24px ${accentGlow}; }
.d3-ring { border-radius: 999px; border: 10px solid ${rgba(primary, 0.75)}; border-top-color: rgba(255, 255, 255, 0.85); border-right-color: ${accent}; box-shadow: 0 0 36px ${glow}, inset 0 0 24px rgba(0, 0, 0, 0.35); }
.d3-cube { border-radius: 18px; rotate: 16deg; background: linear-gradient(135deg, rgba(255, 255, 255, 0.32), rgba(255, 255, 255, 0.05)); border: 1px solid rgba(255, 255, 255, 0.3); box-shadow: 16px 18px 0 -4px ${rgba(primary, 0.25)}, 28px 34px 52px -18px ${glow}, inset 0 1px 0 rgba(255, 255, 255, 0.45); }
.d3-surface { background: linear-gradient(145deg, rgba(255, 255, 255, 0.13), rgba(255, 255, 255, 0.045)); border: 1px solid rgba(255, 255, 255, 0.16); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.3), inset 0 -24px 48px rgba(255, 255, 255, 0.025), 0 32px 64px -34px rgba(2, 6, 23, 0.9); backdrop-filter: blur(18px); -webkit-backdrop-filter: blur(18px); }
.d3-tilt { position: relative; transform-style: preserve-3d; transition: transform 0.35s cubic-bezier(0.2, 0.8, 0.2, 1), border-color 0.3s ease, box-shadow 0.3s ease; will-change: transform; }
.d3-tilt::after { content: ""; position: absolute; inset: 0; border-radius: inherit; pointer-events: none; background: radial-gradient(460px circle at var(--mx, 50%) var(--my, 0%), rgba(255, 255, 255, 0.14), transparent 42%); opacity: 0; transition: opacity 0.3s ease; }
.d3-tilt:hover::after { opacity: 1; }
.d3-tilt:hover { border-color: rgba(255, 255, 255, 0.32); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.38), inset 0 -24px 48px rgba(255, 255, 255, 0.03), 0 46px 84px -36px rgba(2, 6, 23, 0.95), 0 0 48px -22px ${glow}; }
.d3-btn { background: linear-gradient(180deg, rgba(255, 255, 255, 0.26), rgba(255, 255, 255, 0) 46%), ${primary}; box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.42), 0 6px 0 ${shades[700]}, 0 20px 34px -14px ${glow}; transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease; }
.d3-btn:hover { transform: translateY(-2px); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45), 0 8px 0 ${shades[700]}, 0 26px 40px -14px ${glow}; filter: brightness(1.05); }
.d3-btn:active { transform: translateY(4px); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35), 0 2px 0 ${shades[700]}, 0 10px 22px -12px ${glow}; }
.d3-icon { background: linear-gradient(140deg, ${shades[400]}, ${shades[800]}); box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.4), 0 10px 22px -10px ${glow}; }
.text-gradient3d { background: linear-gradient(100deg, ${shades[200]} 0%, #ffffff 45%, ${accent} 100%); -webkit-background-clip: text; background-clip: text; color: transparent; }
@media (hover: hover) and (prefers-reduced-motion: no-preference) { .d3-tilt:hover { transform: perspective(900px) rotateX(2.5deg) rotateY(-3.5deg) translateY(-4px); } }
@keyframes d3-float { 0%, 100% { translate: 0 0; } 50% { translate: 0 -18px; } }
@keyframes d3-tumble { from { transform: rotateX(58deg) rotateZ(0deg); } to { transform: rotateX(58deg) rotateZ(360deg); } }
.d3-float-a { animation: d3-float 9s ease-in-out infinite; }
.d3-float-b { animation: d3-float 12s ease-in-out infinite; animation-delay: -4s; }
.d3-tumble-a { animation: d3-tumble 22s linear infinite; }
.d3-tumble-b { animation: d3-tumble 16s linear infinite reverse; }
@media (prefers-reduced-motion: reduce) { .d3-float-a, .d3-float-b, .d3-tumble-a, .d3-tumble-b { animation: none !important; } .d3-tilt, .d3-parallax { transition: none !important; } }`,
  };

  const radius = radiusCss(spec.radius);
  const css = [baseCss, styleCss[spec.style], radius].filter(Boolean).join("\n\n");

  const sharedTop = {
    h1: heroHeading(spec.style, spec.heroScale),
    heroPadding: heroPadding(spec.heroScale),
  };

  type StyleTokens =
    | "page"
    | "section"
    | "sectionLayer"
    | "nav"
    | "navInner"
    | "navLink"
    | "logoMark"
    | "logoText"
    | "tile"
    | "panel"
    | "eyebrow"
    | "h2"
    | "h3"
    | "lead"
    | "sub"
    | "muted"
    | "card"
    | "cardHover"
    | "btnPrimary"
    | "btnSecondary"
    | "chip"
    | "iconWrap"
    | "sectionAlt"
    | "softBorder"
    | "hoverBg"
    | "highlight"
    | "badge"
    | "statValue"
    | "faqItem"
    | "footer"
    | "footerLink"
    | "input"
    | "avatar"
    | "tag"
    | "bgSoft"
    | "star"
    | "check"
    | "rule"
    | "label"
    | "num"
    | "backdrop";

  const base: Omit<Theme, StyleTokens> = {
    style: spec.style,
    dark: ["glassmorphism", "modern-dark", "synthwave", "terminal", "blueprint", "3d"].includes(spec.style),
    primary,
    accent,
    shades,
    onBrand,
    onAccent,
    displayKey: fonts.display,
    bodyKey: fonts.body,
    googleFontsUrl: fonts.url,
    css,
    navCta: "",
    h1: sharedTop.h1,
    heroPadding: sharedTop.heroPadding,
    radiusClass: spec.radius === "sharp" ? "radius-sharp" : spec.radius === "round" ? "radius-round" : "",
  };

  let partial: Pick<
    Theme,
    | "page"
    | "section"
    | "sectionLayer"
    | "nav"
    | "navInner"
    | "navLink"
    | "logoMark"
    | "logoText"
    | "tile"
    | "panel"
    | "eyebrow"
    | "h2"
    | "h3"
    | "lead"
    | "sub"
    | "muted"
    | "card"
    | "cardHover"
    | "btnPrimary"
    | "btnSecondary"
    | "chip"
    | "iconWrap"
    | "sectionAlt"
    | "softBorder"
    | "hoverBg"
    | "highlight"
    | "badge"
    | "statValue"
    | "faqItem"
    | "footer"
    | "footerLink"
    | "input"
    | "avatar"
    | "tag"
    | "bgSoft"
    | "star"
    | "check"
    | "rule"
    | "label"
    | "num"
    | "backdrop"
  >;

  switch (spec.style) {
    case "minimalist":
      partial = {
        page: "bg-[#faf9f6] text-zinc-900 antialiased font-body overflow-x-hidden",
        section: "py-20 sm:py-28",
        sectionLayer: "",
        nav: "sticky top-0 z-50 border-b border-zinc-900/10 bg-[#faf9f6]/85 backdrop-blur-md",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "text-sm font-medium text-zinc-600 transition hover:text-zinc-900",
        logoMark: "flex h-8 w-8 items-center justify-center rounded-full bg-zinc-900 text-xs font-semibold text-white",
        logoText: "font-display text-xl tracking-tight text-zinc-900",
        eyebrow: "inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-zinc-500",
        h2: "font-display text-4xl leading-[1.05] tracking-tight text-zinc-900 sm:text-5xl",
        h3: "font-display text-2xl leading-tight tracking-tight text-zinc-900",
        lead: "text-base leading-relaxed text-zinc-600 sm:text-lg",
        sub: "text-base leading-relaxed text-zinc-500",
        muted: "text-zinc-500",
        card: "rounded-2xl border border-zinc-900/10 bg-white p-7",
        cardHover: "transition duration-300 hover:-translate-y-1 hover:border-zinc-900/25 hover:shadow-[0_18px_40px_-24px_rgba(24,24,27,0.35)]",
        tile: "rounded-2xl border border-zinc-900/10 bg-white",
        panel: "rounded-2xl border border-zinc-900/10 bg-white p-4 shadow-[0_18px_40px_-20px_rgba(24,24,27,0.35)]",
        btnPrimary:
          "inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700",
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-full border border-zinc-900/15 bg-transparent px-6 py-3 text-sm font-semibold text-zinc-900 transition hover:border-zinc-900/40 hover:bg-white",
        chip: "inline-flex items-center gap-2 rounded-full border border-zinc-900/10 bg-white px-4 py-2 text-sm text-zinc-700",
        iconWrap: "flex h-11 w-11 items-center justify-center rounded-full border border-zinc-900/10 bg-[#faf9f6] text-brand-600",
        sectionAlt: "border-y border-zinc-900/10 bg-white",
        softBorder: "border-zinc-900/10",
        hoverBg: "hover:bg-zinc-50",
        highlight: "italic text-brand-600",
        badge: "inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white",
        statValue: "font-display text-4xl tracking-tight text-zinc-900 sm:text-5xl",
        faqItem: "border-b border-zinc-900/10",
        footer: "border-t border-zinc-900/10 bg-white",
        footerLink: "text-sm text-zinc-500 transition hover:text-zinc-900",
        input:
          "w-full rounded-full border border-zinc-900/15 bg-white px-5 py-3 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200",
        avatar: "flex h-11 w-11 items-center justify-center rounded-full bg-zinc-100 text-sm font-semibold text-zinc-700",
        tag: "inline-flex items-center rounded-full border border-zinc-900/10 bg-[#faf9f6] px-3 py-1 text-xs font-medium text-zinc-600",
        bgSoft: "bg-zinc-100",
        star: "text-amber-500",
        check: "text-brand-600",
        rule: "bg-zinc-900/10",
        label: "text-[11px] font-medium uppercase tracking-[0.2em] text-zinc-500",
        num: "font-display text-3xl leading-none tracking-tight text-zinc-300",
        backdrop: [],
      };
      break;

    case "glassmorphism":
      partial = {
        page: "relative overflow-x-hidden bg-[#070b1a] text-white antialiased font-body",
        section: "py-20 sm:py-28",
        sectionLayer: "relative z-10",
        nav: "sticky top-0 z-50 px-4 pt-4 sm:px-6",
        navInner: "glass mx-auto flex h-16 max-w-6xl items-center justify-between rounded-2xl px-4 sm:px-6",
        navLink: "text-sm font-medium text-white/70 transition hover:text-white",
        logoMark:
          "flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-brand-400 to-accent text-xs font-bold text-white",
        logoText: "font-display text-lg font-bold tracking-tight text-white",
        eyebrow: "inline-flex items-center gap-2 rounded-full glass px-4 py-1.5 text-xs font-medium tracking-wide text-white/80",
        h2: "font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl",
        h3: "font-display text-xl font-semibold leading-snug text-white",
        lead: "text-base leading-relaxed text-white/70 sm:text-lg",
        sub: "text-base leading-relaxed text-white/60",
        muted: "text-white/60",
        card: "glass rounded-3xl p-7",
        cardHover: "transition duration-300 hover:-translate-y-1 hover:bg-white/[0.09]",
        tile: "glass rounded-3xl overflow-hidden",
        panel: "glass-strong rounded-2xl p-4",
        btnPrimary:
          "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-500 to-brand-400 px-6 py-3 text-sm font-semibold text-white transition hover:brightness-110",
        btnSecondary: "glass inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10",
        chip: "glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white/80",
        iconWrap: "flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.06] text-brand-300",
        sectionAlt: "bg-white/[0.015]",
        softBorder: "border-white/10",
        hoverBg: "hover:bg-white/5",
        highlight: "bg-gradient-to-r from-brand-300 via-white to-accent bg-clip-text text-transparent",
        badge: "inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white",
        statValue: "font-display text-4xl font-bold tracking-tight sm:text-5xl",
        faqItem: "border-b border-white/10",
        footer: "border-t border-white/10",
        footerLink: "text-sm text-white/55 transition hover:text-white",
        input:
          "w-full rounded-2xl border border-white/15 bg-white/[0.06] px-5 py-3 text-sm text-white placeholder-white/40 outline-none transition focus:border-brand-400 focus:bg-white/[0.09]",
        avatar: "flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-sm font-semibold text-white",
        tag: "inline-flex items-center rounded-full glass px-3 py-1 text-xs font-medium text-white/80",
        bgSoft: "bg-white/[0.08]",
        star: "text-amber-400",
        check: "text-brand-300",
        rule: "bg-white/10",
        label: "font-mono text-[11px] uppercase tracking-[0.2em] text-white/50",
        num: "font-display text-4xl font-bold leading-none text-white/10",
        backdrop: [
          h(
            "div",
            { class: "pointer-events-none fixed inset-0 z-0 overflow-hidden" },
            h("div", { class: "blob-a absolute -left-40 -top-48 h-[40rem] w-[40rem] rounded-full blur-[110px]" }),
            h("div", { class: "blob-b absolute -right-40 top-1/4 h-[34rem] w-[34rem] rounded-full blur-[120px]" }),
            h("div", { class: "blob-c absolute bottom-0 left-1/3 h-[28rem] w-[28rem] rounded-full blur-[120px]" }),
            h("div", { class: "bg-grid absolute inset-0 opacity-50" }),
          ),
        ],
      };
      break;

    case "brutalism":
      partial = {
        page: "bg-brand-50 text-black antialiased font-body overflow-x-hidden",
        section: "py-20 sm:py-24",
        sectionLayer: "",
        nav: "sticky top-0 z-50 border-b-[3px] border-black bg-brand-50",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "text-sm font-bold uppercase tracking-wide text-black transition hover:text-brand-700",
        logoMark: `flex h-9 w-9 items-center justify-center border-[3px] border-black bg-accent font-display text-sm shadow-brutal-sm ${onAccent}`,
        logoText: "font-display text-lg uppercase tracking-wide text-black",
        eyebrow: "inline-flex items-center gap-2 border-2 border-black bg-white px-3 py-1 text-xs font-bold uppercase tracking-wider text-black shadow-brutal-sm",
        h2: "font-display text-3xl uppercase leading-[0.95] text-black sm:text-4xl lg:text-5xl",
        h3: "font-display text-xl uppercase leading-tight text-black",
        lead: "text-base leading-relaxed text-black/75 sm:text-lg",
        sub: "text-base leading-relaxed text-black/70",
        muted: "text-black/65",
        card: "border-[3px] border-black bg-white p-7 shadow-brutal",
        cardHover: "transition-transform duration-200 hover:-translate-x-1 hover:-translate-y-1",
        tile: "border-[3px] border-black bg-white shadow-brutal overflow-hidden",
        panel: "border-[3px] border-black bg-white p-4 shadow-brutal",
        btnPrimary: `inline-flex items-center justify-center gap-2 border-[3px] border-black bg-brand-500 px-6 py-3 text-sm font-bold uppercase tracking-wide shadow-brutal transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 ${onBrand}`,
        btnSecondary:
          "inline-flex items-center justify-center gap-2 border-[3px] border-black bg-white px-6 py-3 text-sm font-bold uppercase tracking-wide text-black shadow-brutal transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5",
        chip: "inline-flex items-center gap-2 border-2 border-black bg-white px-4 py-2 text-sm font-bold text-black",
        iconWrap: `flex h-11 w-11 items-center justify-center border-[3px] border-black bg-accent shadow-brutal-sm ${onAccent}`,
        sectionAlt: "border-y-[3px] border-black bg-white",
        softBorder: "border-black",
        hoverBg: "hover:bg-brand-50",
        highlight: `bg-accent px-2 box-decoration-clone ${onAccent}`,
        badge: "inline-flex items-center gap-1 border-2 border-black bg-black px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white",
        statValue: "font-display text-5xl leading-none text-black sm:text-6xl",
        faqItem: "border-b-[3px] border-black",
        footer: "border-t-[3px] border-black bg-white",
        footerLink: "text-sm font-medium text-black/70 transition hover:text-black hover:underline",
        input:
          "w-full border-[3px] border-black bg-white px-5 py-3 text-sm font-medium text-black placeholder-black/40 shadow-brutal-sm outline-none focus:bg-brand-50",
        avatar: `flex h-11 w-11 items-center justify-center border-2 border-black bg-accent text-sm font-bold ${onAccent}`,
        tag: "inline-flex items-center border-2 border-black bg-brand-50 px-3 py-1 text-xs font-bold text-black",
        bgSoft: "bg-brand-50",
        star: "text-black",
        check: "text-black",
        rule: "bg-black",
        label: "font-display text-[11px] font-bold uppercase tracking-[0.18em] text-black",
        num: "font-display text-4xl leading-none text-black/15",
        backdrop: [],
      };
      break;

    case "corporate":
      partial = {
        page: "bg-white text-slate-900 antialiased font-body overflow-x-hidden",
        section: "py-20 sm:py-24",
        sectionLayer: "",
        nav: "sticky top-0 z-50 border-b border-slate-200 bg-white/90 backdrop-blur-md",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "text-sm font-medium text-slate-600 transition hover:text-brand-700",
        logoMark: "flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold text-white",
        logoText: "font-display text-lg font-extrabold tracking-tight text-slate-900",
        eyebrow: "inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-brand-700",
        h2: "font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl",
        h3: "font-display text-lg font-bold leading-snug text-slate-900",
        lead: "text-base leading-relaxed text-slate-600 sm:text-lg",
        sub: "text-base leading-relaxed text-slate-500",
        muted: "text-slate-500",
        card: "rounded-2xl border border-slate-200 bg-white p-7 shadow-sm",
        cardHover: "transition duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lg hover:shadow-slate-200/70",
        tile: "rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden",
        panel: "rounded-xl border border-slate-200 bg-white p-4 shadow-lg shadow-slate-200/60",
        btnPrimary:
          "inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700",
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50",
        chip: "inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-sm text-slate-700",
        iconWrap: "flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600",
        sectionAlt: "border-y border-slate-200 bg-slate-50",
        softBorder: "border-slate-200",
        hoverBg: "hover:bg-slate-50",
        highlight: "text-brand-600",
        badge: "inline-flex items-center gap-1 rounded-full bg-brand-600 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white",
        statValue: "font-display text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl",
        faqItem: "border-b border-slate-200",
        footer: "border-t border-slate-200 bg-slate-50",
        footerLink: "text-sm text-slate-500 transition hover:text-brand-700",
        input:
          "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 placeholder-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100",
        avatar: "flex h-11 w-11 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700",
        tag: "inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600",
        bgSoft: "bg-slate-100",
        star: "text-amber-500",
        check: "text-brand-600",
        rule: "bg-slate-200",
        label: "text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500",
        num: "font-display text-4xl font-extrabold leading-none text-slate-200",
        backdrop: [],
      };
      break;

    case "modern-dark":
      partial = {
        page: "relative overflow-x-hidden bg-[#08080c] text-white antialiased font-body",
        section: "py-20 sm:py-28",
        sectionLayer: "relative z-10",
        nav: "sticky top-0 z-50 border-b border-white/10 bg-[#08080c]/80 backdrop-blur-xl",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "text-sm font-medium text-white/65 transition hover:text-white",
        logoMark: `flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-xs font-bold ${onBrand}`,
        logoText: "font-display text-lg font-bold tracking-tight text-white",
        eyebrow: "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-brand-300",
        h2: "font-display text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl",
        h3: "font-display text-xl font-semibold leading-snug text-white",
        lead: "text-base leading-relaxed text-white/65 sm:text-lg",
        sub: "text-base leading-relaxed text-white/55",
        muted: "text-white/55",
        card: "rounded-2xl border border-white/10 bg-white/[0.03] p-7",
        cardHover: "transition duration-300 hover:-translate-y-1 hover:border-brand-400 hover:bg-white/[0.05]",
        tile: "rounded-2xl border border-white/10 bg-white/[0.03] overflow-hidden",
        panel: "rounded-2xl border border-white/10 bg-[#101018] p-4 shadow-2xl shadow-black/50",
        btnPrimary: `inline-flex items-center justify-center gap-2 rounded-full bg-brand-500 px-6 py-3 text-sm font-semibold transition hover:bg-brand-400 ${onBrand}`,
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10",
        chip: "inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/75",
        iconWrap: "flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-brand-300",
        sectionAlt: "border-y border-white/5 bg-white/[0.02]",
        softBorder: "border-white/10",
        hoverBg: "hover:bg-white/5",
        highlight: "text-accent",
        badge: `inline-flex items-center gap-1 rounded-full bg-brand-500 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider ${onBrand}`,
        statValue: "font-display text-4xl font-bold tracking-tight sm:text-5xl",
        faqItem: "border-b border-white/10",
        footer: "border-t border-white/10 bg-white/[0.02]",
        footerLink: "text-sm text-white/50 transition hover:text-white",
        input:
          "w-full rounded-full border border-white/15 bg-white/5 px-5 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-brand-400 focus:bg-white/10",
        avatar: `flex h-11 w-11 items-center justify-center rounded-full bg-brand-500 text-sm font-semibold ${onBrand}`,
        tag: "inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs font-medium text-white/70",
        bgSoft: "bg-white/5",
        star: "text-amber-400",
        check: "text-brand-300",
        rule: "bg-white/10",
        label: "font-mono text-[11px] uppercase tracking-[0.2em] text-white/45",
        num: "font-display text-4xl font-bold leading-none text-white/10",
        backdrop: [
          h(
            "div",
            { class: "pointer-events-none fixed inset-0 z-0 overflow-hidden" },
            h("div", { class: "beam absolute inset-0" }),
            h("div", { class: "bg-grid absolute inset-0" }),
          ),
        ],
      };
      break;

    case "aurora":
      partial = {
        page: "relative overflow-x-hidden bg-[#f6f4ff] text-[#241f45] antialiased font-body",
        section: "py-20 sm:py-28",
        sectionLayer: "relative z-10",
        nav: "sticky top-0 z-50 px-4 pt-4 sm:px-6",
        navInner: "aurora-glass mx-auto flex h-16 max-w-6xl items-center justify-between rounded-full px-4 sm:px-6",
        navLink: "text-sm font-medium text-[#4b4470] transition hover:text-[#1d1738]",
        logoMark: "flex h-8 w-8 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-accent text-xs font-bold text-white shadow-lg",
        logoText: "font-display text-xl font-bold tracking-tight text-[#1d1738]",
        eyebrow: "inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-700 shadow-sm backdrop-blur",
        h2: "font-display text-3xl font-bold leading-tight tracking-tight text-[#1d1738] sm:text-4xl lg:text-5xl",
        h3: "font-display text-xl font-semibold leading-snug text-[#1d1738]",
        lead: "text-base leading-relaxed text-[#4b4470] sm:text-lg",
        sub: "text-base leading-relaxed text-[#5a547e]",
        muted: "text-[#625c86]",
        card: "rounded-[1.75rem] border border-white/80 bg-white/75 p-7 shadow-[0_24px_60px_-32px_rgba(79,70,229,0.45)] backdrop-blur",
        cardHover: "transition duration-300 hover:-translate-y-1 hover:bg-white/90 hover:shadow-[0_30px_70px_-30px_rgba(79,70,229,0.55)]",
        tile: "rounded-[1.75rem] border border-white/80 bg-white/75 shadow-[0_24px_60px_-32px_rgba(79,70,229,0.45)] backdrop-blur overflow-hidden",
        panel: "rounded-3xl border border-white/80 bg-white/85 p-4 shadow-[0_24px_60px_-24px_rgba(79,70,229,0.45)] backdrop-blur",
        btnPrimary:
          "inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-brand-500 via-brand-400 to-accent px-6 py-3 text-sm font-semibold text-white shadow-[0_16px_34px_-16px_rgba(99,102,241,0.85)] transition hover:brightness-105",
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-full border border-[#d9d4f5] bg-white/70 px-6 py-3 text-sm font-semibold text-[#2f2960] backdrop-blur transition hover:bg-white",
        chip: "inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-2 text-sm text-[#4b4470] backdrop-blur",
        iconWrap: "flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-100 to-white text-brand-600 ring-1 ring-white",
        sectionAlt: "border-y border-white/70 bg-white/40",
        softBorder: "border-[#e4e0f7]",
        hoverBg: "hover:bg-white/60",
        highlight: "bg-gradient-to-r from-brand-600 to-accent bg-clip-text text-transparent",
        badge: "inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-brand-500 to-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white",
        statValue: "font-display text-4xl font-bold tracking-tight text-[#1d1738] sm:text-5xl",
        faqItem: "border-b border-[#e4e0f7]",
        footer: "border-t border-white/70 bg-white/55 backdrop-blur",
        footerLink: "text-sm text-[#625c86] transition hover:text-brand-700",
        input:
          "w-full rounded-full border border-[#dcd7f5] bg-white/85 px-5 py-3 text-sm text-[#1d1738] placeholder-[#8a85aa] outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-200",
        avatar: "flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-100 to-brand-50 text-sm font-semibold text-brand-700",
        tag: "inline-flex items-center rounded-full border border-white/80 bg-white/75 px-3 py-1 text-xs font-medium text-[#4b4470]",
        bgSoft: "bg-brand-50/80",
        star: "text-amber-400",
        check: "text-brand-600",
        rule: "bg-[#e4e0f7]",
        label: "text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6d6791]",
        num: "font-display text-4xl font-bold leading-none text-brand-200",
        backdrop: [
          h(
            "div",
            { class: "pointer-events-none fixed inset-0 z-0 overflow-hidden" },
            h("div", { class: "aurora-a absolute -left-40 -top-48 h-[42rem] w-[42rem] rounded-full opacity-70 blur-[120px]" }),
            h("div", { class: "aurora-b absolute -right-40 top-1/4 h-[36rem] w-[36rem] rounded-full opacity-60 blur-[130px]" }),
            h("div", { class: "aurora-c absolute bottom-0 left-1/3 h-[30rem] w-[30rem] rounded-full opacity-70 blur-[120px]" }),
            h("div", { class: "bg-dots absolute inset-0 opacity-40" }),
          ),
        ],
      };
      break;

    case "editorial":
      partial = {
        page: "bg-[#f4efe5] text-[#1f1b16] antialiased font-body overflow-x-hidden",
        section: "py-20 sm:py-28",
        sectionLayer: "",
        nav: "sticky top-0 z-50 border-b border-[#1f1b16]/20 bg-[#f4efe5]/95 backdrop-blur-sm",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "text-sm font-medium text-[#1f1b16]/70 transition hover:text-[#1f1b16] hover:underline hover:underline-offset-4",
        logoMark: "flex h-8 w-8 items-center justify-center rounded-none border border-[#1f1b16] bg-[#1f1b16] font-display text-sm italic text-[#f4efe5]",
        logoText: "font-display text-xl font-bold tracking-tight text-[#1f1b16]",
        eyebrow: "inline-flex items-center gap-2 border-b border-[#1f1b16]/30 pb-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#6b5f52]",
        h2: "font-display text-4xl font-semibold leading-[1.05] tracking-tight text-[#1f1b16] sm:text-5xl",
        h3: "font-display text-2xl font-semibold leading-tight text-[#1f1b16]",
        lead: "text-base leading-relaxed text-[#4a4036] sm:text-lg",
        sub: "text-base leading-relaxed text-[#5d5246]",
        muted: "text-[#6b5f52]",
        card: "rounded-none border border-[#1f1b16]/15 bg-[#faf6ee] p-7",
        cardHover: "transition duration-300 hover:-translate-y-0.5 hover:border-[#1f1b16]/40 hover:shadow-[0_20px_40px_-32px_rgba(31,27,22,0.5)]",
        tile: "rounded-none border border-[#1f1b16]/15 bg-[#faf6ee] overflow-hidden",
        panel: "rounded-none border border-[#1f1b16]/20 bg-[#faf6ee] p-4 paper-shadow",
        btnPrimary:
          "inline-flex items-center justify-center gap-2 rounded-none bg-[#1f1b16] px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#f4efe5] transition hover:bg-brand-700",
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-none border border-[#1f1b16] bg-transparent px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-[#1f1b16] transition hover:bg-[#1f1b16] hover:text-[#f4efe5]",
        chip: "inline-flex items-center gap-2 rounded-none border border-[#1f1b16]/20 bg-transparent px-4 py-2 text-sm text-[#3d342b]",
        iconWrap: "flex h-11 w-11 items-center justify-center rounded-full border border-[#1f1b16]/25 bg-[#faf6ee] text-brand-700",
        sectionAlt: "border-y border-[#1f1b16]/20 bg-[#efe8da]",
        softBorder: "border-[#1f1b16]/20",
        hoverBg: "hover:bg-[#efe8da]",
        highlight: "font-normal italic text-brand-700",
        badge: "inline-flex items-center gap-1 rounded-none bg-brand-700 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white",
        statValue: "font-display text-5xl font-semibold leading-none tracking-tight text-[#1f1b16]",
        faqItem: "border-b border-[#1f1b16]/20",
        footer: "border-t border-[#1f1b16]/25 bg-[#efe8da]",
        footerLink: "text-sm text-[#5d5246] transition hover:text-[#1f1b16] hover:underline",
        input:
          "w-full rounded-none border border-[#1f1b16]/30 bg-[#faf6ee] px-4 py-3 text-sm text-[#1f1b16] placeholder-[#8a7d6f] outline-none transition focus:border-brand-600 focus:ring-1 focus:ring-brand-300",
        avatar: "flex h-11 w-11 items-center justify-center rounded-full border border-[#1f1b16]/25 bg-[#efe8da] font-display text-sm italic text-[#1f1b16]",
        tag: "inline-flex items-center rounded-none border border-[#1f1b16]/20 bg-transparent px-3 py-1 text-xs font-medium uppercase tracking-wider text-[#5d5246]",
        bgSoft: "bg-[#efe8da]",
        star: "text-brand-700",
        check: "text-brand-700",
        rule: "bg-[#1f1b16]/20",
        label: "text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6b5f52]",
        num: "font-display text-4xl italic leading-none text-brand-400",
        backdrop: [h("div", { class: "paper-grain pointer-events-none fixed inset-0 z-0 opacity-60" })],
      };
      break;

    case "synthwave":
      partial = {
        page: "relative overflow-x-hidden bg-[#0b0620] text-white antialiased font-body",
        section: "py-20 sm:py-28",
        sectionLayer: "relative z-10",
        nav: "sticky top-0 z-50 border-b border-white/10 bg-[#0b0620]/85 backdrop-blur-xl",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "text-sm font-medium text-white/65 transition hover:text-brand-200",
        logoMark: "glow-brand flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-brand-500 to-brand-400 text-xs font-black text-white",
        logoText: "font-display text-lg font-bold uppercase tracking-wider text-white neon-text",
        eyebrow: "inline-flex items-center gap-2 rounded-full border border-brand-400/40 bg-brand-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-brand-200",
        h2: "font-display text-3xl font-extrabold uppercase leading-tight tracking-tight text-white neon-text sm:text-4xl lg:text-5xl",
        h3: "font-display text-lg font-bold uppercase leading-snug tracking-wide text-white",
        lead: "text-base leading-relaxed text-white/70 sm:text-lg",
        sub: "text-base leading-relaxed text-white/55",
        muted: "text-white/55",
        card: "neon-border rounded-xl bg-white/[0.03] p-7",
        cardHover: "transition duration-300 hover:-translate-y-1 hover:bg-white/[0.06]",
        tile: "neon-border rounded-xl bg-white/[0.03] overflow-hidden",
        panel: "neon-border rounded-xl bg-[#120a2e] p-4",
        btnPrimary: `inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-brand-600 to-brand-400 px-6 py-3 text-sm font-bold uppercase tracking-wider ring-1 ring-accent/60 transition hover:brightness-110 ${onBrand}`,
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-lg border border-brand-400/50 bg-white/[0.04] px-6 py-3 text-sm font-bold uppercase tracking-wider text-brand-100 transition hover:bg-brand-500/15",
        chip: "inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2 font-mono text-xs uppercase tracking-wider text-brand-100",
        iconWrap: "flex h-11 w-11 items-center justify-center rounded-lg border border-brand-400/40 bg-brand-500/10 text-brand-300",
        sectionAlt: "border-y border-white/10 bg-white/[0.015]",
        softBorder: "border-white/10",
        hoverBg: "hover:bg-white/5",
        highlight: "text-gradient",
        badge: `inline-flex items-center gap-1 rounded bg-accent px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${onAccent}`,
        statValue: "font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl",
        faqItem: "border-b border-white/10",
        footer: "border-t border-white/10 bg-[#080418]",
        footerLink: "text-sm text-white/50 transition hover:text-brand-300",
        input:
          "w-full rounded-lg border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-brand-400 focus:bg-white/[0.07]",
        avatar: `flex h-11 w-11 items-center justify-center rounded-lg bg-brand-500 text-sm font-bold ${onBrand}`,
        tag: "inline-flex items-center rounded border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-xs uppercase tracking-wider text-white/75",
        bgSoft: "bg-white/5",
        star: "text-accent",
        check: "text-brand-300",
        rule: "bg-white/15",
        label: "font-mono text-[11px] uppercase tracking-[0.22em] text-brand-300",
        num: "font-display text-4xl font-extrabold leading-none text-white/10",
        backdrop: [
          h(
            "div",
            { class: "pointer-events-none fixed inset-0 z-0 overflow-hidden" },
            h("div", { class: "sunset absolute inset-x-0 top-0 h-[34rem]" }),
            h("div", { class: "synth-grid absolute inset-0 opacity-60" }),
            h("div", { class: "scanlines absolute inset-0 opacity-60" }),
            h("div", { class: "beam-accent absolute -bottom-24 left-1/4 h-[26rem] w-[26rem] rounded-full blur-[100px]" }),
          ),
        ],
      };
      break;

    case "clay":
      partial = {
        page: "relative overflow-x-hidden bg-[#f3f4ff] text-[#2a2550] antialiased font-body",
        section: "py-20 sm:py-24",
        sectionLayer: "relative z-10",
        nav: "sticky top-0 z-50 px-4 pt-4 sm:px-6",
        navInner: "clay mx-auto flex h-16 max-w-6xl items-center justify-between rounded-[1.5rem] px-4 sm:px-6",
        navLink: "text-sm font-semibold text-[#4d4778] transition hover:text-brand-700",
        logoMark: `clay flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-400 font-display text-sm font-black ${onBrand}`,
        logoText: "font-display text-xl font-extrabold tracking-tight text-[#2a2550]",
        eyebrow: "inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-xs font-bold tracking-wide text-brand-700",
        h2: "font-display text-3xl font-extrabold leading-tight tracking-tight text-[#2a2550] sm:text-4xl lg:text-5xl",
        h3: "font-display text-xl font-extrabold leading-snug text-[#2a2550]",
        lead: "text-base leading-relaxed text-[#565080] sm:text-lg",
        sub: "text-base leading-relaxed text-[#625c8a]",
        muted: "text-[#6a648f]",
        card: "clay rounded-[2rem] p-7",
        cardHover: "transition duration-300 hover:-translate-y-1.5",
        tile: "clay rounded-[2rem] overflow-hidden",
        panel: "clay-soft rounded-3xl p-4",
        btnPrimary: `inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-b from-brand-400 to-brand-600 px-6 py-3 text-sm font-extrabold shadow-[0_12px_22px_-10px_rgba(99,102,241,0.85),inset_0_2px_0_rgba(255,255,255,0.35)] transition hover:-translate-y-0.5 active:translate-y-0 ${onBrand}`,
        btnSecondary:
          "clay-soft inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold text-brand-700 transition hover:-translate-y-0.5",
        chip: "clay-soft inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-[#4d4778]",
        iconWrap: "clay-soft flex h-11 w-11 items-center justify-center rounded-2xl text-brand-600",
        sectionAlt: "bg-white/40",
        softBorder: "border-[#e2e4f7]",
        hoverBg: "hover:bg-white/60",
        highlight: "text-brand-600",
        badge: `inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider ${onAccent}`,
        statValue: "font-display text-4xl font-black tracking-tight text-[#2a2550] sm:text-5xl",
        faqItem: "border-b border-[#e2e4f7]",
        footer: "border-t border-white/70 bg-white/45",
        footerLink: "text-sm font-medium text-[#625c8a] transition hover:text-brand-700",
        input:
          "clay-inset w-full rounded-2xl px-5 py-3 text-sm text-[#2a2550] placeholder-[#8f8ab0] outline-none transition focus:ring-2 focus:ring-brand-300",
        avatar: "clay-soft flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-extrabold text-brand-700",
        tag: "inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-bold text-[#565080] shadow-sm",
        bgSoft: "bg-[#eef0fb]",
        star: "text-amber-400",
        check: "text-brand-600",
        rule: "bg-[#dfe2f5]",
        label: "text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#77719e]",
        num: "font-display text-4xl font-black leading-none text-brand-200",
        backdrop: [
          h(
            "div",
            { class: "pointer-events-none fixed inset-0 z-0 overflow-hidden" },
            h("div", { class: "clay-blob-a absolute -left-32 top-10 h-80 w-80 rounded-full opacity-70 blur-[80px]" }),
            h("div", { class: "clay-blob-b absolute -right-24 top-1/3 h-96 w-96 rounded-full opacity-60 blur-[90px]" }),
          ),
        ],
      };
      break;

    case "terminal":
      partial = {
        page: "relative overflow-x-hidden bg-[#050806] text-[#d8f5df] antialiased font-body",
        section: "py-20 sm:py-24",
        sectionLayer: "relative z-10",
        nav: "sticky top-0 z-50 border-b border-brand-500/30 bg-[#050806]/95 backdrop-blur-sm",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "font-mono text-xs uppercase tracking-wider text-[#d8f5df]/65 transition hover:text-brand-300",
        logoMark: "term-border flex h-8 w-8 items-center justify-center rounded-none bg-brand-500/15 font-mono text-xs font-bold text-brand-300",
        logoText: "font-display text-base font-bold uppercase tracking-[0.16em] text-brand-300 crt-glow",
        eyebrow: "inline-flex items-center gap-2 border border-brand-500/40 bg-brand-500/10 px-3 py-1 font-mono text-[11px] uppercase tracking-[0.18em] text-brand-300",
        h2: "crt-glow font-display text-2xl font-bold uppercase leading-tight tracking-tight text-[#e6ffe9] sm:text-4xl",
        h3: "font-display text-lg font-bold text-[#e6ffe9]",
        lead: "text-base leading-relaxed text-[#b7dcc0]/80 sm:text-lg",
        sub: "text-sm leading-relaxed text-[#b7dcc0]/70",
        muted: "text-[#9cc4a6]/70",
        card: "term-border rounded-none bg-[#08100b] p-6",
        cardHover: "transition duration-200 hover:border-brand-400 hover:bg-[#0d1a12]",
        tile: "term-border rounded-none bg-[#08100b] overflow-hidden",
        panel: "term-border rounded-none bg-[#08100b] p-4",
        btnPrimary:
          "inline-flex items-center justify-center gap-2 rounded-none border border-brand-400 bg-brand-500/20 px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-brand-200 transition hover:bg-brand-500/35",
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-none border border-brand-500/40 bg-transparent px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#b7dcc0] transition hover:border-brand-400 hover:text-brand-200",
        chip: "inline-flex items-center gap-2 rounded-none border border-brand-500/30 bg-brand-500/5 px-3 py-2 font-mono text-xs text-brand-200",
        iconWrap: "term-border flex h-11 w-11 items-center justify-center rounded-none bg-brand-500/10 text-brand-300",
        sectionAlt: "border-y border-brand-500/20 bg-brand-500/5",
        softBorder: "border-brand-500/25",
        hoverBg: "hover:bg-brand-500/10",
        highlight: "text-brand-300 crt-glow",
        badge: `inline-flex items-center gap-1 rounded-none bg-brand-500 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${onBrand}`,
        statValue: "crt-glow font-display text-4xl font-bold tracking-tight text-brand-200 sm:text-5xl",
        faqItem: "border-b border-brand-500/25",
        footer: "border-t border-brand-500/25 bg-[#040705]",
        footerLink: "font-mono text-xs text-[#9cc4a6]/70 transition hover:text-brand-300",
        input:
          "w-full rounded-none border border-brand-500/40 bg-[#08100b] px-4 py-3 font-mono text-sm text-brand-100 placeholder-[#6f9a7b] outline-none transition focus:border-brand-300 focus:ring-1 focus:ring-brand-400",
        avatar: "flex h-11 w-11 items-center justify-center rounded-none border border-brand-500/40 bg-brand-500/10 font-mono text-sm font-bold text-brand-300",
        tag: "inline-flex items-center rounded-none border border-brand-500/35 px-2.5 py-1 font-mono text-[11px] uppercase tracking-wider text-brand-300",
        bgSoft: "bg-brand-500/10",
        star: "text-brand-300",
        check: "text-brand-300",
        rule: "bg-brand-500/25",
        label: "font-mono text-[11px] uppercase tracking-[0.2em] text-brand-300/80",
        num: "font-display text-3xl font-bold leading-none text-brand-500/30",
        backdrop: [
          h("div", { class: "crt-scan pointer-events-none fixed inset-0 z-0 opacity-40" }),
          h("div", { class: "crt-vignette pointer-events-none fixed inset-0 z-0" }),
        ],
      };
      break;

    case "riso":
      partial = {
        page: "bg-[#f3ede0] text-[#1b1917] antialiased font-body overflow-x-hidden",
        section: "py-20 sm:py-24",
        sectionLayer: "",
        nav: "sticky top-0 z-50 border-b-2 border-[#1b1917] bg-[#f3ede0]/95 backdrop-blur-sm",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#1b1917]/75 transition hover:text-brand-700",
        logoMark: "riso-shadow flex h-9 w-9 items-center justify-center rounded-none border-2 border-[#1b1917] bg-accent font-display text-lg leading-none text-[#1b1917]",
        logoText: "riso-ink font-display text-2xl uppercase tracking-wide text-[#1b1917]",
        eyebrow: `inline-flex items-center gap-2 rounded-none border-2 border-[#1b1917] bg-brand-500 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.18em] ${onBrand}`,
        h2: "riso-ink font-display text-5xl uppercase leading-[0.92] tracking-tight text-[#1b1917] sm:text-6xl",
        h3: "font-display text-2xl uppercase leading-none tracking-wide text-[#1b1917]",
        lead: "text-base leading-relaxed text-[#3a3530] sm:text-lg",
        sub: "text-base leading-relaxed text-[#4a443d]",
        muted: "text-[#5d554c]",
        card: "riso-shadow rounded-none border-2 border-[#1b1917] bg-[#fbf7ee] p-7",
        cardHover: "transition duration-200 hover:-translate-x-0.5 hover:-translate-y-0.5",
        tile: "riso-shadow rounded-none border-2 border-[#1b1917] bg-[#fbf7ee] overflow-hidden",
        panel: "riso-shadow rounded-none border-2 border-[#1b1917] bg-[#fbf7ee] p-4",
        btnPrimary: `inline-flex items-center justify-center gap-2 rounded-none border-2 border-[#1b1917] bg-brand-500 px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] shadow-[4px_4px_0_#1b1917] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 ${onBrand}`,
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-none border-2 border-[#1b1917] bg-accent px-6 py-3 text-xs font-bold uppercase tracking-[0.12em] text-[#1b1917] shadow-[4px_4px_0_#1b1917] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5",
        chip: "inline-flex items-center gap-2 rounded-none border-2 border-[#1b1917] bg-[#fbf7ee] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-[#1b1917]",
        iconWrap: "flex h-11 w-11 items-center justify-center border-2 border-[#1b1917] bg-accent text-[#1b1917] shadow-[3px_3px_0_#1b1917]",
        sectionAlt: "riso-halftone-accent border-y-2 border-[#1b1917] bg-[#ebe2d1]",
        softBorder: "border-[#1b1917]",
        hoverBg: "hover:bg-[#ebe2d1]",
        highlight: "bg-accent px-1.5 text-[#1b1917] box-decoration-clone",
        badge: `inline-flex items-center gap-1 rounded-none border-2 border-[#1b1917] bg-brand-500 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${onBrand}`,
        statValue: "riso-ink font-display text-6xl leading-none tracking-tight text-[#1b1917]",
        faqItem: "border-b-2 border-[#1b1917]",
        footer: "border-t-2 border-[#1b1917] bg-[#ebe2d1]",
        footerLink: "text-sm font-medium text-[#3a3530] transition hover:text-brand-700 hover:underline",
        input:
          "w-full rounded-none border-2 border-[#1b1917] bg-[#fbf7ee] px-4 py-3 text-sm text-[#1b1917] placeholder-[#8a7f73] outline-none transition focus:bg-white",
        avatar: "flex h-11 w-11 items-center justify-center border-2 border-[#1b1917] bg-accent font-display text-lg text-[#1b1917]",
        tag: "inline-flex items-center rounded-none border-2 border-[#1b1917] bg-[#f3ede0] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-[#1b1917]",
        bgSoft: "bg-[#ebe2d1]",
        star: "text-brand-700",
        check: "text-brand-700",
        rule: "bg-[#1b1917]",
        label: "font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#1b1917]/70",
        num: "font-display text-5xl leading-none text-brand-500/40",
        backdrop: [h("div", { class: "riso-halftone pointer-events-none fixed inset-0 z-0 opacity-50" })],
      };
      break;

    case "memphis":
      partial = {
        page: "bg-[#fff7e6] text-[#141414] antialiased font-body overflow-x-hidden",
        section: "py-20 sm:py-24",
        sectionLayer: "",
        nav: "sticky top-0 z-50 border-b-[3px] border-[#111] bg-[#fff7e6]/95 backdrop-blur-sm",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "text-sm font-bold text-[#141414]/75 transition hover:text-brand-700",
        logoMark: "memphis-shadow-sm flex h-9 w-9 items-center justify-center rounded-full border-[3px] border-[#111] bg-accent font-display text-sm font-extrabold text-[#141414]",
        logoText: "font-display text-xl font-extrabold tracking-tight text-[#141414]",
        eyebrow: "memphis-shadow-sm inline-flex items-center gap-2 rounded-full border-[3px] border-[#111] bg-brand-300 px-4 py-1.5 text-xs font-extrabold uppercase tracking-wider text-[#141414]",
        h2: "font-display text-3xl font-extrabold leading-tight tracking-tight text-[#141414] sm:text-4xl lg:text-5xl",
        h3: "font-display text-xl font-extrabold leading-snug text-[#141414]",
        lead: "text-base leading-relaxed text-[#3b3b3b] sm:text-lg",
        sub: "text-base leading-relaxed text-[#4a4a4a]",
        muted: "text-[#5c5c5c]",
        card: "memphis-shadow rounded-2xl border-[3px] border-[#111] bg-white p-7",
        cardHover: "transition duration-200 hover:-translate-x-1 hover:-translate-y-1 hover:rotate-[-0.6deg]",
        tile: "memphis-shadow rounded-2xl border-[3px] border-[#111] bg-white overflow-hidden",
        panel: "memphis-shadow rounded-2xl border-[3px] border-[#111] bg-white p-4",
        btnPrimary: `memphis-shadow-sm inline-flex items-center justify-center gap-2 rounded-full border-[3px] border-[#111] bg-brand-500 px-6 py-3 text-sm font-extrabold transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5 ${onBrand}`,
        btnSecondary:
          "memphis-shadow-sm inline-flex items-center justify-center gap-2 rounded-full border-[3px] border-[#111] bg-accent px-6 py-3 text-sm font-extrabold text-[#111] transition-all hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0.5 active:translate-y-0.5",
        chip: "inline-flex items-center gap-2 rounded-full border-2 border-[#111] bg-white px-4 py-2 text-sm font-bold text-[#141414]",
        iconWrap: "memphis-shadow-sm flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#111] bg-brand-200 text-[#141414]",
        sectionAlt: "memphis-dots border-y-[3px] border-[#111] bg-brand-50",
        softBorder: "border-[#111]",
        hoverBg: "hover:bg-brand-50",
        highlight: "bg-brand-300 px-1.5 text-[#141414] box-decoration-clone",
        badge: "inline-flex items-center gap-1 rounded-full border-2 border-[#111] bg-accent px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[#111]",
        statValue: "font-display text-5xl font-extrabold tracking-tight text-[#141414] sm:text-6xl",
        faqItem: "border-b-[3px] border-[#111]",
        footer: "border-t-[3px] border-[#111] bg-white",
        footerLink: "text-sm font-semibold text-[#3b3b3b] transition hover:text-brand-700",
        input:
          "w-full rounded-full border-[3px] border-[#111] bg-white px-5 py-3 text-sm font-medium text-[#141414] placeholder-[#8a8a8a] outline-none transition focus:bg-brand-50",
        avatar: "flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-[#111] bg-brand-200 text-sm font-extrabold text-[#141414]",
        tag: "inline-flex items-center rounded-full border-2 border-[#111] bg-white px-3 py-1 text-xs font-bold text-[#141414]",
        bgSoft: "bg-brand-50",
        star: "text-amber-500",
        check: "text-brand-700",
        rule: "bg-[#111]",
        label: "text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#141414]/70",
        num: "font-display text-4xl font-extrabold leading-none text-brand-400",
        backdrop: [
          h(
            "div",
            { class: "pointer-events-none fixed inset-0 z-0 overflow-hidden" },
            h("div", { class: "memphis-confetti absolute inset-0 opacity-50" }),
            h("div", { class: "absolute -right-20 top-24 h-64 w-64 rounded-full border-[10px] border-brand-300 opacity-60" }),
            h("div", { class: "absolute -left-16 bottom-32 h-48 w-48 rotate-12 rounded-[2rem] border-[10px] border-accent opacity-50" }),
          ),
        ],
      };
      break;

    case "blueprint":
      partial = {
        page: "relative overflow-x-hidden bg-[#0a2f5c] text-[#eaf4ff] antialiased font-body",
        section: "py-20 sm:py-24",
        sectionLayer: "relative z-10",
        nav: "sticky top-0 z-50 border-b border-dashed border-sky-200/35 bg-[#0a2f5c]/90 backdrop-blur-md",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "font-mono text-xs uppercase tracking-[0.12em] text-sky-100/70 transition hover:text-white",
        logoMark: "flex h-8 w-8 items-center justify-center rounded-none border border-dashed border-sky-200/70 bg-sky-300/10 font-mono text-xs font-bold text-sky-100",
        logoText: "font-mono text-sm font-bold uppercase tracking-[0.18em] text-white",
        eyebrow: "inline-flex items-center gap-2 border border-sky-200/40 bg-sky-300/10 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-sky-100",
        h2: "font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl",
        h3: "font-display text-lg font-semibold leading-snug text-white",
        lead: "text-base leading-relaxed text-sky-100/80 sm:text-lg",
        sub: "text-base leading-relaxed text-sky-100/65",
        muted: "text-sky-100/60",
        card: "bp-frame rounded-none bg-[#0d3766]/70 p-7 backdrop-blur-sm",
        cardHover: "transition duration-200 hover:border-sky-200/80 hover:bg-[#114277]/80",
        tile: "bp-frame rounded-none bg-[#0d3766]/70 overflow-hidden",
        panel: "bp-frame rounded-none bg-[#0c3561] p-4",
        btnPrimary:
          "inline-flex items-center justify-center gap-2 rounded-none border border-sky-200/80 bg-sky-100 px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#0a2f5c] transition hover:bg-white",
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-none border border-dashed border-sky-200/60 bg-transparent px-6 py-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-sky-100 transition hover:bg-sky-200/10",
        chip: "inline-flex items-center gap-2 rounded-none border border-dashed border-sky-200/45 bg-sky-200/5 px-4 py-2 font-mono text-xs text-sky-100",
        iconWrap: "flex h-11 w-11 items-center justify-center rounded-none border border-sky-200/45 bg-sky-200/10 text-sky-100",
        sectionAlt: "border-y border-dashed border-sky-200/30 bg-[#082748]/80",
        softBorder: "border-sky-200/30",
        hoverBg: "hover:bg-sky-200/10",
        highlight: "border-b-2 border-dashed border-sky-200/80 text-white",
        badge: "inline-flex items-center gap-1 rounded-none border border-sky-200/60 bg-sky-100 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#0a2f5c]",
        statValue: "font-display text-4xl font-bold tracking-tight text-white sm:text-5xl",
        faqItem: "border-b border-dashed border-sky-200/35",
        footer: "border-t border-dashed border-sky-200/35 bg-[#07203d]",
        footerLink: "font-mono text-xs text-sky-100/60 transition hover:text-white",
        input:
          "w-full rounded-none border border-dashed border-sky-200/50 bg-[#082748] px-4 py-3 font-mono text-sm text-white placeholder-sky-100/40 outline-none transition focus:border-sky-100",
        avatar: "flex h-11 w-11 items-center justify-center rounded-none border border-sky-200/50 bg-sky-200/10 font-mono text-sm font-bold text-sky-100",
        tag: "inline-flex items-center rounded-none border border-dashed border-sky-200/45 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-sky-100",
        bgSoft: "bg-sky-200/10",
        star: "text-amber-300",
        check: "text-sky-200",
        rule: "bg-sky-200/30",
        label: "font-mono text-[10px] uppercase tracking-[0.22em] text-sky-100/70",
        num: "font-mono text-4xl font-bold leading-none text-sky-200/25",
        backdrop: [
          h("div", { class: "bp-grid pointer-events-none fixed inset-0 z-0" }),
          h("div", { class: "bp-grid-major pointer-events-none fixed inset-0 z-0" }),
        ],
      };
      break;

    case "solarpunk":
      partial = {
        page: "relative overflow-x-hidden bg-[#f5f6e9] text-[#1e2d1b] antialiased font-body",
        section: "py-20 sm:py-28",
        sectionLayer: "relative z-10",
        nav: "sticky top-0 z-50 border-b border-[#2f4a2b]/15 bg-[#f5f6e9]/90 backdrop-blur-md",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "text-sm font-medium text-[#3c5238] transition hover:text-[#1e2d1b]",
        logoMark: "sol-mark flex h-9 w-9 items-center justify-center bg-brand-600 text-xs font-bold text-white",
        logoText: "font-display text-xl font-bold tracking-tight text-[#1e2d1b]",
        eyebrow: "inline-flex items-center gap-2 rounded-full bg-brand-100 px-4 py-1.5 text-xs font-semibold tracking-wide text-brand-800",
        h2: "font-display text-4xl font-semibold leading-[1.06] tracking-tight text-[#1e2d1b] sm:text-5xl",
        h3: "font-display text-2xl font-semibold leading-tight text-[#1e2d1b]",
        lead: "text-base leading-relaxed text-[#3c5238] sm:text-lg",
        sub: "text-base leading-relaxed text-[#4b6046]",
        muted: "text-[#5a6d55]",
        card: "sol-card sol-shadow border border-[#2f4a2b]/15 bg-[#fbfcf2] p-7",
        cardHover: "transition duration-300 hover:-translate-y-1 hover:bg-white",
        tile: "sol-card sol-shadow border border-[#2f4a2b]/15 bg-[#fbfcf2] overflow-hidden",
        panel: "sol-panel sol-shadow border border-[#2f4a2b]/15 bg-[#fbfcf2] p-4",
        btnPrimary: `inline-flex items-center justify-center gap-2 rounded-full bg-brand-600 px-6 py-3 text-sm font-semibold transition hover:bg-brand-700 ${onBrand}`,
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-full border border-[#2f4a2b]/25 bg-[#fbfcf2]/70 px-6 py-3 text-sm font-semibold text-[#1e2d1b] transition hover:border-brand-600 hover:bg-white",
        chip: "inline-flex items-center gap-2 rounded-full border border-[#2f4a2b]/15 bg-[#fbfcf2] px-4 py-2 text-sm text-[#3c5238]",
        iconWrap: "sol-mark flex h-11 w-11 items-center justify-center bg-brand-100 text-brand-700",
        sectionAlt: "border-y border-[#2f4a2b]/10 bg-[#edf2dd]",
        softBorder: "border-[#2f4a2b]/15",
        hoverBg: "hover:bg-[#edf2dd]",
        highlight: "italic text-brand-700",
        badge: `inline-flex items-center gap-1 rounded-full bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${onAccent}`,
        statValue: "font-display text-5xl font-semibold leading-none tracking-tight text-[#1e2d1b]",
        faqItem: "border-b border-[#2f4a2b]/15",
        footer: "border-t border-[#2f4a2b]/15 bg-[#edf2dd]",
        footerLink: "text-sm text-[#4b6046] transition hover:text-[#1e2d1b]",
        input:
          "w-full rounded-full border border-[#2f4a2b]/25 bg-[#fbfcf2] px-5 py-3 text-sm text-[#1e2d1b] placeholder-[#8b9a85] outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100",
        avatar: "sol-mark flex h-11 w-11 items-center justify-center bg-brand-100 text-sm font-semibold text-brand-800",
        tag: "inline-flex items-center rounded-full bg-[#edf2dd] px-3 py-1 text-xs font-medium text-[#4b6046]",
        bgSoft: "bg-[#edf2dd]",
        star: "text-amber-500",
        check: "text-brand-600",
        rule: "bg-[#2f4a2b]/15",
        label: "text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5a6d55]",
        num: "font-display text-4xl leading-none text-brand-300",
        backdrop: [
          h(
            "div",
            { class: "pointer-events-none fixed inset-0 z-0 overflow-hidden" },
            h("div", { class: "sol-leaf absolute -left-32 -top-32 h-[34rem] w-[34rem] rounded-full blur-[100px]" }),
            h("div", { class: "sol-sun absolute -right-24 top-1/3 h-[30rem] w-[30rem] rounded-full blur-[110px]" }),
            h("div", { class: "sol-leaf absolute bottom-0 left-1/3 h-[26rem] w-[26rem] rounded-full opacity-70 blur-[110px]" }),
          ),
        ],
      };
      break;

    case "3d":
      partial = {
        page: "relative overflow-x-hidden bg-[#070a1c] text-[#f3f5ff] antialiased font-body",
        section: "py-20 sm:py-28",
        sectionLayer: "relative z-10",
        nav: "sticky top-4 z-50 px-4 sm:px-6",
        navInner: "d3-surface mx-auto flex h-16 max-w-6xl items-center justify-between rounded-2xl px-4 sm:px-6",
        navLink: "text-sm font-medium text-white/65 transition hover:text-white",
        logoMark: "d3-icon flex h-9 w-9 items-center justify-center rounded-xl text-xs font-bold text-white",
        logoText: "font-display text-lg font-extrabold tracking-tight text-white",
        eyebrow: "d3-surface inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/80",
        h2: "font-display text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl",
        h3: "font-display text-xl font-bold leading-snug text-white",
        lead: "text-base leading-relaxed text-white/70 sm:text-lg",
        sub: "text-base leading-relaxed text-white/60",
        muted: "text-white/60",
        card: "d3-surface d3-tilt relative rounded-3xl p-7",
        cardHover: "",
        tile: "d3-surface d3-tilt relative overflow-hidden rounded-[1.75rem]",
        panel: "d3-surface relative rounded-2xl p-4",
        btnPrimary: `d3-btn inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold ${onBrand}`,
        btnSecondary:
          "d3-surface inline-flex items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition hover:border-white/35 hover:bg-white/10",
        chip: "d3-surface inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm text-white/80",
        iconWrap: "d3-icon flex h-11 w-11 items-center justify-center rounded-2xl text-white",
        sectionAlt: "border-y border-white/[0.06] bg-white/[0.02]",
        softBorder: "border-white/10",
        hoverBg: "hover:bg-white/[0.06]",
        highlight: "text-gradient3d",
        badge: `inline-flex items-center gap-1 rounded-full bg-brand-500 px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${onBrand} shadow-[0_8px_20px_-8px_rgba(0,0,0,0.7)]`,
        statValue: "font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl",
        faqItem: "border-b border-white/10",
        footer: "border-t border-white/10 bg-[#050817]/80 backdrop-blur-xl",
        footerLink: "text-sm text-white/55 transition hover:text-white",
        input:
          "w-full rounded-2xl border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-white placeholder-white/35 outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-500/30",
        avatar: "d3-icon flex h-11 w-11 items-center justify-center rounded-full text-sm font-bold text-white",
        tag: "d3-surface inline-flex items-center rounded-full px-3 py-1 text-xs font-medium text-white/75",
        bgSoft: "bg-white/[0.06]",
        star: "text-amber-300",
        check: "text-brand-300",
        rule: "bg-white/10",
        label: "text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50",
        num: "font-display text-3xl font-extrabold leading-none tracking-tight text-white/20",
        backdrop: [
          h(
            "div",
            { class: "pointer-events-none fixed inset-0 z-0 overflow-hidden", "aria-hidden": "true" },
            h("div", { class: "d3-space absolute inset-0" }),
            h("div", { class: "d3-floor" }),
            h(
              "div",
              { class: "d3-parallax", "data-depth-layer": "1.4" },
              h("div", { class: "d3-orb d3-float-a absolute -left-24 top-24 h-72 w-72 opacity-80" }),
              h("div", { class: "d3-orb d3-orb-accent d3-float-b absolute -right-24 top-[38%] h-64 w-64 opacity-70" }),
              h("div", { class: "d3-orb d3-float-a absolute bottom-24 left-[10%] h-44 w-44 opacity-45" }),
            ),
            h(
              "div",
              { class: "d3-parallax", "data-depth-layer": "3.2" },
              h("div", { class: "d3-ring d3-tumble-a absolute right-[8%] top-28 h-36 w-36 opacity-70" }),
              h("div", { class: "d3-cube d3-float-b absolute left-[6%] top-[46%] h-16 w-16" }),
              h("div", { class: "d3-ring d3-tumble-b absolute bottom-[18%] left-[42%] h-24 w-24 opacity-50" }),
            ),
          ),
        ],
      };
      break;

    case "retro":
    default:
      partial = {
        page: "bg-[#f6ecd9] text-[#2b1b12] antialiased font-body overflow-x-hidden",
        section: "py-20 sm:py-24",
        sectionLayer: "",
        nav: "sticky top-0 z-50 border-b-2 border-[#2b1b12] bg-[#f6ecd9]/95 backdrop-blur",
        navInner: "mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8",
        navLink: "text-sm font-semibold text-[#2b1b12]/75 transition hover:text-[#2b1b12]",
        logoMark: `flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#2b1b12] bg-brand-500 font-display text-sm shadow-retro-sm ${onBrand}`,
        logoText: "font-display text-xl font-bold tracking-tight text-[#2b1b12]",
        eyebrow: "inline-flex items-center gap-2 rounded-full border-2 border-[#2b1b12] bg-[#fffaf0] px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-[#2b1b12]",
        h2: "font-display text-4xl leading-[1.05] text-[#2b1b12] sm:text-5xl",
        h3: "font-display text-2xl leading-tight text-[#2b1b12]",
        lead: "text-base leading-relaxed text-[#2b1b12]/75 sm:text-lg",
        sub: "text-base leading-relaxed text-[#2b1b12]/70",
        muted: "text-[#2b1b12]/65",
        card: "rounded-3xl border-2 border-[#2b1b12] bg-[#fffaf0] p-7 shadow-retro",
        cardHover: "transition-transform duration-200 hover:-translate-y-1",
        tile: "rounded-3xl border-2 border-[#2b1b12] bg-[#fffaf0] shadow-retro overflow-hidden",
        panel: "rounded-3xl border-2 border-[#2b1b12] bg-[#fffaf0] p-4 shadow-retro",
        btnPrimary: `inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#2b1b12] bg-brand-600 px-6 py-3 text-sm font-bold shadow-retro-sm transition-transform hover:-translate-y-0.5 ${onBrand}`,
        btnSecondary:
          "inline-flex items-center justify-center gap-2 rounded-full border-2 border-[#2b1b12] bg-[#fffaf0] px-6 py-3 text-sm font-bold text-[#2b1b12] shadow-retro-sm transition-transform hover:-translate-y-0.5",
        chip: "inline-flex items-center gap-2 rounded-full border-2 border-[#2b1b12] bg-[#fffaf0] px-4 py-2 text-sm font-semibold text-[#2b1b12]",
        iconWrap: `flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#2b1b12] bg-accent shadow-retro-sm ${onAccent}`,
        sectionAlt: "border-y-2 border-[#2b1b12] bg-[#fffaf0]",
        softBorder: "border-[#2b1b12]",
        hoverBg: "hover:bg-[#f6ecd9]",
        highlight: "italic text-brand-600",
        badge: `inline-flex items-center gap-1 rounded-full border-2 border-[#2b1b12] bg-accent px-3 py-1 text-[11px] font-bold uppercase tracking-wider ${onAccent}`,
        statValue: "font-display text-4xl font-bold tracking-tight sm:text-5xl",
        faqItem: "border-b-2 border-[#2b1b12]",
        footer: "border-t-2 border-[#2b1b12] bg-[#fffaf0]",
        footerLink: "text-sm font-medium text-[#2b1b12]/70 transition hover:text-[#2b1b12]",
        input:
          "w-full rounded-full border-2 border-[#2b1b12] bg-[#fffaf0] px-5 py-3 text-sm text-[#2b1b12] placeholder-[#2b1b12]/40 shadow-retro-sm outline-none focus:bg-white",
        avatar: "flex h-11 w-11 items-center justify-center rounded-full border-2 border-[#2b1b12] bg-brand-100 text-sm font-bold text-[#2b1b12]",
        tag: "inline-flex items-center rounded-full border-2 border-[#2b1b12] bg-[#f6ecd9] px-3 py-1 text-xs font-semibold text-[#2b1b12]",
        bgSoft: "bg-[#f6ecd9]",
        star: "text-brand-600",
        check: "text-brand-600",
        rule: "bg-[#2b1b12]",
        label: "font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2b1b12]/70",
        num: "font-display text-4xl leading-none text-[#2b1b12]/15",
        backdrop: [],
      };
      break;
  }

  return { ...base, ...partial };
}

/** Font stack CSS value for inline use (e.g. custom SVG text). */
export function fontStack(theme: Theme, kind: "display" | "body"): string {
  return kind === "display" ? FONTS[theme.displayKey].stack : FONTS[theme.bodyKey].stack;
}
