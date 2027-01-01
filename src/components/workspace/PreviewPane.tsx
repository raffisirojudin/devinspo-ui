"use client";

import { useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import {
  ArrowLeft,
  Layers,
  LoaderCircle,
  Monitor,
  MousePointer2,
  MousePointerClick,
  Smartphone,
  Tablet,
  WandSparkles,
} from "lucide-react";
import { cx } from "@/lib/cx";
import { formatBytes } from "@/lib/format";
import { injectPreviewGuards } from "@/lib/generator/script";
import { annotatePreviewSections, injectTextEditor, renderInspireHtml } from "@/lib/inspire";
import { STYLES } from "@/lib/presets";
import { useWorkspace } from "@/lib/store";
import type { DeviceId } from "@/lib/types";
import ElementToolbar, { type SelectedElement } from "./ElementToolbar";
import { StyleSwatch } from "./StyleSwatch";

const DEVICES: { id: DeviceId; label: string; hint: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: "desktop", label: "Desktop", hint: "1440 px", icon: Monitor },
  { id: "tablet", label: "Tablet", hint: "820 px", icon: Tablet },
  { id: "mobile", label: "Mobile", hint: "390 px", icon: Smartphone },
];

const DEMO_STYLES = STYLES.map((style) => style.id);

const EDITOR_HOST_SOURCE = "devinspo-inspire-host";

function sendEditMode(iframe: HTMLIFrameElement | null, active: boolean) {
  iframe?.contentWindow?.postMessage({ source: EDITOR_HOST_SOURCE, type: "set-edit-mode", active }, "*");
}

function sendSelectMode(iframe: HTMLIFrameElement | null, active: boolean) {
  iframe?.contentWindow?.postMessage({ source: EDITOR_HOST_SOURCE, type: "set-select-mode", active }, "*");
}

function sendSelectedElement(iframe: HTMLIFrameElement | null, selector: string) {
  iframe?.contentWindow?.postMessage({ source: EDITOR_HOST_SOURCE, type: "select-element", selector }, "*");
}

function parseSelectedElement(data: Record<string, unknown>): SelectedElement | null {
  if (typeof data.selector !== "string" || typeof data.tag !== "string") return null;
  if (!/^[a-z0-9:()>\s-]+$/i.test(data.selector) || data.selector.length > 600) return null;
  const hex = (value: unknown, fallback: string): string =>
    typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value) ? value : fallback;
  const align = data.textAlign === "center" || data.textAlign === "right" ? data.textAlign : "left";
  const fontSize = typeof data.fontSize === "string" && /^\d{1,3}px$/.test(data.fontSize) ? data.fontSize : "16px";
  return {
    selector: data.selector,
    tag: data.tag.slice(0, 24),
    label: typeof data.label === "string" ? data.label.slice(0, 120) : "",
    text: typeof data.text === "string" ? data.text.slice(0, 160) : "",
    color: hex(data.color, "#000000"),
    background: hex(data.background, ""),
    fontSize,
    fontWeight: typeof data.fontWeight === "string" ? data.fontWeight : "400",
    textAlign: align,
    src: typeof data.src === "string" ? data.src.slice(0, 2_500_000) : "",
    alt: typeof data.alt === "string" ? data.alt.slice(0, 160) : "",
    blockKey: typeof data.blockKey === "string" ? data.blockKey.slice(0, 120) : "",
    addedId: typeof data.addedId === "string" ? data.addedId.slice(0, 120) : "",
  };
}

function BrowserDots() {
  return (
    <span className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
      <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
      <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Empty state                                                         */
/* ------------------------------------------------------------------ */

function EmptyState() {
  const setMobileView = useWorkspace((s) => s.setMobileView);
  const setPanelMode = useWorkspace((s) => s.setPanelMode);

  return (
    <div className="relative flex h-full min-h-0 w-full flex-col items-center justify-center overflow-hidden px-6 py-10 text-center">
      <div
        className="pointer-events-none absolute -top-24 left-1/2 h-72 w-[36rem] max-w-full -translate-x-1/2 rounded-full opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(closest-side, rgba(124,92,255,0.28), transparent 70%), radial-gradient(closest-side at 70% 40%, rgba(56,189,248,0.16), transparent 70%)",
        }}
        aria-hidden="true"
      />

      <div className="relative animate-fade-up">
        <div className="animate-float-slow relative">
          <div className="absolute -inset-5 rounded-[2.2rem] bg-violet-500/25 blur-2xl" aria-hidden="true" />
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/10 bg-gradient-to-br from-violet-500/25 via-indigo-500/15 to-sky-500/20 shadow-2xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.07] ring-1 ring-inset ring-white/10">
              <WandSparkles className="h-5 w-5 text-violet-100" />
            </span>
          </div>
          <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full border border-violet-300/30 bg-[#14101f] text-[11px] text-violet-200 shadow-lg">
            ✦
          </span>
        </div>
      </div>

      <h2 className="mt-7 animate-fade-up font-display text-[22px] font-bold tracking-tight text-white sm:text-2xl">
        Kanvas masih kosong
      </h2>
      <p className="mt-2.5 max-w-md animate-fade-up text-balance text-[13.5px] leading-relaxed text-zinc-400">
        Tulis brief di panel <span className="font-semibold text-zinc-200">Prompt</span>, pilih gaya dan warna, lalu
        tekan <span className="font-semibold text-zinc-200">Generate Design</span>. Live preview dan kodenya langsung
        muncul di sini.
      </p>
      <p className="mt-2 max-w-md animate-fade-up text-balance text-[12.5px] leading-relaxed text-zinc-500">
        Punya kode HTML situs open source? Buka{" "}
        <button
          type="button"
          onClick={() => {
            setPanelMode("inspire");
            setMobileView("prompt");
          }}
          className="font-semibold text-violet-300 underline decoration-violet-400/40 underline-offset-2 transition hover:text-violet-200"
        >
          Mode Inspirasi
        </button>{" "}
        untuk memoles warna, bentuk, font, dan bagiannya langsung di sini.
      </p>

      <div className="mt-7 flex max-w-md animate-fade-up flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5">
        {DEMO_STYLES.map((style) => (
          <StyleSwatch key={style} style={style} primary="#6366f1" accent="#f59e0b" />
        ))}
      </div>
      <p className="mt-2.5 animate-fade-up text-[11px] text-zinc-600">
        {STYLES.length} gaya visual · 5 kategori · 10 palet + warna kustom
      </p>

      <div className="mt-7 flex animate-fade-up flex-wrap items-center justify-center gap-2">
        {["Live preview sandbox", "HTML + Tailwind CDN", "React JSX", "Riwayat versi"].map((item) => (
          <span
            key={item}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[11px] text-zinc-400"
          >
            <span className="h-1 w-1 rounded-full bg-violet-400" />
            {item}
          </span>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setMobileView("prompt")}
        className="btn-generate mt-7 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13px] font-semibold text-white lg:hidden"
      >
        <WandSparkles className="h-4 w-4" />
        Tulis prompt
      </button>
      <p className="mt-5 hidden items-center gap-1.5 text-[11.5px] text-zinc-600 lg:flex">
        <ArrowLeft className="h-3.5 w-3.5" />
        Mulai dari panel kiri
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Generating skeleton                                                 */
/* ------------------------------------------------------------------ */

function GeneratingSkeleton() {
  const generatingKind = useWorkspace((s) => s.generatingKind);
  const streamText = useWorkspace((s) => s.streamText);
  const streamFormat = useWorkspace((s) => s.streamFormat);

  const lastLine = streamText
    ? streamText.trimEnd().split("\n").slice(-1)[0]?.trim().slice(-84) ?? ""
    : "";

  const status = !streamText
    ? "Menyiapkan struktur & copy…"
    : generatingKind === "refine"
      ? "Menerapkan revisi…"
      : "Menyusun kode halaman…";

  return (
    <div className="flex h-full min-h-0 flex-col px-3 pb-3 pt-3 sm:px-5 sm:pb-5">
      <div className="flex items-center justify-center gap-2.5 pb-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/20 bg-violet-500/[0.08] px-3 py-1 text-[11.5px] font-medium text-violet-100">
          <LoaderCircle className="h-3.5 w-3.5 animate-app-spin" />
          {generatingKind === "refine" ? "Merevisi desain" : "Merancang landing page baru"}
          <span className="flex items-center gap-0.5" aria-hidden="true">
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </span>
        </span>
      </div>

      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0c0c14]">
        {/* Browser chrome */}
        <div className="flex h-9 shrink-0 items-center gap-3 border-b border-white/[0.05] bg-[#101019] px-3.5">
          <BrowserDots />
          <div className="mx-auto h-5 w-full max-w-[260px] rounded-md bg-white/[0.04]" />
        </div>

        {/* Wireframe */}
        <div className="scroll-slim relative min-h-0 flex-1 overflow-hidden p-5 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div className="skeleton-shimmer h-6 w-24 rounded-lg" />
            <div className="hidden items-center gap-4 sm:flex">
              <div className="skeleton-shimmer h-2.5 w-12 rounded-full" />
              <div className="skeleton-shimmer h-2.5 w-14 rounded-full" />
              <div className="skeleton-shimmer h-2.5 w-10 rounded-full" />
              <div className="skeleton-shimmer h-7 w-20 rounded-lg" />
            </div>
          </div>

          <div className="mt-9 grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <div className="skeleton-shimmer h-5 w-28 rounded-full" />
              <div className="skeleton-shimmer mt-5 h-9 w-full rounded-xl" />
              <div className="skeleton-shimmer mt-2.5 h-9 w-[86%] rounded-xl" />
              <div className="skeleton-shimmer mt-2.5 h-9 w-[62%] rounded-xl" />
              <div className="skeleton-shimmer mt-5 h-3 w-full rounded-full" />
              <div className="skeleton-shimmer mt-2 h-3 w-[88%] rounded-full" />
              <div className="skeleton-shimmer mt-2 h-3 w-[70%] rounded-full" />
              <div className="mt-7 flex gap-3">
                <div className="skeleton-shimmer h-10 w-32 rounded-xl" />
                <div className="skeleton-shimmer h-10 w-28 rounded-xl" />
              </div>
              <div className="skeleton-shimmer mt-5 h-3 w-44 rounded-full" />
            </div>
            <div className="skeleton-shimmer hidden aspect-[4/3.4] w-full rounded-2xl sm:block" />
          </div>

          <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className={cx(
                  "rounded-2xl border border-white/[0.05] bg-white/[0.02] p-4",
                  index === 2 && "hidden sm:block",
                )}
              >
                <div className="skeleton-shimmer h-9 w-9 rounded-xl" />
                <div className="skeleton-shimmer mt-4 h-3.5 w-24 rounded-full" />
                <div className="skeleton-shimmer mt-2.5 h-2.5 w-full rounded-full" />
                <div className="skeleton-shimmer mt-2 h-2.5 w-[72%] rounded-full" />
              </div>
            ))}
          </div>
        </div>

        {/* Stream status */}
        <div className="shrink-0 border-t border-white/[0.05] bg-[#090910]/95 px-4 py-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2">
              <span className="shrink-0 text-[11.5px] font-medium text-zinc-300">{status}</span>
              {lastLine && (
                <span className="hidden truncate font-mono text-[10.5px] text-zinc-600 md:inline">{lastLine}</span>
              )}
            </div>
            <span className="shrink-0 font-mono text-[10.5px] text-zinc-500">
              {streamText ? `${formatBytes(streamText.length)} · ${streamFormat.toUpperCase()}` : "streaming"}
            </span>
          </div>
          <div
            className="progress-indeterminate relative mt-2 h-1 w-full overflow-hidden rounded-full bg-white/[0.06]"
            role="progressbar"
            aria-label="Sedang membuat desain"
          />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Preview                                                             */
/* ------------------------------------------------------------------ */

export default function PreviewPane() {
  const current = useWorkspace((s) => s.versions[s.currentIndex]);
  const generating = useWorkspace((s) => s.generating);
  const generatingKind = useWorkspace((s) => s.generatingKind);
  const device = useWorkspace((s) => s.device);
  const setDevice = useWorkspace((s) => s.setDevice);
  // Direct HTML edits keep a lineage id so the active edit mode survives the new version.
  const lineageId = current?.lineageId ?? current?.id ?? "";
  // Track which preview has finished loading (Tailwind CDN + fonts) so we can cover the blank flash.
  const [loadedId, setLoadedId] = useState<string | null>(null);
  // Inline edit mode follows the source lineage, so direct text edits that add a version keep it active.
  const [editMode, setEditMode] = useState<{ key: string; active: boolean }>({ key: "", active: false });
  // Element picker mode and the currently selected element from the preview bridge.
  const [selectMode, setSelectMode] = useState<{ key: string; active: boolean }>({ key: "", active: false });
  const [selected, setSelected] = useState<SelectedElement | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  /* Inspirasi versions keep one iframe across visual edits so the canvas does not reload/flash. */
  const previewKey = current ? (current.inspire ? current.inspire.sourceId : current.id) : "";
  const editKey = current ? (current.inspire ? `inspire:${current.inspire.sourceId}` : `lineage:${lineageId}`) : "";
  const canEditText = !!current;
  const editingSelected = editMode.active && editMode.key === editKey;
  const editingActive = editingSelected && canEditText && !generating;
  const selectKey = editKey;
  const selectingSelected = selectMode.active && selectMode.key === selectKey;
  const selectingActive = selectingSelected && canEditText && !generating;

  const toggleEditMode = () => {
    const nextActive = !editingActive;
    setEditMode({ key: editKey, active: nextActive });
    if (nextActive) {
      setSelectMode({ key: selectKey, active: false });
      setSelected(null);
    }
  };

  const toggleSelectMode = () => {
    const nextActive = !selectingActive;
    if (nextActive) {
      setEditMode({ key: editKey, active: false });
      setSelectMode({ key: selectKey, active: true });
    } else {
      setSelectMode({ key: selectKey, active: false });
      setSelected(null);
    }
  };

  // Tell the preview bridge whether single-click editing is enabled (double-click always works).
  useEffect(() => {
    sendEditMode(iframeRef.current, editingActive);
  }, [editingActive]);

  // Tell the preview bridge whether element picking is enabled.
  useEffect(() => {
    sendSelectMode(iframeRef.current, selectingActive);
  }, [selectingActive]);

  // Re-highlight the selected element after the iframe (re)mounts a new document.
  useEffect(() => {
    if (!selectingActive || !selected) return;
    sendSelectedElement(iframeRef.current, selected.selector);
  }, [selectingActive, selected, loadedId, previewKey]);

  // Receive inline text edits from the sandboxed preview iframe.
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const iframe = iframeRef.current;
      if (!iframe || event.source !== iframe.contentWindow) return;
      const data = event.data as Record<string, unknown> | null;
      if (!data || data.source !== "devinspo-inspire") return;
      if (data.type === "element-select") {
        const parsed = parseSelectedElement(data);
        if (parsed) setSelected(parsed);
        return;
      }
      if (data.type === "element-missing") {
        const missing = typeof data.selector === "string" ? data.selector : "";
        if (missing) setSelected((prev) => (prev && prev.selector === missing ? null : prev));
        return;
      }
      if (data.type !== "text-edit") return;
      if (typeof data.original !== "string" || typeof data.text !== "string") return;
      const state = useWorkspace.getState();
      if (state.generating || !state.versions[state.currentIndex]) return;
      const original = data.original.replace(/\s+/g, " ").trim();
      const text = data.text.replace(/\s+/g, " ").trim();
      if (!original || original === text) return;
      if (data.original.length > 400 || data.text.length > 600) {
        state.showToast("Teks terlalu panjang untuk diedit langsung (maks. 600 karakter).", "info");
        return;
      }
      state.updatePreviewText(data.original, data.text);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const previewHtml = useMemo(() => {
    if (!current) return "";
    const annotated = current.inspire
      ? renderInspireHtml(current.inspire, { annotate: true })
      : annotatePreviewSections(current.html);
    return injectTextEditor(injectPreviewGuards(annotated));
  }, [current]);

  if (!current) {
    return generating ? <GeneratingSkeleton /> : <EmptyState />;
  }

  if (generating && generatingKind === "generate") {
    return <GeneratingSkeleton />;
  }

  const refining = generating && generatingKind === "refine";
  const title = current.title;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Device toggle */}
      <div className="flex shrink-0 flex-wrap items-center justify-center gap-2.5 px-4 pb-1 pt-3">
        <div
          className="inline-flex items-center gap-0.5 rounded-xl border border-white/[0.06] bg-white/[0.03] p-1"
          role="group"
          aria-label="Ukuran viewport pratinjau"
        >
          {DEVICES.map((item) => {
            const Icon = item.icon;
            const active = device === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={active}
                title={`${item.label} · ${item.hint}`}
                onClick={() => setDevice(item.id)}
                className={cx(
                  "inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[11.5px] font-medium transition",
                  active ? "bg-white/[0.1] text-white shadow-sm" : "text-zinc-500 hover:text-zinc-200",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            );
          })}
        </div>
        <span className="hidden font-mono text-[10.5px] text-zinc-600 md:inline">
          {DEVICES.find((d) => d.id === device)?.hint}
        </span>
        {canEditText && !generating && (
          <>
            <button
              type="button"
              aria-pressed={editingActive}
              onClick={toggleEditMode}
              title="Klik teks di pratinjau untuk mengubahnya langsung. Klik dua kali teks kapan saja untuk edit cepat."
              className={cx(
                "inline-flex h-[34px] items-center gap-1.5 rounded-xl border px-2.5 text-[11.5px] font-semibold transition",
                editingActive
                  ? "border-violet-400/60 bg-violet-500/20 text-violet-50 ring-1 ring-violet-400/25"
                  : "border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-violet-100",
              )}
            >
              <MousePointerClick className="h-3.5 w-3.5" />
              {editingActive ? "Selesai Edit" : "Edit teks"}
            </button>
            <button
              type="button"
              aria-pressed={selectingActive}
              onClick={toggleSelectMode}
              title="Klik elemen di pratinjau untuk ganti warna, ukuran huruf, ketebalan, perataan, gambar, atau mengatur urutan bagian."
              className={cx(
                "inline-flex h-[34px] items-center gap-1.5 rounded-xl border px-2.5 text-[11.5px] font-semibold transition",
                selectingActive
                  ? "border-sky-400/60 bg-sky-500/20 text-sky-50 ring-1 ring-sky-400/25"
                  : "border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-sky-400/40 hover:bg-sky-500/10 hover:text-sky-100",
              )}
            >
              <MousePointer2 className="h-3.5 w-3.5" />
              {selectingActive ? "Selesai Pilih" : "Pilih elemen"}
            </button>
            {!editingActive && !selectingActive && (
              <span className="hidden items-center text-[10.5px] text-zinc-500 xl:inline-flex">
                Klik dua kali teks untuk edit langsung, atau pilih elemen untuk styling
              </span>
            )}
          </>
        )}
      </div>

      {editingActive && (
        <div className="flex shrink-0 animate-fade-in items-center justify-center px-4 pb-1">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/25 bg-violet-500/[0.1] px-3 py-1 text-[11px] text-violet-100">
            <Layers className="h-3 w-3" />
            Mode edit teks aktif — klik teks di pratinjau, ketik/hapus langsung, Enter simpan, Esc batal.
          </p>
        </div>
      )}

      {selectingActive && (
        <div className="flex shrink-0 animate-fade-in items-center justify-center px-4 pb-1">
          <p className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/[0.1] px-3 py-1 text-[11px] text-sky-100">
            <MousePointer2 className="h-3 w-3" />
            {selected
              ? "Elemen dipilih — atur gaya, gambar, atau urutan bagian lewat toolbar di kanvas."
              : "Mode pilih elemen aktif — klik elemen mana pun di pratinjau untuk membuka toolbar."}
          </p>
        </div>
      )}

      {/* Canvas */}
      <div className="relative min-h-0 flex-1 px-3 pb-3 pt-2 sm:px-5 sm:pb-5">
        <div className="preview-canvas relative flex h-full min-h-0 items-stretch justify-center overflow-hidden rounded-2xl border border-white/[0.07] p-2.5 sm:p-4">
          <div
            className={cx(
              "flex h-full min-h-0 flex-col overflow-hidden bg-[#0f0f17] transition-[max-width,border-radius] duration-300 ease-out",
              device === "desktop" && "w-full max-w-none rounded-xl border border-white/[0.08] shadow-2xl shadow-black/50",
              device === "tablet" && "w-full max-w-[820px] rounded-[1.6rem] border border-white/[0.1] shadow-2xl shadow-black/50",
              device === "mobile" && "w-full max-w-[390px] rounded-[2.2rem] border-[6px] border-[#181822] shadow-2xl shadow-black/60",
            )}
          >
            {device === "desktop" && (
              <div className="flex h-9 shrink-0 items-center gap-3 border-b border-white/[0.06] bg-[#12121c] px-3.5">
                <BrowserDots />
                <div className="mx-auto flex h-6 w-full max-w-[320px] items-center justify-center gap-1.5 rounded-md bg-white/[0.05] px-3 text-[10.5px] text-zinc-500">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span className="truncate">{title}</span>
                </div>
                <span className="w-10 shrink-0" aria-hidden="true" />
              </div>
            )}

            {device === "tablet" && (
              <div className="flex h-8 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#12121c] px-4">
                <BrowserDots />
                <span className="min-w-0 flex-1 truncate text-center text-[10px] text-zinc-500">{title}</span>
                <span className="h-2 w-2 shrink-0 rounded-full bg-white/10" aria-hidden="true" />
              </div>
            )}

            {device === "mobile" && (
              <div className="flex h-9 shrink-0 items-center justify-between bg-[#08080d] px-5 pt-1">
                <span className="text-[10px] font-semibold text-zinc-300">9:41</span>
                <span className="h-4 w-16 rounded-full bg-[#181822] ring-1 ring-white/[0.06]" aria-hidden="true" />
                <span className="flex items-center gap-1" aria-hidden="true">
                  <span className="h-1.5 w-3 rounded-[2px] bg-zinc-400" />
                  <span className="h-2 w-2 rounded-full border border-zinc-400" />
                </span>
              </div>
            )}

            <div className="relative min-h-0 flex-1 bg-white">
              <iframe
                key={previewKey}
                ref={iframeRef}
                title={`Pratinjau ${title}`}
                srcDoc={previewHtml}
                sandbox="allow-scripts"
                loading="eager"
                onLoad={() => {
                  setLoadedId(previewKey);
                  sendEditMode(iframeRef.current, editingActive);
                  sendSelectMode(iframeRef.current, selectingActive);
                  if (selectingActive && selected) sendSelectedElement(iframeRef.current, selected.selector);
                }}
                className={cx(
                  "absolute inset-0 h-full w-full border-0 bg-white",
                  device === "mobile" && "rounded-b-[1.65rem]",
                )}
              />
              {loadedId !== previewKey && (
                <div
                  className="pointer-events-none absolute inset-0 z-10 flex animate-fade-in flex-col items-center justify-center gap-2.5 bg-[#0b0b12]"
                  role="status"
                  aria-label="Memuat pratinjau"
                >
                  <LoaderCircle className="h-5 w-5 animate-app-spin text-violet-300" />
                  <p className="text-[11.5px] text-zinc-500">Memuat pratinjau…</p>
                </div>
              )}
            </div>
          </div>

          {selected && selectingActive && (
            <ElementToolbar
              key={`${selected.selector}|${selected.tag}`}
              selected={selected}
              onClose={() => {
                setSelected(null);
                sendSelectedElement(iframeRef.current, "");
              }}
              onAfterSectionAction={() => {
                setSelected(null);
              }}
            />
          )}

          {refining && (
            <div className="absolute inset-0 z-20 flex animate-fade-in items-center justify-center bg-[#08080d]/55 p-4 backdrop-blur-[3px]">
              <div className="animate-pop flex items-center gap-3 rounded-2xl border border-white/10 bg-[#0e0e18]/95 px-4 py-3 shadow-2xl">
                <LoaderCircle className="h-5 w-5 shrink-0 animate-app-spin text-violet-300" />
                <div>
                  <p className="text-sm font-semibold text-white">Menerapkan revisi…</p>
                  <p className="mt-0.5 text-[11.5px] text-zinc-400">
                    Desain baru tampil otomatis begitu selesai.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
