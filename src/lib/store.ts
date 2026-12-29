"use client";

import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import { ApiError, metaFromHeaders, type ApiRequest, type StreamMeta } from "./ai-types";
import { normalizeHex } from "./colors";
import {
  addInspireTextEdit,
  analyzeInspireSource,
  applyInspireInstruction,
  buildInspireSpec,
  detectInspireBlocks,
  effectiveInspireColors,
  inspireHtmlToJsx,
  normalizeInspireSource,
  renderInspireHtml,
  replaceTextNode,
  stripInspireOverrides,
} from "./inspire";
import {
  INSPIRE_ADD_SECTIONS,
  INSPIRE_FONTS,
  INSPIRE_GEOMETRIES,
  INSPIRE_SECTION_LABELS,
  INSPIRE_TONES,
  type InspireAddKind,
  type InspireFontId,
  type InspireGeometryId,
  type InspireState,
  type InspireToneId,
} from "./inspire-types";
import { summaryForSpec, titleForSpec } from "./labels";
import { parsePrompt } from "./parser";
import { extractCode, isCompleteCode } from "./prompt";
import type {
  CategoryId,
  ChatMessage,
  DesignInputs,
  DesignSpec,
  DesignVersion,
  DeviceId,
  Engine,
  GeneratorConfig,
  OutputFormat,
  SavedDesign,
  StyleId,
} from "./types";

const STORAGE_KEY = "devinspo-ui-workspace-v1";
export const MAX_VERSIONS = 8;
export const MAX_GALLERY = 12;

export type ToastKind = "success" | "error" | "info";

export interface Toast {
  id: number;
  text: string;
  kind: ToastKind;
}

export type RightTab = "preview" | "code";
export type MobileView = "prompt" | "result";
export type DrawerId = "history" | "gallery";
export type GeneratingKind = "generate" | "refine" | "convert";
export type PanelMode = "prompt" | "inspire";
export type InspirePatch = Partial<
  Pick<
    InspireState,
    | "tone"
    | "customPrimary"
    | "customAccent"
    | "geometry"
    | "font"
    | "hiddenSections"
    | "addedSections"
    | "textEdits"
    | "elementEdits"
    | "tweaks"
  >
>;

export const DEFAULT_INPUTS: DesignInputs = {
  prompt: "",
  style: "minimalist",
  category: "saas",
  paletteId: "indigo",
  customColor: "#6366f1",
  reference: "",
};

interface LockState {
  style: boolean;
  category: boolean;
  palette: boolean;
}

interface WorkspaceState {
  // persisted
  inputs: DesignInputs;
  locks: LockState;
  versions: DesignVersion[];
  currentIndex: number;
  chat: ChatMessage[];
  gallery: SavedDesign[];
  device: DeviceId;
  format: OutputFormat;
  panelMode: PanelMode;

  // ephemeral
  inspireDraft: string;
  rightTab: RightTab;
  mobileView: MobileView;
  drawer: DrawerId | null;
  generating: boolean;
  generatingKind: GeneratingKind | null;
  streamText: string;
  streamFormat: OutputFormat;
  convertingJsxFor: string | null;
  jsxErrorFor: string | null;
  engineInfo: GeneratorConfig | null;
  hydrated: boolean;
  toast: Toast | null;

  // input actions
  setPrompt: (value: string) => void;
  setReference: (value: string) => void;
  setStyle: (style: StyleId) => void;
  setCategory: (category: CategoryId) => void;
  setPalette: (paletteId: string) => void;
  setCustomColor: (hex: string) => void;
  applyExample: (prompt: string) => void;
  resetInputs: () => void;

  // ui actions
  setDevice: (device: DeviceId) => void;
  setFormat: (format: OutputFormat) => void;
  setRightTab: (tab: RightTab) => void;
  setMobileView: (view: MobileView) => void;
  openDrawer: (drawer: DrawerId | null) => void;
  showToast: (text: string, kind?: ToastKind) => void;
  dismissToast: () => void;
  setEngineInfo: (info: GeneratorConfig) => void;
  refreshConfig: () => Promise<void>;
  setPanelMode: (mode: PanelMode) => void;
  setInspireDraft: (value: string) => void;

  // generation actions
  generate: () => Promise<void>;
  refine: (instruction: string) => Promise<void>;

  // Mode Inspirasi actions
  importInspire: (raw: string, sourceName?: string) => boolean;
  startInspireFromCurrent: () => boolean;
  updateInspire: (patch: InspirePatch, summary: string) => void;
  setInspireTone: (tone: InspireToneId) => void;
  setInspireCustomColors: (primary: string, accent: string) => void;
  setInspireGeometry: (geometry: InspireGeometryId) => void;
  setInspireFont: (font: InspireFontId) => void;
  toggleInspireSection: (key: string) => void;
  addInspireSection: (kind: InspireAddKind) => void;
  removeInspireSection: (id: string) => void;
  updatePreviewText: (from: string, to: string) => void;
  clearInspireTextEdits: () => void;
  undo: () => void;
  redo: () => void;
  restoreVersion: (index: number) => void;
  ensureJsx: (force?: boolean) => Promise<void>;
  saveCurrent: () => void;
  openGalleryItem: (id: string) => void;
  deleteGalleryItem: (id: string) => void;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function makeId(prefix = "v"): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return `${prefix}_${crypto.randomUUID()}`;
    }
  } catch {
    // fall through to Math.random based id
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

function toMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err);
}

function syncInputs(inputs: DesignInputs, spec: DesignSpec): DesignInputs {
  const isCustom = spec.paletteId === "custom";
  return {
    ...inputs,
    style: spec.style,
    category: spec.category,
    paletteId: spec.paletteId,
    customColor: isCustom ? spec.primary : inputs.customColor,
  };
}

interface ConfigResponse {
  engine?: string;
  configured?: boolean;
  available?: boolean;
  unlocked?: boolean;
  provider?: string | null;
  model?: string | null;
  providers?: { label: string; model: string }[];
  quota?: GeneratorConfig["quota"];
  quotaExhausted?: boolean;
  reason?: string | null;
  expiresAt?: number | null;
}

function configFromResponse(data: ConfigResponse): GeneratorConfig {
  return {
    engine: data.engine === "ai" && data.unlocked ? "ai" : "local",
    provider: data.unlocked ? (data.provider ?? null) : null,
    model: data.unlocked ? (data.model ?? null) : null,
    configured: Boolean(data.configured),
    available: Boolean(data.available),
    unlocked: Boolean(data.unlocked),
    providers: data.unlocked ? (data.providers ?? []) : [],
    quota: data.unlocked ? (data.quota ?? null) : null,
    quotaExhausted: Boolean(data.quotaExhausted),
    reason: data.reason ?? null,
    expiresAt: data.expiresAt ?? null,
  };
}

function aiReasonMessage(reason: string | null): string | null {
  switch (reason) {
    case "locked":
      return "Mode AI terkunci — desain dibuat dengan mesin lokal. Buka Mode AI lewat badge di kanan atas.";
    case "quota":
      return "Kuota AI hari ini sudah habis — desain dibuat dengan mesin lokal.";
    case "unavailable":
      return "Layanan AI sedang tidak tersedia — desain dibuat dengan mesin lokal.";
    case "failed":
      return "Mesin AI gagal merespons — desain dibuat dengan mesin lokal.";
    default:
      return null;
  }
}

/* ------------------------------------------------------------------ */
/* Streaming client                                                    */
/* ------------------------------------------------------------------ */

interface StreamResult {
  meta: StreamMeta;
  text: string;
}

async function fetchCode(payload: ApiRequest, onChunk?: (acc: string) => void): Promise<StreamResult> {
  let res: Response;
  try {
    res = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error("Tidak bisa terhubung ke server generator. Periksa koneksi lalu coba lagi.");
  }
  if (!res.ok) {
    let message = `Permintaan gagal (HTTP ${res.status}).`;
    let code: string | null = null;
    try {
      const data = (await res.json()) as { error?: string; code?: string };
      if (data?.error) message = data.error;
      if (typeof data?.code === "string") code = data.code;
    } catch {
      // response was not JSON
    }
    throw new ApiError(message, res.status, code);
  }
  const meta = metaFromHeaders(res.headers);
  let text = "";
  if (!res.body) {
    text = await res.text();
    onChunk?.(text);
    return { meta, text };
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      text += decoder.decode(value, { stream: true });
      onChunk?.(text);
    }
    text += decoder.decode();
    onChunk?.(text);
  } catch {
    throw new Error("Koneksi streaming terputus sebelum kode selesai diterima.");
  }
  return { meta, text };
}

/* ------------------------------------------------------------------ */
/* Safe localStorage                                                   */
/* ------------------------------------------------------------------ */

const memoryFallback = new Map<string, string>();

const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return localStorage.getItem(name) ?? memoryFallback.get(name) ?? null;
    } catch {
      return memoryFallback.get(name) ?? null;
    }
  },
  setItem: (name, value) => {
    try {
      localStorage.setItem(name, value);
      memoryFallback.delete(name);
    } catch {
      // Quota exceeded or storage blocked: keep the session working in memory.
      memoryFallback.set(name, value);
    }
  },
  removeItem: (name) => {
    try {
      localStorage.removeItem(name);
    } catch {
      // ignore
    }
    memoryFallback.delete(name);
  },
};

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

export const useWorkspace = create<WorkspaceState>()(
  persist(
    (set, get) => {
      const toast = (text: string, kind: ToastKind = "info") => {
        const id = Date.now() + Math.random();
        set({ toast: { id, text, kind } });
        setTimeout(() => {
          const current = get().toast;
          if (current && current.id === id) set({ toast: null });
        }, 3400);
      };

      const activateIndex = (index: number) => {
        const s = get();
        if (s.generating) return;
        if (index < 0 || index >= s.versions.length || index === s.currentIndex) return;
        const version = s.versions[index];
        let inputs = s.inputs;
        if (version.spec) inputs = syncInputs(inputs, version.spec);
        if (version.prompt) inputs = { ...inputs, prompt: version.prompt };
        set({
          currentIndex: index,
          inputs,
          panelMode: version.inspire ? "inspire" : "prompt",
          jsxErrorFor: null,
          convertingJsxFor: null,
          drawer: null,
          streamText: "",
          format: "html",
          rightTab: "preview",
          mobileView: "result",
        });
      };

      const makeInspireVersion = (
        baseVersion: DesignVersion,
        nextState: InspireState,
        options: { summary: string; engine?: Engine; html?: string },
      ): DesignVersion => {
        const analysis = analyzeInspireSource(nextState.baseHtml, nextState.sourceName);
        const colors = effectiveInspireColors(nextState, analysis);
        return {
          id: makeId(),
          engine: options.engine ?? "local",
          spec: buildInspireSpec(analysis, { state: nextState, title: baseVersion.title, colors }),
          html: options.html ?? renderInspireHtml(nextState),
          jsx: undefined,
          title: baseVersion.title,
          summary: options.summary,
          prompt: baseVersion.prompt,
          createdAt: Date.now(),
          inspire: nextState,
        };
      };

      const pushInspireVersion = (version: DesignVersion, extra?: { toastText?: string }): void => {
        const latest = get();
        const base = latest.versions.slice(0, latest.currentIndex + 1);
        const versions = [...base, version].slice(-MAX_VERSIONS);
        set({
          versions,
          currentIndex: versions.length - 1,
          streamText: "",
          convertingJsxFor: null,
          jsxErrorFor: null,
        });
        if (extra?.toastText) toast(extra.toastText, "success");
      };

      const applyInspirePatch = (patch: InspirePatch, summary: string): void => {
        const s = get();
        if (s.generating) return;
        const current = s.versions[s.currentIndex];
        if (!current?.inspire) return;
        const nextState: InspireState = { ...current.inspire, ...patch };
        const html = renderInspireHtml(nextState);
        if (html === current.html) return;
        pushInspireVersion(makeInspireVersion(current, nextState, { summary, html }));
      };

      return {
        inputs: DEFAULT_INPUTS,
        locks: { style: false, category: false, palette: false },
        versions: [],
        currentIndex: -1,
        chat: [],
        gallery: [],
        device: "desktop",
        format: "html",
        panelMode: "prompt",

        inspireDraft: "",
        rightTab: "preview",
        mobileView: "result",
        drawer: null,
        generating: false,
        generatingKind: null,
        streamText: "",
        streamFormat: "html",
        convertingJsxFor: null,
        jsxErrorFor: null,
        engineInfo: null,
        hydrated: false,
        toast: null,

        /* ---------------- inputs ---------------- */

        setPrompt: (value) => set((s) => ({ inputs: { ...s.inputs, prompt: value }, locks: { style: false, category: false, palette: false } })),
        setReference: (value) =>
          set((s) => ({ inputs: { ...s.inputs, reference: value }, locks: { style: false, category: false, palette: false } })),
        setStyle: (style) => set((s) => ({ inputs: { ...s.inputs, style }, locks: { ...s.locks, style: true } })),
        setCategory: (category) => set((s) => ({ inputs: { ...s.inputs, category }, locks: { ...s.locks, category: true } })),
        setPalette: (paletteId) =>
          set((s) => ({ inputs: { ...s.inputs, paletteId }, locks: { ...s.locks, palette: true } })),
        setCustomColor: (hex) => {
          const normalized = normalizeHex(hex);
          if (!normalized) return;
          set((s) => ({
            inputs: { ...s.inputs, paletteId: "custom", customColor: normalized },
            locks: { ...s.locks, palette: true },
          }));
        },
        applyExample: (prompt) =>
          set((s) => ({
            inputs: { ...s.inputs, prompt },
            locks: { style: false, category: false, palette: false },
          })),
        resetInputs: () =>
          set({ inputs: DEFAULT_INPUTS, locks: { style: false, category: false, palette: false } }),

        /* ---------------- ui ---------------- */

        setDevice: (device) => set({ device }),
        setFormat: (format) => set({ format }),
        setPanelMode: (panelMode) => set({ panelMode }),
        setInspireDraft: (inspireDraft) => set({ inspireDraft }),
        setRightTab: (rightTab) => set({ rightTab }),
        setMobileView: (mobileView) => set({ mobileView }),
        openDrawer: (drawer) => set({ drawer }),
        showToast: toast,
        dismissToast: () => set({ toast: null }),
        setEngineInfo: (engineInfo) => set({ engineInfo }),
        refreshConfig: async () => {
          try {
            const res = await fetch("/api/config", { cache: "no-store" });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            const data = (await res.json()) as ConfigResponse;
            set({ engineInfo: configFromResponse(data) });
          } catch {
            set((state) => ({
              engineInfo: state.engineInfo ?? {
                engine: "local",
                provider: null,
                model: null,
                configured: false,
                available: false,
                unlocked: false,
                reason: "unavailable",
              },
            }));
          }
        },

        /* ---------------- Mode Inspirasi ---------------- */

        importInspire: (raw, sourceName) => {
          const s = get();
          if (s.generating) return false;
          const normalized = normalizeInspireSource(raw, sourceName);
          if (!normalized.ok) {
            toast(normalized.error, "error");
            return false;
          }
          const analysis = analyzeInspireSource(normalized.html, normalized.name);
          const state: InspireState = {
            sourceId: makeId("src"),
            sourceName: normalized.name,
            baseHtml: normalized.html,
            tone: "original",
            customPrimary: analysis.primary,
            customAccent: analysis.accent,
            geometry: "original",
            font: "original",
            hiddenSections: [],
            addedSections: [],
            textEdits: [],
          };
          const primary = effectiveInspireColors(state, analysis).primary;
          const spec = buildInspireSpec(analysis, { state, title: analysis.title, colors: { primary, accent: analysis.accent } });
          const version: DesignVersion = {
            id: makeId(),
            engine: "local",
            spec,
            html: renderInspireHtml(state),
            jsx: undefined,
            title: analysis.title,
            summary: "Diimpor lewat Mode Inspirasi",
            prompt: `Mode Inspirasi: ${normalized.name}`,
            createdAt: Date.now(),
            inspire: state,
          };
          const base = s.versions.slice(0, s.currentIndex + 1);
          const versions = [...base, version].slice(-MAX_VERSIONS);
          set({
            versions,
            currentIndex: versions.length - 1,
            panelMode: "inspire",
            inspireDraft: "",
            chat: [],
            format: "html",
            rightTab: "preview",
            mobileView: "result",
            drawer: null,
            generating: false,
            generatingKind: null,
            streamText: "",
            convertingJsxFor: null,
            jsxErrorFor: null,
          });
          toast("Kode berhasil dimuat ke kanvas Mode Inspirasi.", "success");
          return true;
        },

        startInspireFromCurrent: () => {
          const s = get();
          if (s.generating) return false;
          const current = s.versions[s.currentIndex];
          if (!current) {
            toast("Belum ada desain aktif untuk diedit.", "info");
            return false;
          }
          if (current.inspire) {
            set({ panelMode: "inspire", mobileView: "prompt" });
            return true;
          }
          const cleaned = stripInspireOverrides(current.html);
          const analysis = analyzeInspireSource(cleaned, `${current.title}.html`);
          const state: InspireState = {
            sourceId: makeId("src"),
            sourceName: `${current.title}.html`,
            baseHtml: cleaned,
            tone: "original",
            customPrimary: analysis.primary,
            customAccent: analysis.accent,
            geometry: "original",
            font: "original",
            hiddenSections: [],
            addedSections: [],
            textEdits: [],
          };
          const spec = buildInspireSpec(analysis, { state, title: current.title });
          const version: DesignVersion = {
            id: makeId(),
            engine: "local",
            spec,
            html: renderInspireHtml(state),
            jsx: undefined,
            title: current.title,
            summary: "Diedit di Mode Inspirasi",
            prompt: current.prompt,
            createdAt: Date.now(),
            inspire: state,
          };
          const base = s.versions.slice(0, s.currentIndex + 1);
          const versions = [...base, version].slice(-MAX_VERSIONS);
          set({
            versions,
            currentIndex: versions.length - 1,
            panelMode: "inspire",
            chat: [],
            format: "html",
            rightTab: "preview",
            convertingJsxFor: null,
            jsxErrorFor: null,
            drawer: null,
          });
          toast("Desain aktif dibuka di Mode Inspirasi.", "success");
          return true;
        },

        updateInspire: (patch, summary) => applyInspirePatch(patch, summary),

        setInspireTone: (tone) => {
          const label = INSPIRE_TONES.find((item) => item.id === tone)?.name ?? tone;
          applyInspirePatch({ tone }, `Tone warna: ${label}`);
        },

        setInspireCustomColors: (primary, accent) => {
          const p = normalizeHex(primary);
          const a = normalizeHex(accent);
          if (!p || !a) return;
          applyInspirePatch(
            { tone: "custom", customPrimary: p, customAccent: a },
            `Warna kustom ${p.toUpperCase()} / ${a.toUpperCase()}`,
          );
        },

        setInspireGeometry: (geometry) => {
          const label = INSPIRE_GEOMETRIES.find((item) => item.id === geometry)?.name ?? geometry;
          applyInspirePatch({ geometry }, `Bentuk sudut: ${label}`);
        },

        setInspireFont: (font) => {
          const label = INSPIRE_FONTS.find((item) => item.id === font)?.name ?? font;
          applyInspirePatch({ font }, `Tipografi: ${label}`);
        },

        toggleInspireSection: (key) => {
          const s = get();
          const current = s.versions[s.currentIndex];
          if (!current?.inspire) return;
          const hidden = new Set(current.inspire.hiddenSections);
          const hiding = !hidden.has(key);
          if (hiding) hidden.add(key);
          else hidden.delete(key);
          const block = detectInspireBlocks(current.inspire.baseHtml).find((item) => item.key === key);
          const label = block ? INSPIRE_SECTION_LABELS[block.kind] : "Bagian";
          applyInspirePatch(
            { hiddenSections: [...hidden] },
            hiding ? `Sembunyikan bagian ${label}` : `Tampilkan bagian ${label}`,
          );
        },

        addInspireSection: (kind) => {
          const s = get();
          const current = s.versions[s.currentIndex];
          if (!current?.inspire) return;
          const meta = INSPIRE_ADD_SECTIONS.find((item) => item.id === kind);
          if (!meta) return;
          const id = makeId("sec");
          applyInspirePatch(
            { addedSections: [...current.inspire.addedSections, { id, kind }] },
            `Tambah bagian ${meta.label}`,
          );
        },

        removeInspireSection: (id) => {
          const s = get();
          const current = s.versions[s.currentIndex];
          if (!current?.inspire) return;
          const target = current.inspire.addedSections.find((item) => item.id === id);
          if (!target) return;
          const meta = INSPIRE_ADD_SECTIONS.find((item) => item.id === target.kind);
          applyInspirePatch(
            { addedSections: current.inspire.addedSections.filter((item) => item.id !== id) },
            `Hapus bagian ${meta?.label ?? target.kind}`,
          );
        },

        updatePreviewText: (from, to) => {
          const s = get();
          if (s.generating) return;
          const current = s.versions[s.currentIndex];
          if (!current) return;
          const source = from.replace(/\s+/g, " ").trim();
          const target = to.replace(/\s+/g, " ").trim();
          if (!source || source === target) return;
          const changeLabel = target
            ? `“${source.slice(0, 28)}” → “${target.slice(0, 28)}”`
            : `“${source.slice(0, 28)}” dihapus`;

          if (current.inspire) {
            const edits = addInspireTextEdit(current.inspire.textEdits, source, target);
            if (edits === current.inspire.textEdits) return;
            const nextState: InspireState = { ...current.inspire, textEdits: edits };
            const html = renderInspireHtml(nextState);
            if (html === current.html) {
              toast("Teks tidak ditemukan di kode sumber.", "info");
              return;
            }
            pushInspireVersion(
              makeInspireVersion(current, nextState, { summary: `Edit teks: ${changeLabel}`, html }),
              { toastText: "Teks diperbarui." },
            );
            return;
          }

          const result = replaceTextNode(current.html, source, target);
          if (result.count === 0) {
            toast("Teks tidak ditemukan di kode sumber.", "info");
            return;
          }
          const version: DesignVersion = {
            ...current,
            id: makeId(),
            html: result.html,
            jsx: undefined,
            summary: `Edit teks: ${changeLabel}`,
            createdAt: Date.now(),
            inspire: undefined,
          };
          const latest = get();
          const base = latest.versions.slice(0, latest.currentIndex + 1);
          const versions = [...base, version].slice(-MAX_VERSIONS);
          set({
            versions,
            currentIndex: versions.length - 1,
            streamText: "",
            convertingJsxFor: null,
            jsxErrorFor: null,
          });
          toast("Teks diperbarui.", "success");
        },

        clearInspireTextEdits: () => {
          applyInspirePatch({ textEdits: [], elementEdits: undefined }, "Reset edit teks");
        },

        /* ---------------- generate ---------------- */

        generate: async () => {
          const s = get();
          if (s.generating) return;
          const inputs: DesignInputs = { ...s.inputs, prompt: s.inputs.prompt.trim(), reference: s.inputs.reference.trim() };
          if (!inputs.prompt) {
            toast("Tulis deskripsi desain terlebih dahulu, lalu klik Generate Design.", "info");
            set({ mobileView: "prompt" });
            return;
          }
          const locked = { style: s.locks.style, category: s.locks.category, palette: s.locks.palette };
          set({
            generating: true,
            generatingKind: "generate",
            streamText: "",
            streamFormat: "html",
            toast: null,
            drawer: null,
          });

          try {
            const onChunk = (acc: string) => set({ streamText: acc });
            let result: StreamResult;
            try {
              result = await fetchCode({ mode: "generate", engine: "auto", inputs, locked }, onChunk);
            } catch (err) {
              if (err instanceof ApiError && err.status >= 400 && err.status < 500) throw err;
              // The AI stream may have died mid-flight: rebuild with the local engine.
              set({ streamText: "" });
              result = await fetchCode({ mode: "generate", engine: "local", inputs, locked }, onChunk);
              toast("Koneksi AI terputus — desain dibuat ulang dengan mesin lokal.", "info");
            }
            if (result.meta.engine === "ai" && !isCompleteCode(extractCode(result.text, "html"), "html")) {
              result = await fetchCode({ mode: "generate", engine: "local", inputs, locked }, (acc) =>
                set({ streamText: acc }),
              );
              toast("Respons AI tidak lengkap — desain dibuat ulang dengan mesin lokal.", "info");
            }
            const meta = result.meta;
            const code = extractCode(result.text, "html");
            if (!isCompleteCode(code, "html")) throw new Error("Kode HTML yang dihasilkan tidak lengkap.");

            const spec = meta.spec ?? parsePrompt(inputs, locked);
            const title = meta.title ?? titleForSpec(spec);
            const latest = get();
            const syncedInputs = syncInputs(latest.inputs, spec);

            // Local output is deterministic: reuse the existing version instead of stacking an identical copy.
            const duplicateIndex =
              meta.engine === "local" ? latest.versions.findIndex((v) => v.engine === "local" && v.html === code) : -1;
            if (duplicateIndex >= 0) {
              const existing = latest.versions[duplicateIndex];
              set({
                currentIndex: duplicateIndex,
                inputs: syncInputs(latest.inputs, existing.spec ?? spec),
                chat: [],
                format: "html",
                rightTab: "preview",
                mobileView: "result",
                generating: false,
                generatingKind: null,
                streamText: "",
                convertingJsxFor: null,
                jsxErrorFor: null,
              });
              toast(
                `Desain ini sudah ada di riwayat (V${duplicateIndex + 1}). Ubah prompt atau pakai Refine untuk variasi baru.`,
                "info",
              );
              return;
            }

            const version: DesignVersion = {
              id: makeId(),
              engine: meta.engine,
              spec,
              html: code,
              jsx: undefined,
              title,
              summary: summaryForSpec(spec),
              prompt: inputs.prompt,
              createdAt: Date.now(),
            };

            const base = latest.versions.slice(0, latest.currentIndex + 1);
            const versions = [...base, version].slice(-MAX_VERSIONS);
            set({
              versions,
              currentIndex: versions.length - 1,
              inputs: syncedInputs,
              chat: [],
              format: "html",
              rightTab: "preview",
              mobileView: "result",
              generating: false,
              generatingKind: null,
              streamText: "",
              convertingJsxFor: null,
              jsxErrorFor: null,
            });

            const previousInfo = get().engineInfo;
            if (meta.engine === "ai") {
              get().setEngineInfo({
                ...(previousInfo ?? { engine: "ai", provider: null, model: null }),
                engine: "ai",
                provider: meta.provider,
                model: meta.model,
                unlocked: true,
                available: true,
              });
              void get().refreshConfig();
            }
            const reasonNote = aiReasonMessage(meta.engine === "local" ? meta.aiReason : null);
            if (meta.engine === "local" && (meta.aiReason === "locked" || meta.aiReason === "quota")) {
              void get().refreshConfig();
            }
            if (reasonNote) {
              toast(reasonNote, "info");
            } else if (meta.engine === "ai") {
              toast(`Desain dibuat dengan AI${meta.provider ? ` (${meta.provider})` : ""}.`, "success");
            } else {
              toast("Desain berhasil dibuat!", "success");
            }
          } catch (err) {
            set({ generating: false, generatingKind: null, streamText: "" });
            toast(toMessage(err) || "Gagal membuat desain.", "error");
          }
        },

        /* ---------------- refine ---------------- */

        refine: async (instruction) => {
          const text = instruction.trim();
          const s = get();
          if (!text || s.generating) return;
          const current = s.versions[s.currentIndex];
          if (!current) {
            toast("Generate desain terlebih dahulu sebelum meminta revisi.", "info");
            return;
          }
          const userMessage: ChatMessage = { id: makeId("u"), role: "user", text, createdAt: Date.now() };
          set({
            chat: [...s.chat, userMessage],
            generating: true,
            generatingKind: "refine",
            streamText: "",
            streamFormat: "html",
            format: "html",
            toast: null,
            jsxErrorFor: null,
            convertingJsxFor: null,
          });

          const locked = { style: s.locks.style, category: s.locks.category, palette: s.locks.palette };
          const baseSpec = current.spec ?? parsePrompt(s.inputs, locked);

          /* ---------------- Mode Inspirasi refine ---------------- */
          if (current.inspire) {
            const inspireState = current.inspire;
            const info = get().engineInfo;
            const aiReady = Boolean(info?.unlocked && info.available && !info.quotaExhausted);
            let nextVersion: DesignVersion | null = null;
            let assistantText: string | null = null;
            let note = "";
            let shouldRefresh = false;

            if (aiReady) {
              try {
                const semanticHtml = renderInspireHtml(inspireState, { visual: false });
                const refineInputs = { ...s.inputs, prompt: current.prompt };
                const result = await fetchCode(
                  {
                    mode: "refine",
                    engine: "ai",
                    spec: baseSpec,
                    instruction: text,
                    currentCode: semanticHtml,
                    inputs: refineInputs,
                    locked,
                  },
                  (acc) => set({ streamText: acc }),
                );
                const code = extractCode(result.text, "html");
                if (isCompleteCode(code, "html")) {
                  const nextState: InspireState = {
                    ...inspireState,
                    sourceId: makeId("src"),
                    baseHtml: stripInspireOverrides(code),
                    hiddenSections: [],
                    addedSections: [],
                    textEdits: [],
                    elementEdits: undefined,
                    tweaks: undefined,
                  };
                  const html = renderInspireHtml(nextState);
                  const short = text.length > 64 ? `${text.slice(0, 61)}…` : text;
                  const reply = result.meta.reply ?? `Revisi “${short}” sudah diterapkan ke halaman.`;
                  nextVersion = makeInspireVersion(current, nextState, { summary: reply, engine: "ai", html });
                  assistantText = reply;
                  if (result.meta.engine === "ai") {
                    const previousInfo = get().engineInfo;
                    get().setEngineInfo({
                      ...(previousInfo ?? { engine: "ai", provider: null, model: null }),
                      engine: "ai",
                      provider: result.meta.provider,
                      model: result.meta.model,
                      unlocked: true,
                      available: true,
                    });
                    shouldRefresh = true;
                  }
                } else {
                  note = "Respons AI tidak lengkap — revisi diproses dengan mesin lokal.";
                }
              } catch (err) {
                if (err instanceof ApiError && err.status >= 400 && err.status < 500) {
                  if (err.code === "AI_LOCKED") {
                    note = "Mode AI terkunci — revisi diproses dengan mesin lokal.";
                    shouldRefresh = true;
                  } else if (err.code === "AI_QUOTA_EXCEEDED") {
                    note = "Kuota AI habis — revisi diproses dengan mesin lokal.";
                    shouldRefresh = true;
                  } else {
                    note = "AI sedang tidak tersedia — revisi diproses dengan mesin lokal.";
                    shouldRefresh = err.code === "AI_UNAVAILABLE" || err.code === "AI_NOT_CONFIGURED";
                  }
                } else {
                  note = "Koneksi AI terputus — revisi diproses dengan mesin lokal.";
                }
              }
            } else if (info?.quotaExhausted) {
              note = "Kuota AI habis — revisi diproses dengan mesin lokal.";
            } else if (info?.available && !info.unlocked) {
              note = "Mode AI terkunci — revisi diproses dengan mesin lokal.";
            }

            if (!nextVersion) {
              const local = applyInspireInstruction(inspireState, text);
              assistantText = local.reply;
              if (local.changed) {
                nextVersion = makeInspireVersion(current, local.state, { summary: local.reply, engine: "local" });
              }
            }

            if (nextVersion) {
              const latest = get();
              const base = latest.versions.slice(0, latest.currentIndex + 1);
              const versions = [...base, nextVersion].slice(-MAX_VERSIONS);
              set({
                versions,
                currentIndex: versions.length - 1,
                chat: [...latest.chat, { id: makeId("a"), role: "assistant", text: assistantText ?? nextVersion.summary, createdAt: Date.now() }],
                streamText: "",
                generating: false,
                generatingKind: null,
                convertingJsxFor: null,
                jsxErrorFor: null,
                mobileView: "result",
              });
              if (note) toast(note, "info");
              else if (nextVersion.engine === "ai") toast("Revisi diterapkan dengan AI.", "success");
              else toast("Revisi diterapkan.", "success");
            } else {
              const latest = get();
              set({
                chat: [
                  ...latest.chat,
                  {
                    id: makeId("a"),
                    role: "assistant",
                    text: assistantText ?? note ?? "Tidak ada perubahan yang bisa diterapkan.",
                    createdAt: Date.now(),
                  },
                ],
                streamText: "",
                generating: false,
                generatingKind: null,
              });
              if (note) toast(note, "info");
            }
            if (shouldRefresh) void get().refreshConfig();
            return;
          }

          try {
            const onChunk = (acc: string) => set({ streamText: acc });
            const refineInputs = { ...s.inputs, prompt: current.prompt };
            const localPayload = {
              mode: "refine" as const,
              engine: "local" as const,
              spec: baseSpec,
              instruction: text,
              currentCode: current.html,
              inputs: refineInputs,
              locked,
            };
            let result: StreamResult;
            try {
              result = await fetchCode(
                {
                  mode: "refine",
                  engine: "auto",
                  spec: baseSpec,
                  instruction: text,
                  currentCode: current.html,
                  inputs: refineInputs,
                  locked,
                },
                onChunk,
              );
            } catch (err) {
              if (err instanceof ApiError && err.status >= 400 && err.status < 500) throw err;
              set({ streamText: "" });
              result = await fetchCode(localPayload, onChunk);
              toast("Koneksi AI terputus — revisi diproses dengan mesin lokal.", "info");
            }

            const aiIncomplete =
              result.meta.engine === "ai" && !isCompleteCode(extractCode(result.text, "html"), "html");
            if (aiIncomplete) {
              result = await fetchCode(localPayload, onChunk);
              toast("Respons AI tidak lengkap — revisi diproses dengan mesin lokal.", "info");
            }

            const meta = result.meta;
            const reasonNote = aiReasonMessage(meta.engine === "local" ? meta.aiReason : null);
            if (reasonNote) toast(reasonNote, "info");
            if (meta.engine === "local" && (meta.aiReason === "locked" || meta.aiReason === "quota")) {
              void get().refreshConfig();
            }
            const reply = meta.reply ?? (meta.changed ? "Revisi diterapkan." : "Tidak ada perubahan spesifik yang bisa diterapkan.");
            const assistantMessage: ChatMessage = { id: makeId("a"), role: "assistant", text: reply, createdAt: Date.now() };
            const latest = get();

            if (!meta.changed) {
              set({
                chat: [...latest.chat, assistantMessage],
                generating: false,
                generatingKind: null,
                streamText: "",
              });
              return;
            }

            const code = extractCode(result.text, "html");
            if (!isCompleteCode(code, "html")) throw new Error("Kode hasil revisi tidak lengkap.");

            const newSpec = meta.spec ?? baseSpec;
            const title = meta.title ?? titleForSpec(newSpec);
            const version: DesignVersion = {
              id: makeId(),
              engine: meta.engine,
              spec: newSpec,
              html: code,
              jsx: undefined,
              title,
              summary: reply,
              prompt: current.prompt,
              createdAt: Date.now(),
            };
            const base = latest.versions.slice(0, latest.currentIndex + 1);
            const versions = [...base, version].slice(-MAX_VERSIONS);
            set({
              versions,
              currentIndex: versions.length - 1,
              chat: [...latest.chat, assistantMessage],
              inputs: syncInputs(latest.inputs, newSpec),
              streamText: "",
              generating: false,
              generatingKind: null,
              convertingJsxFor: null,
              jsxErrorFor: null,
              mobileView: "result",
            });
            if (meta.engine === "ai") {
              const previousInfo = get().engineInfo;
              get().setEngineInfo({
                ...(previousInfo ?? { engine: "ai", provider: null, model: null }),
                engine: "ai",
                provider: meta.provider,
                model: meta.model,
                unlocked: true,
                available: true,
              });
              void get().refreshConfig();
            }
          } catch (err) {
            const message = toMessage(err) || "Gagal menerapkan revisi.";
            const latest = get();
            set({
              chat: [
                ...latest.chat,
                { id: makeId("a"), role: "assistant", text: `Maaf, revisi gagal diproses: ${message}`, createdAt: Date.now() },
              ],
              generating: false,
              generatingKind: null,
              streamText: "",
            });
            toast(message, "error");
          }
        },

        /* ---------------- history ---------------- */

        undo: () => {
          const s = get();
          if (s.generating) return;
          activateIndex(s.currentIndex - 1);
        },
        redo: () => {
          const s = get();
          if (s.generating) return;
          activateIndex(s.currentIndex + 1);
        },
        restoreVersion: (index) => activateIndex(index),

        /* ---------------- JSX conversion ---------------- */

        ensureJsx: async (force = false) => {
          const s = get();
          const current = s.versions[s.currentIndex];
          if (!current || current.jsx) return;
          if (s.convertingJsxFor === current.id) return;
          if (!force && s.jsxErrorFor === current.id) return;

          const id = current.id;
          const spec = current.spec;
          set({ convertingJsxFor: id, jsxErrorFor: null });

          try {
            /* Inspirasi versions: AI conversion when unlocked, local converter as fallback. */
            if (current.inspire) {
              let jsx: string | null = null;
              const info = s.engineInfo;
              const aiReady = Boolean(info?.unlocked && info.available && !info.quotaExhausted);
              if (aiReady) {
                try {
                  const aiResult = await fetchCode({
                    mode: "convert",
                    engine: "ai",
                    format: "jsx",
                    spec: current.spec,
                    html: current.html,
                    prompt: current.prompt,
                  });
                  const candidate = extractCode(aiResult.text, "jsx");
                  if (isCompleteCode(candidate, "jsx")) jsx = candidate;
                } catch (err) {
                  if (
                    err instanceof ApiError &&
                    (err.code === "AI_LOCKED" || err.code === "AI_QUOTA_EXCEEDED" || err.code === "AI_UNAVAILABLE" || err.code === "AI_NOT_CONFIGURED")
                  ) {
                    void get().refreshConfig();
                  }
                }
              }
              if (!jsx) jsx = inspireHtmlToJsx(current.html, current.title);
              if (!isCompleteCode(jsx, "jsx")) throw new Error("Kode JSX yang dihasilkan tidak lengkap.");
              set((state) => ({
                versions: state.versions.map((v) => (v.id === id ? { ...v, jsx } : v)),
                convertingJsxFor: null,
              }));
              return;
            }

            const primaryEngine: Engine = current.engine === "ai" ? "ai" : "local";
            const localPayload = {
              mode: "convert" as const,
              engine: "local" as const,
              format: "jsx" as const,
              spec,
              prompt: current.prompt,
            };
            let result: StreamResult;
            try {
              result = await fetchCode({
                mode: "convert",
                engine: primaryEngine,
                format: "jsx",
                spec,
                html: current.html,
                prompt: current.prompt,
              });
            } catch (err) {
              if (primaryEngine !== "ai" || !spec) throw err;
              if (err instanceof ApiError && (err.code === "AI_LOCKED" || err.code === "AI_QUOTA_EXCEEDED")) {
                toast("AI tidak tersedia untuk konversi React — memakai generator lokal.", "info");
                void get().refreshConfig();
              }
              result = await fetchCode(localPayload);
            }
            if (
              result.meta.engine === "ai" &&
              spec &&
              !isCompleteCode(extractCode(result.text, "jsx"), "jsx")
            ) {
              result = await fetchCode(localPayload);
              toast("Konversi JSX oleh AI tidak lengkap — memakai generator lokal.", "info");
            }
            const jsx = extractCode(result.text, "jsx");
            if (!isCompleteCode(jsx, "jsx")) throw new Error("Kode JSX yang dihasilkan tidak lengkap.");
            set((state) => ({
              versions: state.versions.map((v) => (v.id === id ? { ...v, jsx } : v)),
              convertingJsxFor: null,
            }));
          } catch (err) {
            set({ convertingJsxFor: null, jsxErrorFor: id });
            toast(`Gagal menyiapkan kode React: ${toMessage(err)}`, "error");
          }
        },

        /* ---------------- gallery ---------------- */

        saveCurrent: () => {
          const s = get();
          const current = s.versions[s.currentIndex];
          if (!current) {
            toast("Belum ada desain untuk disimpan.", "info");
            return;
          }
          const duplicate = s.gallery.find((g) => g.html === current.html);
          if (duplicate) {
            toast("Desain ini sudah ada di galeri inspirasi.", "info");
            return;
          }
          const saved: SavedDesign = {
            id: makeId("g"),
            title: current.title,
            prompt: current.prompt,
            html: current.html,
            jsx: current.jsx,
            spec: current.spec,
            engine: current.engine,
            style: current.spec?.style ?? null,
            category: current.spec?.category ?? null,
            createdAt: Date.now(),
            ...(current.inspire ? { inspire: current.inspire } : {}),
          };
          set({ gallery: [saved, ...s.gallery].slice(0, MAX_GALLERY) });
          toast("Desain disimpan ke galeri inspirasi.", "success");
        },

        openGalleryItem: (id) => {
          const s = get();
          if (s.generating) return;
          const item = s.gallery.find((g) => g.id === id);
          if (!item) return;
          const version: DesignVersion = {
            id: makeId(),
            engine: item.engine,
            spec: item.spec,
            html: item.html,
            jsx: item.jsx,
            title: item.title,
            summary: "Dimuat dari galeri inspirasi.",
            prompt: item.prompt,
            createdAt: Date.now(),
            ...(item.inspire ? { inspire: item.inspire } : {}),
          };
          const base = s.versions.slice(0, s.currentIndex + 1);
          const versions = [...base, version].slice(-MAX_VERSIONS);
          let inputs = s.inputs;
          if (item.spec) inputs = syncInputs(inputs, item.spec);
          if (item.prompt) inputs = { ...inputs, prompt: item.prompt };
          set({
            versions,
            currentIndex: versions.length - 1,
            inputs,
            panelMode: item.inspire ? "inspire" : "prompt",
            chat: [],
            format: "html",
            rightTab: "preview",
            mobileView: "result",
            drawer: null,
            convertingJsxFor: null,
            jsxErrorFor: null,
          });
          toast("Desain dari galeri berhasil dimuat.", "success");
        },

        deleteGalleryItem: (id) => {
          set((s) => ({ gallery: s.gallery.filter((g) => g.id !== id) }));
          toast("Desain dihapus dari galeri.", "info");
        },
      };
    },
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: (state) => ({
        inputs: state.inputs,
        locks: state.locks,
        versions: state.versions,
        currentIndex: state.currentIndex,
        chat: state.chat,
        gallery: state.gallery,
        device: state.device,
        format: state.format,
        panelMode: state.panelMode,
      }),
      onRehydrateStorage: () => () => {
        queueMicrotask(() => useWorkspace.setState({ hydrated: true }));
      },
    },
  ),
);
