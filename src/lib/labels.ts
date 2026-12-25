import type { CategoryId, DesignSpec, StyleId } from "./types";
import { CATEGORIES, PALETTES, STYLES } from "./presets";

export function styleName(id: StyleId): string {
  return STYLES.find((s) => s.id === id)?.name ?? id;
}

export function categoryName(id: CategoryId): string {
  return CATEGORIES.find((c) => c.id === id)?.name ?? id;
}

export function paletteLabel(spec: Pick<DesignSpec, "paletteId" | "primary">): string {
  if (spec.paletteId !== "custom") {
    const preset = PALETTES.find((p) => p.id === spec.paletteId);
    if (preset) return preset.name;
  }
  return spec.primary.toUpperCase();
}

const TITLES: Record<CategoryId, (brand: string) => string> = {
  saas: (b) => `${b} — Workspace tim yang lebih ringan`,
  portfolio: (b) => `${b} — Product Designer & Frontend Developer`,
  ecommerce: (b) => `${b} — Barang harian yang lebih baik`,
  agency: (b) => `${b} — Studio Kreatif & Digital`,
  event: (b) => `${b} — Konferensi Kreatif & Teknologi`,
};

export function titleForSpec(spec: Pick<DesignSpec, "category" | "brandName">): string {
  const brand = spec.brandName?.trim() || "Brand";
  return TITLES[spec.category](brand);
}

export function summaryForSpec(spec: DesignSpec): string {
  return `Landing page ${categoryName(spec.category)} bergaya ${styleName(spec.style)} dengan palet ${paletteLabel(
    spec,
  )} dan ${spec.sections.length} section.`;
}
