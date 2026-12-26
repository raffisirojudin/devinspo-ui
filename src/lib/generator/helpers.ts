import type { CategoryId, DesignSpec, SectionId } from "../types";
import { bestTextOn, mix } from "../colors";
import { applyBrief, extractBrief, type Brief } from "./brief";
import { CATEGORY_DEFAULTS, CONTENT, fill, type CategoryContent } from "./content";
import { pickRecipe, resolveRecipeVariants, type DesignRecipe, type Motif } from "./recipes";
import { buildTheme, type Theme } from "./theme";
import { h, type Child } from "./vnode";

export interface RenderOptions {
  /** Raw prompt / PRD used to pull brief-specific copy into the local template. */
  prompt?: string;
}

export interface RenderCtx {
  spec: DesignSpec;
  theme: Theme;
  content: CategoryContent;
  brief: Brief;
  /** Curated offline layout recipe chosen for this seed. */
  recipe: DesignRecipe;
  motif: Motif;
  brand: string;
  seed: number;
  pick<T>(arr: T[], offset?: number): T;
  /** Deterministic pseudo-random integer in [0, max) from the seed and a salt. */
  variant(max: number, salt: number | string): number;
}

function hashInt(n: number): number {
  let x = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

function saltOf(salt: number | string): number {
  if (typeof salt === "number") return salt;
  let n = 7;
  for (let i = 0; i < salt.length; i++) n = Math.imul(n, 31) + salt.charCodeAt(i);
  return n >>> 0;
}

export function createCtx(spec: DesignSpec, options: RenderOptions = {}): RenderCtx {
  const base = CONTENT[spec.category];
  const brief = options.prompt?.trim() ? extractBrief(options.prompt, spec.category) : {};
  const content = applyBrief(base, brief, spec.category);
  const brand = spec.brandName?.trim() || CATEGORY_DEFAULTS[spec.category].brand;
  const theme = buildTheme(spec);
  const seed = spec.seed || 1;
  const recipe = pickRecipe(seed, spec.style, spec.category);
  const recipeVariants = resolveRecipeVariants(recipe, spec.style);
  return {
    spec,
    theme,
    content,
    brief,
    recipe,
    motif: recipe.motif,
    brand,
    seed,
    pick<T>(arr: T[], offset = 0): T {
      const idx = hashInt(seed * 131 + offset * 977 + arr.length * 17) % arr.length;
      return arr[idx];
    },
    variant(max: number, salt: number | string): number {
      if (max <= 1) return 0;
      // Curated recipe preference wins over the per-section hash roll.
      if (typeof salt === "string") {
        const preferred = recipeVariants[salt];
        if (preferred !== undefined && preferred < max) return preferred;
      }
      return hashInt(seed * 733 + saltOf(salt) * 389 + 11) % max;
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
  process: "process",
  stats: "stats",
  showcase: "showcase",
  team: "team",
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
