import type { CategoryId, DesignSpec, SectionId } from "../types";
import { bestTextOn, mix } from "../colors";
import { CATEGORY_DEFAULTS, CONTENT, fill, type CategoryContent } from "./content";
import { buildTheme, type Theme } from "./theme";
import { h, type Child } from "./vnode";

export interface RenderCtx {
  spec: DesignSpec;
  theme: Theme;
  content: CategoryContent;
  brand: string;
  seed: number;
  pick<T>(arr: T[], offset?: number): T;
}

function hashInt(n: number): number {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

export function createCtx(spec: DesignSpec): RenderCtx {
  const content = CONTENT[spec.category];
  const brand = spec.brandName?.trim() || CATEGORY_DEFAULTS[spec.category].brand;
  const theme = buildTheme(spec);
  return {
    spec,
    theme,
    content,
    brand,
    seed: spec.seed || 1,
    pick<T>(arr: T[], offset = 0): T {
      const idx = hashInt(spec.seed * 131 + offset * 977 + arr.length * 17) % arr.length;
      return arr[idx];
    },
  };
}

/** Replace {brand} and render *highlighted* spans. */
export function richText(ctx: RenderCtx, text: string, highlightOverride?: string): Child[] {
  const filled = fill(text, ctx.brand);
  const parts = filled.split(/\*([^*]+)\*/g);
  const out: Child[] = [];
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    if (!part) continue;
    if (i % 2 === 1) {
      // Keep trailing punctuation inside the highlight so it never wraps alone onto a new line.
      let text = part;
      const next = parts[i + 1];
      if (next && /^[.,!?;:]+$/.test(next)) {
        text += next;
        i += 1;
      }
      out.push(h("span", { class: highlightOverride ?? ctx.theme.highlight }, text));
    } else {
      out.push(part);
    }
  }
  return out;
}

export function initialsOf(name: string): string {
  const words = name
    .replace(/[^A-Za-zÀ-ÿ0-9\s]/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return "D";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return (words[0][0] + words[1][0]).toUpperCase();
}

export const SECTION_ANCHOR: Record<SectionId, string> = {
  navbar: "top",
  hero: "top",
  logos: "trusted",
  features: "features",
  stats: "stats",
  showcase: "showcase",
  pricing: "pricing",
  testimonials: "testimonials",
  faq: "faq",
  cta: "contact",
  footer: "footer",
};

const GRADIENT_ANGLES = ["135deg", "150deg", "120deg", "160deg"];

/** Decorative gradient tile class + readable icon/text color for a given index. */
export function tileLook(index: number, theme: Theme): { bgClass: string; fgClass: string } {
  const primary = theme.primary;
  const accent = theme.accent;
  const white = theme.dark ? 0.18 : 0.38;
  const pairs: [string, string][] = [
    [mix(primary, "#ffffff", white), mix(accent, "#ffffff", theme.dark ? 0.1 : 0.32)],
    [mix(primary, "#000000", theme.dark ? 0.05 : 0.12), mix(primary, "#ffffff", white + 0.1)],
    [mix(accent, "#ffffff", theme.dark ? 0.08 : 0.3), mix(primary, "#000000", 0.08)],
    [mix(primary, "#ffffff", white + 0.12), mix(accent, "#000000", 0.12)],
  ];
  const [c1, c2] = pairs[index % pairs.length];
  const angle = GRADIENT_ANGLES[index % GRADIENT_ANGLES.length];
  const mid = mix(c1, c2, 0.5);
  return {
    bgClass: `bg-[linear-gradient(${angle},${c1},${c2})]`,
    fgClass: bestTextOn(mid),
  };
}

export const NAV_CTA_LABEL: Record<CategoryId, string> = {
  saas: "Coba gratis",
  portfolio: "Hubungi saya",
  ecommerce: "Belanja sekarang",
  agency: "Mulai proyek",
  event: "Beli tiket",
};
