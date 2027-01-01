/**
 * Workspace backup/restore: serialize gallery, version history, chat, inputs
 * and Mode Inspirasi state to JSON and validate it strictly when imported.
 */
import { normalizeHex } from "./colors";
import { sanitizeElementStyleEdit, sanitizeImageEdit } from "./inspire/element-edits";
import {
  INSPIRE_ADD_SECTIONS,
  INSPIRE_FONTS,
  INSPIRE_GEOMETRIES,
  INSPIRE_MAX_CHARS,
  INSPIRE_TONES,
  type InspireAddKind,
  type InspireAddedSection,
  type InspireBlockClone,
  type InspireContentLang,
  type InspireElementEdit,
  type InspireElementStyle,
  type InspireFontId,
  type InspireGeometryId,
  type InspireImageEdit,
  type InspireState,
  type InspireTextEdit,
  type InspireToneId,
  type InspireTweaks,
} from "./inspire-types";
import type {
  CategoryId,
  ChatMessage,
  DesignInputs,
  DesignSpec,
  DesignVersion,
  DeviceId,
  Engine,
  OutputFormat,
  SavedDesign,
  StyleId,
} from "./types";

export const BACKUP_APP = "devinspo-ui";
export const BACKUP_VERSION = 1;
const MAX_BACKUP_BYTES = 12 * 1024 * 1024;
const MAX_BACKUP_VERSIONS = 8;
const MAX_BACKUP_GALLERY = 12;
const MAX_BACKUP_CHAT = 100;

export interface WorkspaceSnapshot {
  inputs: DesignInputs;
  locks: { style: boolean; category: boolean; palette: boolean };
  versions: DesignVersion[];
  currentIndex: number;
  chat: ChatMessage[];
  gallery: SavedDesign[];
  device: DeviceId;
  format: OutputFormat;
  panelMode: "prompt" | "inspire";
}

export interface WorkspaceBackup {
  app: typeof BACKUP_APP;
  version: number;
  exportedAt: number;
  workspace: WorkspaceSnapshot;
}

export type BackupParseResult =
  | { ok: true; backup: WorkspaceBackup; counts: { versions: number; gallery: number; chat: number } }
  | { ok: false; error: string };

const STYLE_IDS: StyleId[] = ["minimalist", "glassmorphism", "brutalism", "corporate", "modern-dark", "retro", "aurora", "editorial", "synthwave", "clay", "terminal", "riso", "memphis", "blueprint", "solarpunk", "3d"];
const CATEGORY_IDS: CategoryId[] = ["saas", "portfolio", "ecommerce", "agency", "event"];
const DEVICES: DeviceId[] = ["desktop", "tablet", "mobile"];
const TONES = new Set<string>([...INSPIRE_TONES.map((tone) => tone.id), "original", "custom"]);
const GEOMETRIES = new Set<string>(INSPIRE_GEOMETRIES.map((item) => item.id));
const FONTS = new Set<string>(INSPIRE_FONTS.map((item) => item.id));
const ADD_KINDS = new Set<string>(INSPIRE_ADD_SECTIONS.map((item) => item.id));
const ELEMENT_TARGETS = new Set(["hero-title", "hero-lead", "cta"]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = "", max = 400000): string {
  if (typeof value !== "string") return fallback;
  return value.length > max ? value.slice(0, max) : value;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function asBoolean(value: unknown, fallback = false): boolean {
  return typeof value === "boolean" ? value : fallback;
}

function sanitizeStringArray(value: unknown, max = 200): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string").slice(0, max).map((item) => item.slice(0, 200));
}

function sanitizeSpec(value: unknown): DesignSpec | null {
  if (!isRecord(value)) return null;
  const style = STYLE_IDS.includes(value.style as StyleId) ? (value.style as StyleId) : null;
  const category = CATEGORY_IDS.includes(value.category as CategoryId) ? (value.category as CategoryId) : null;
  if (!style || !category) return null;
  const primary = normalizeHex(asString(value.primary)) ?? "#6366f1";
  const accent = normalizeHex(asString(value.accent)) ?? "#f59e0b";
  const heroScale = value.heroScale === 2 || value.heroScale === 3 ? value.heroScale : 1;
  return {
    style,
    category,
    primary,
    accent,
    paletteId: asString(value.paletteId, "indigo", 60),
    reference: typeof value.reference === "string" ? value.reference.slice(0, 2000) : undefined,
    brandName: asString(value.brandName, "Brand", 80),
    sections: Array.isArray(value.sections) ? (value.sections.filter((item): item is string => typeof item === "string").slice(0, 30) as DesignSpec["sections"]) : [],
    seed: Math.round(asNumber(value.seed, 1)),
    heroScale,
    radius: (value.radius === "sharp" || value.radius === "round" ? value.radius : "soft") as DesignSpec["radius"],
    fontMood: (value.fontMood === "editorial" || value.fontMood === "tech" || value.fontMood === "friendly" ? value.fontMood : "modern") as DesignSpec["fontMood"],
    headline: typeof value.headline === "string" ? value.headline.slice(0, 200) : undefined,
    notes: typeof value.notes === "string" ? value.notes.slice(0, 500) : undefined,
  };
}

function sanitizeTweaks(value: unknown): InspireTweaks | undefined {
  if (!isRecord(value)) return undefined;
  const next: InspireTweaks = {};
  const scale = (v: unknown) => (v === "sm" || v === "lg" || v === "xl" ? v : undefined);
  const textScale = scale(value.textScale);
  if (textScale) next.textScale = textScale;
  const headingScale = scale(value.headingScale);
  if (headingScale) next.headingScale = headingScale;
  if (value.density === "compact" || value.density === "roomy") next.density = value.density;
  if (value.container === "narrow" || value.container === "wide") next.container = value.container;
  if (typeof value.uppercaseHeadings === "boolean") next.uppercaseHeadings = value.uppercaseHeadings;
  if (value.headingWeight === "light" || value.headingWeight === "bold" || value.headingWeight === "black") next.headingWeight = value.headingWeight;
  if (value.headingAlign === "left" || value.headingAlign === "center" || value.headingAlign === "right") next.headingAlign = value.headingAlign;
  if (value.tracking === "tight" || value.tracking === "wide") next.tracking = value.tracking;
  if (value.buttons === "pill" || value.buttons === "square" || value.buttons === "outline" || value.buttons === "big" || value.buttons === "small") next.buttons = value.buttons;
  if (value.theme === "dark" || value.theme === "light") next.theme = value.theme;
  if (value.shadow === "none" || value.shadow === "soft" || value.shadow === "hard") next.shadow = value.shadow;
  if (value.motion === "none") next.motion = value.motion;
  return Object.keys(next).length > 0 ? next : undefined;
}

function sanitizeInspireState(value: unknown): InspireState | null {
  if (!isRecord(value)) return null;
  const baseHtml = asString(value.baseHtml, "", INSPIRE_MAX_CHARS + 1);
  if (!baseHtml || baseHtml.length > INSPIRE_MAX_CHARS) return null;
  const tone = TONES.has(String(value.tone)) ? (value.tone as InspireToneId) : "original";
  const geometry = GEOMETRIES.has(String(value.geometry)) ? (value.geometry as InspireGeometryId) : "original";
  const font = FONTS.has(String(value.font)) ? (value.font as InspireFontId) : "original";
  const contentLang: InspireContentLang = value.contentLang === "en" ? "en" : "id";
  const addedSections: InspireAddedSection[] = Array.isArray(value.addedSections)
    ? value.addedSections
        .filter((item): item is Record<string, unknown> => isRecord(item) && ADD_KINDS.has(String(item.kind)))
        .slice(0, 30)
        .map((item, index) => ({
          id: asString(item.id, `restored-${index}`, 80),
          kind: item.kind as InspireAddKind,
        }))
    : [];
  const textEdits: InspireTextEdit[] = Array.isArray(value.textEdits)
    ? value.textEdits
        .filter((item): item is Record<string, unknown> => isRecord(item) && typeof item.from === "string" && typeof item.to === "string")
        .slice(0, 400)
        .map((item) => ({
          from: asString(item.from, "", 800),
          to: asString(item.to, "", 1600),
          ...(item.partial === true ? { partial: true } : {}),
        }))
    : [];
  const elementEdits: InspireElementEdit[] = Array.isArray(value.elementEdits)
    ? value.elementEdits
        .filter((item): item is Record<string, unknown> => isRecord(item) && ELEMENT_TARGETS.has(String(item.target)) && typeof item.text === "string")
        .slice(0, 3)
        .map((item) => ({ target: item.target as InspireElementEdit["target"], text: asString(item.text, "", 400) }))
    : [];
  const sectionClones: InspireBlockClone[] = Array.isArray(value.sectionClones)
    ? value.sectionClones
        .filter((item): item is Record<string, unknown> => isRecord(item) && typeof item.id === "string" && typeof item.sourceKey === "string")
        .slice(0, 20)
        .map((item) => ({ id: asString(item.id, "", 80), sourceKey: asString(item.sourceKey, "", 80) }))
        .filter((item) => item.id && item.sourceKey)
    : [];
  const elementStyles: InspireElementStyle[] = Array.isArray(value.elementStyles)
    ? value.elementStyles
        .filter(isRecord)
        .slice(0, 120)
        .map((item) =>
          sanitizeElementStyleEdit({
            selector: String(item.selector ?? ""),
            tag: String(item.tag ?? ""),
            label: String(item.label ?? ""),
            color: item.color as string | undefined,
            background: item.background as string | undefined,
            fontSize: item.fontSize as string | undefined,
            fontWeight: item.fontWeight as string | undefined,
            textAlign: item.textAlign as InspireElementStyle["textAlign"],
          }),
        )
        .filter((item): item is InspireElementStyle => item !== null)
    : [];
  const imageEdits: InspireImageEdit[] = Array.isArray(value.imageEdits)
    ? value.imageEdits
        .filter(isRecord)
        .slice(0, 60)
        .map((item) =>
          sanitizeImageEdit({
            selector: String(item.selector ?? ""),
            tag: "img",
            src: String(item.src ?? ""),
            alt: item.alt as string | undefined,
          }),
        )
        .filter((item): item is InspireImageEdit => item !== null)
    : [];
  const state: InspireState = {
    sourceId: asString(value.sourceId, "restored-source", 100) || "restored-source",
    sourceName: typeof value.sourceName === "string" ? value.sourceName.slice(0, 160) : undefined,
    baseHtml,
    tone,
    customPrimary: normalizeHex(asString(value.customPrimary)) ?? "#6366f1",
    customAccent: normalizeHex(asString(value.customAccent)) ?? "#f59e0b",
    geometry,
    font,
    hiddenSections: sanitizeStringArray(value.hiddenSections, 80),
    addedSections,
    contentLang,
    textEdits,
  };
  if (elementEdits.length > 0) state.elementEdits = elementEdits;
  const tweaks = sanitizeTweaks(value.tweaks);
  if (tweaks) state.tweaks = tweaks;
  const blockOrder = sanitizeStringArray(value.blockOrder, 120);
  if (blockOrder.length > 0) state.blockOrder = blockOrder;
  if (sectionClones.length > 0) state.sectionClones = sectionClones;
  if (elementStyles.length > 0) state.elementStyles = elementStyles;
  if (imageEdits.length > 0) state.imageEdits = imageEdits;
  return state;
}

function sanitizeVersion(value: unknown, index: number): DesignVersion | null {
  if (!isRecord(value)) return null;
  const html = asString(value.html, "", 2_000_000);
  if (!html) return null;
  const inspire = value.inspire !== undefined ? sanitizeInspireState(value.inspire) : null;
  return {
    id: asString(value.id, `restored-${index}`, 100) || `restored-${index}`,
    engine: (value.engine === "ai" ? "ai" : "local") as Engine,
    spec: sanitizeSpec(value.spec),
    html,
    jsx: typeof value.jsx === "string" ? value.jsx.slice(0, 2_000_000) : undefined,
    title: asString(value.title, "Desain", 200) || "Desain",
    summary: asString(value.summary, "", 600),
    prompt: asString(value.prompt, "", 4000),
    createdAt: Math.max(0, Math.round(asNumber(value.createdAt, Date.now()))),
    ...(inspire ? { inspire } : {}),
  };
}

function sanitizeSavedDesign(value: unknown, index: number): SavedDesign | null {
  if (!isRecord(value)) return null;
  const html = asString(value.html, "", 2_000_000);
  if (!html) return null;
  const inspire = value.inspire !== undefined ? sanitizeInspireState(value.inspire) : null;
  return {
    id: asString(value.id, `restored-gallery-${index}`, 100) || `restored-gallery-${index}`,
    title: asString(value.title, "Desain", 200) || "Desain",
    prompt: asString(value.prompt, "", 4000),
    html,
    jsx: typeof value.jsx === "string" ? value.jsx.slice(0, 2_000_000) : undefined,
    spec: sanitizeSpec(value.spec),
    engine: (value.engine === "ai" ? "ai" : "local") as Engine,
    style: value.style === null || value.style === undefined ? null : STYLE_IDS.includes(value.style as StyleId) ? (value.style as StyleId) : null,
    category: value.category === null || value.category === undefined ? null : CATEGORY_IDS.includes(value.category as CategoryId) ? (value.category as CategoryId) : null,
    createdAt: Math.max(0, Math.round(asNumber(value.createdAt, Date.now()))),
    ...(inspire ? { inspire } : {}),
  };
}

function sanitizeInputs(value: unknown): DesignInputs {
  const record = isRecord(value) ? value : {};
  return {
    prompt: asString(record.prompt, "", 8000),
    style: STYLE_IDS.includes(record.style as StyleId) ? (record.style as StyleId) : "minimalist",
    category: CATEGORY_IDS.includes(record.category as CategoryId) ? (record.category as CategoryId) : "saas",
    paletteId: asString(record.paletteId, "indigo", 60),
    customColor: normalizeHex(asString(record.customColor)) ?? "#6366f1",
    reference: asString(record.reference, "", 2000),
  };
}

function sanitizeChat(value: unknown): ChatMessage[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> => isRecord(item) && (item.role === "user" || item.role === "assistant") && typeof item.text === "string")
    .slice(-MAX_BACKUP_CHAT)
    .map((item, index) => ({
      id: asString(item.id, `restored-msg-${index}`, 100) || `restored-msg-${index}`,
      role: item.role as ChatMessage["role"],
      text: asString(item.text, "", 6000),
      createdAt: Math.max(0, Math.round(asNumber(item.createdAt, Date.now()))),
    }));
}

export function createWorkspaceBackup(snapshot: WorkspaceSnapshot): WorkspaceBackup {
  return {
    app: BACKUP_APP,
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    workspace: snapshot,
  };
}

export function parseWorkspaceBackup(raw: string): BackupParseResult {
  if (typeof raw !== "string" || raw.trim().length === 0) {
    return { ok: false, error: "File backup kosong." };
  }
  if (raw.length > MAX_BACKUP_BYTES) {
    return { ok: false, error: "Ukuran file backup terlalu besar (maks. 12 MB)." };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: "File bukan JSON yang valid." };
  }
  if (!isRecord(parsed)) return { ok: false, error: "Format backup tidak dikenali." };
  if (parsed.app !== BACKUP_APP) {
    return { ok: false, error: "File ini bukan backup DevInspo UI." };
  }
  if (parsed.version !== BACKUP_VERSION) {
    return { ok: false, error: `Versi backup (${String(parsed.version)}) tidak didukung.` };
  }
  if (!isRecord(parsed.workspace)) return { ok: false, error: "Data workspace tidak ditemukan di file backup." };
  const ws = parsed.workspace;

  const versions = Array.isArray(ws.versions)
    ? ws.versions
        .map((item, index) => sanitizeVersion(item, index))
        .filter((item): item is DesignVersion => item !== null)
        .slice(-MAX_BACKUP_VERSIONS)
    : [];
  const gallery = Array.isArray(ws.gallery)
    ? ws.gallery
        .map((item, index) => sanitizeSavedDesign(item, index))
        .filter((item): item is SavedDesign => item !== null)
        .slice(0, MAX_BACKUP_GALLERY)
    : [];
  const chat = sanitizeChat(ws.chat);
  const inputs = sanitizeInputs(ws.inputs);
  const locksRecord = isRecord(ws.locks) ? ws.locks : {};
  const rawIndex = Math.round(asNumber(ws.currentIndex, -1));
  const currentIndex = versions.length > 0 ? Math.min(versions.length - 1, Math.max(0, rawIndex)) : -1;

  const workspace: WorkspaceSnapshot = {
    inputs,
    locks: {
      style: asBoolean(locksRecord.style),
      category: asBoolean(locksRecord.category),
      palette: asBoolean(locksRecord.palette),
    },
    versions,
    currentIndex,
    chat,
    gallery,
    device: DEVICES.includes(ws.device as DeviceId) ? (ws.device as DeviceId) : "desktop",
    format: ws.format === "jsx" ? "jsx" : "html",
    panelMode: ws.panelMode === "inspire" ? "inspire" : "prompt",
  };

  return {
    ok: true,
    backup: {
      app: BACKUP_APP,
      version: BACKUP_VERSION,
      exportedAt: Math.max(0, Math.round(asNumber(parsed.exportedAt, Date.now()))),
      workspace,
    },
    counts: { versions: versions.length, gallery: gallery.length, chat: chat.length },
  };
}

export function backupFileName(date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  const stamp = `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`;
  return `devinspo-backup-${stamp}.json`;
}
