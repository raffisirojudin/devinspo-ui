import type { InspireState } from "./inspire-types";

export type StyleId =
  | "minimalist"
  | "glassmorphism"
  | "brutalism"
  | "corporate"
  | "modern-dark"
  | "retro"
  | "aurora"
  | "editorial"
  | "synthwave"
  | "clay"
  | "terminal"
  | "riso"
  | "memphis"
  | "blueprint"
  | "solarpunk"
  | "3d";

export type CategoryId = "saas" | "portfolio" | "ecommerce" | "agency" | "event";

export type SectionId =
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
  | "footer";

export type OutputFormat = "html" | "jsx";
export type DeviceId = "desktop" | "tablet" | "mobile";
export type Engine = "local" | "ai";

export type RadiusMood = "default" | "sharp" | "round";
export type FontMood = "default" | "modern" | "editorial" | "mono" | "bold";

export interface DesignSpec {
  style: StyleId;
  category: CategoryId;
  /** Hex primary color, e.g. #6366f1 */
  primary: string;
  /** Hex accent color */
  accent: string;
  paletteId: string;
  reference?: string;
  brandName: string;
  sections: SectionId[];
  /** Seed used to pick copy / visual variants */
  seed: number;
  /** 1 = normal, 2 = large, 3 = extra large hero */
  heroScale: 1 | 2 | 3;
  radius: RadiusMood;
  fontMood: FontMood;
  headline?: string;
  notes?: string;
}

export interface DesignInputs {
  prompt: string;
  style: StyleId;
  category: CategoryId;
  paletteId: string;
  customColor: string;
  reference: string;
}

export interface DesignVersion {
  id: string;
  engine: Engine;
  spec: DesignSpec | null;
  html: string;
  jsx?: string;
  title: string;
  summary: string;
  prompt: string;
  createdAt: number;
  /** Present when the version was imported/edited in Mode Inspirasi. */
  inspire?: InspireState;
  /**
   * Groups a version with the lineage it was directly edited from so the
   * preview keeps inline/pick edit modes active after an in-place edit.
   */
  lineageId?: string;
}

export interface SavedDesign {
  id: string;
  title: string;
  prompt: string;
  html: string;
  jsx?: string;
  spec: DesignSpec | null;
  engine: Engine;
  style: StyleId | null;
  category: CategoryId | null;
  createdAt: number;
  inspire?: InspireState;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  createdAt: number;
}

export interface AiQuotaBucket {
  used: number;
  limit: number;
}

export interface AiQuotaInfo {
  session: AiQuotaBucket;
  ip: AiQuotaBucket;
  global: AiQuotaBucket;
}

export interface GeneratorConfig {
  engine: Engine;
  provider: string | null;
  model: string | null;
  /** True when at least one AI provider is configured on the server. */
  configured?: boolean;
  /** True when AI is configured, the gate is ready, and the password is not needed to know it exists. */
  available?: boolean;
  /** True when the current browser holds a valid AI session cookie. */
  unlocked?: boolean;
  providers?: { label: string; model: string }[];
  quota?: AiQuotaInfo | null;
  quotaExhausted?: boolean;
  reason?: string | null;
  expiresAt?: number | null;
}
