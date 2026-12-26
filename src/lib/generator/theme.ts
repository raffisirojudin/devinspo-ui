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
} satisfies Record<string, FontDef>;

type FontKey = keyof typeof FONTS;

const STYLE_FONTS: Record<StyleId, { display: FontKey; body: FontKey }> = {
  minimalist: { display: "instrument", body: "inter" },
  glassmorphism: { display: "sora", body: "inter" },
  brutalism: { display: "archivo", body: "space" },
  corporate: { display: "jakarta", body: "inter" },
  "modern-dark": { display: "space", body: "inter" },
  retro: { display: "fraunces", body: "dm" },
};

const FONT_MOODS: Record<string, { display: FontKey; body: FontKey }> = {
  modern: { display: "space", body: "inter" },
  editorial: { display: "fraunces", body: "inter" },
  mono: { display: "mono", body: "inter" },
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
  };
  const prefixes: Record<StyleId, string> = {
    minimalist: "font-display leading-[1.02] tracking-tight",
    glassmorphism: "font-display font-bold leading-[1.08] tracking-tight",
    brutalism: "font-display uppercase leading-[0.95]",
    corporate: "font-display font-extrabold leading-[1.08] tracking-tight",
    "modern-dark": "font-display font-bold leading-[1.08] tracking-tight",
    retro: "font-display leading-[1.05]",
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
    dark: ["glassmorphism", "modern-dark"].includes(spec.style),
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
