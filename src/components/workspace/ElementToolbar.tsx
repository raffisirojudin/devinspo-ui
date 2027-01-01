"use client";

import { useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Check,
  CopyPlus,
  ImageUp,
  Link2,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { cx } from "@/lib/cx";
import type { InspireElementStyle, InspireSectionTarget } from "@/lib/inspire-types";
import { useWorkspace } from "@/lib/store";
import type { HtmlBlockAction } from "@/lib/inspire";

export interface SelectedElement {
  selector: string;
  tag: string;
  label: string;
  text: string;
  color: string;
  background: string;
  fontSize: string;
  fontWeight: string;
  textAlign: "left" | "center" | "right";
  src: string;
  alt: string;
  blockKey: string;
  addedId: string;
}

const WEIGHT_OPTIONS: { value: string; label: string }[] = [
  { value: "300", label: "300 · Tipis" },
  { value: "400", label: "400 · Normal" },
  { value: "500", label: "500 · Medium" },
  { value: "600", label: "600 · Semibold" },
  { value: "700", label: "700 · Bold" },
  { value: "800", label: "800 · Extra" },
  { value: "900", label: "900 · Black" },
];

const MAX_UPLOAD_BYTES = 1.5 * 1024 * 1024;
const HEX_RE = /^#[0-9a-fA-F]{6}$/;

function normalizeWeight(value: string): string {
  const trimmed = value.trim().toLowerCase();
  if (trimmed === "normal") return "400";
  if (trimmed === "bold") return "700";
  return WEIGHT_OPTIONS.some((item) => item.value === trimmed) ? trimmed : "400";
}

function parsePx(value: string): number {
  const px = parseInt(value, 10);
  if (!Number.isFinite(px)) return 16;
  return Math.max(6, Math.min(220, px));
}

function sectionTargetFor(selected: SelectedElement): InspireSectionTarget | null {
  if (selected.addedId) return { kind: "added", id: selected.addedId };
  if (!selected.blockKey) return null;
  if (selected.blockKey.startsWith("clone:")) return { kind: "clone", id: selected.blockKey.slice(6) };
  return { kind: "block", key: selected.blockKey };
}

function ToolbarButton({
  label,
  onClick,
  children,
  danger,
}: {
  label: string;
  onClick: () => void;
  children: ReactNode;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className={cx(
        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300 transition hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white",
        danger && "hover:border-rose-400/40 hover:bg-rose-500/15 hover:text-rose-200",
      )}
    >
      {children}
    </button>
  );
}

export default function ElementToolbar({
  selected,
  onClose,
  onAfterSectionAction,
}: {
  selected: SelectedElement;
  onClose: () => void;
  onAfterSectionAction: () => void;
}) {
  const setPreviewElementStyle = useWorkspace((s) => s.setPreviewElementStyle);
  const resetPreviewElementStyle = useWorkspace((s) => s.resetPreviewElementStyle);
  const setPreviewImage = useWorkspace((s) => s.setPreviewImage);
  const operateSection = useWorkspace((s) => s.operateSection);
  const showToast = useWorkspace((s) => s.showToast);

  const [applied, setApplied] = useState({
    color: selected.color,
    background: selected.background,
    fontSize: parsePx(selected.fontSize),
    fontWeight: normalizeWeight(selected.fontWeight),
    textAlign: selected.textAlign,
  });
  const [colorDraft, setColorDraft] = useState(selected.color);
  const [bgDraft, setBgDraft] = useState(selected.background || "#ffffff");
  const [sizeDraft, setSizeDraft] = useState(String(parsePx(selected.fontSize)));
  const [weightDraft, setWeightDraft] = useState(normalizeWeight(selected.fontWeight));
  const [srcDraft, setSrcDraft] = useState(selected.src.startsWith("data:") ? "" : selected.src);
  const [altDraft, setAltDraft] = useState(selected.alt);
  const [appliedSrc, setAppliedSrc] = useState(selected.src);
  const [appliedAlt, setAppliedAlt] = useState(selected.alt);
  const fileRef = useRef<HTMLInputElement>(null);

  const labelText = selected.label || selected.tag || "elemen";
  const isImage = selected.tag === "img";
  const target = sectionTargetFor(selected);

  const applyStyle = (patch: Partial<InspireElementStyle>) => {
    setPreviewElementStyle({
      selector: selected.selector,
      tag: selected.tag,
      label: selected.label,
      ...patch,
    });
  };

  const commitColor = () => {
    const value = colorDraft.trim().toLowerCase();
    if (!HEX_RE.test(value)) {
      setColorDraft(applied.color);
      return;
    }
    if (value === applied.color) return;
    applyStyle({ color: value });
    setApplied((prev) => ({ ...prev, color: value }));
  };

  const commitBackground = () => {
    const value = bgDraft.trim().toLowerCase();
    if (!HEX_RE.test(value)) {
      setBgDraft(applied.background || "#ffffff");
      return;
    }
    if (value === applied.background) return;
    applyStyle({ background: value });
    setApplied((prev) => ({ ...prev, background: value }));
  };

  const commitSize = () => {
    const px = Math.max(6, Math.min(220, Math.round(Number(sizeDraft))));
    if (!Number.isFinite(px)) {
      setSizeDraft(String(applied.fontSize));
      return;
    }
    setSizeDraft(String(px));
    if (px === applied.fontSize) return;
    applyStyle({ fontSize: `${px}px` });
    setApplied((prev) => ({ ...prev, fontSize: px }));
  };

  const commitWeight = (value: string) => {
    setWeightDraft(value);
    if (value === applied.fontWeight) return;
    applyStyle({ fontWeight: value });
    setApplied((prev) => ({ ...prev, fontWeight: value }));
  };

  const commitAlign = (value: "left" | "center" | "right") => {
    if (value === applied.textAlign) return;
    applyStyle({ textAlign: value });
    setApplied((prev) => ({ ...prev, textAlign: value }));
  };

  const commitImage = (src: string, alt: string) => {
    const cleanSrc = src.trim();
    if (!cleanSrc) {
      showToast("Masukkan URL gambar atau unggah file terlebih dahulu.", "info");
      return;
    }
    setPreviewImage({ selector: selected.selector, tag: "img", src: cleanSrc, alt });
    setAppliedSrc(cleanSrc);
    setAppliedAlt(alt);
  };

  const handleUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("File harus berupa gambar (PNG, JPG, WebP, SVG, atau GIF).", "error");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      showToast("Ukuran gambar melebihi 1,5 MB. Kompres dulu atau pakai URL gambar.", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result.startsWith("data:image/")) {
        showToast("Gagal membaca file gambar.", "error");
        return;
      }
      commitImage(result, altDraft);
      showToast("Gambar diganti dengan hasil unggahan.", "success");
    };
    reader.onerror = () => showToast("Gagal membaca file gambar.", "error");
    reader.readAsDataURL(file);
  };

  const runSectionAction = (action: HtmlBlockAction) => {
    if (!target) return;
    operateSection(target, action);
    onAfterSectionAction();
  };

  const dirtyColor = colorDraft.trim().toLowerCase() !== applied.color;
  const dirtyBg = bgDraft.trim().toLowerCase() !== applied.background;
  const dirtySize = parsePx(sizeDraft) !== applied.fontSize;
  const dirtyImage = isImage && (srcDraft.trim() !== appliedSrc || altDraft !== appliedAlt);

  return (
    <div
      className="absolute inset-x-2 bottom-2 z-30 mx-auto max-h-[62%] w-auto max-w-[780px] overflow-y-auto rounded-2xl border border-white/[0.12] bg-[#0c0c16]/95 p-2.5 shadow-2xl shadow-black/60 backdrop-blur-xl sm:inset-x-4 sm:bottom-4 sm:p-3 scroll-slim"
      role="toolbar"
      aria-label={`Toolbar elemen ${labelText}`}
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <span className="flex h-6 min-w-6 shrink-0 items-center justify-center rounded-lg bg-violet-500/20 px-1.5 font-mono text-[10px] font-semibold uppercase text-violet-100">
          {selected.tag}
        </span>
        <span className="min-w-0 flex-1 truncate text-[11.5px] font-semibold text-zinc-100" title={selected.text || labelText}>
          {labelText}
        </span>
        {target && (
          <div className="flex shrink-0 items-center gap-1">
            <ToolbarButton label="Pindah bagian ke atas" onClick={() => runSectionAction("move-up")}>
              <ArrowUp className="h-3.5 w-3.5" />
            </ToolbarButton>
            <ToolbarButton label="Pindah bagian ke bawah" onClick={() => runSectionAction("move-down")}>
              <ArrowDown className="h-3.5 w-3.5" />
            </ToolbarButton>
            <ToolbarButton label="Duplikat bagian" onClick={() => runSectionAction("duplicate")}>
              <CopyPlus className="h-3.5 w-3.5" />
            </ToolbarButton>
            <ToolbarButton label="Hapus bagian" danger onClick={() => runSectionAction("delete")}>
              <Trash2 className="h-3.5 w-3.5" />
            </ToolbarButton>
          </div>
        )}
        <ToolbarButton label="Tutup toolbar elemen" onClick={onClose}>
          <X className="h-3.5 w-3.5" />
        </ToolbarButton>
      </div>

      {/* Style controls */}
      <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-2">
        <div className="flex items-center gap-1.5">
          <label className="text-[10.5px] font-medium text-zinc-400" htmlFor="dvs-el-color">
            Teks
          </label>
          <input
            id="dvs-el-color"
            type="color"
            value={HEX_RE.test(colorDraft) ? colorDraft : "#000000"}
            onChange={(event) => setColorDraft(event.target.value)}
            onBlur={commitColor}
            aria-label="Warna teks elemen"
            className="color-input h-6 w-7 shrink-0 rounded-md"
          />
          {dirtyColor && (
            <button
              type="button"
              onClick={commitColor}
              title="Terapkan warna teks"
              aria-label="Terapkan warna teks"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-violet-500/25 text-violet-100 transition hover:bg-violet-500/40"
            >
              <Check className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <label className="text-[10.5px] font-medium text-zinc-400" htmlFor="dvs-el-bg">
            Latar
          </label>
          <input
            id="dvs-el-bg"
            type="color"
            value={HEX_RE.test(bgDraft) ? bgDraft : "#ffffff"}
            onChange={(event) => setBgDraft(event.target.value)}
            onBlur={commitBackground}
            aria-label="Warna latar elemen"
            className="color-input h-6 w-7 shrink-0 rounded-md"
          />
          {dirtyBg && (
            <button
              type="button"
              onClick={commitBackground}
              title="Terapkan warna latar"
              aria-label="Terapkan warna latar"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-violet-500/25 text-violet-100 transition hover:bg-violet-500/40"
            >
              <Check className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <label className="text-[10.5px] font-medium text-zinc-400" htmlFor="dvs-el-size">
            Ukuran
          </label>
          <input
            id="dvs-el-size"
            type="number"
            min={6}
            max={220}
            step={1}
            value={sizeDraft}
            onChange={(event) => setSizeDraft(event.target.value)}
            onBlur={commitSize}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault();
                commitSize();
                (event.target as HTMLInputElement).blur();
              }
            }}
            aria-label="Ukuran huruf dalam piksel"
            className="h-6 w-[52px] rounded-md border border-white/[0.08] bg-white/[0.04] px-1.5 text-center font-mono text-[11px] text-zinc-100 focus:border-violet-400/50 focus:outline-none"
          />
          <span className="text-[10px] text-zinc-500">px</span>
          {dirtySize && (
            <button
              type="button"
              onClick={commitSize}
              title="Terapkan ukuran huruf"
              aria-label="Terapkan ukuran huruf"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md bg-violet-500/25 text-violet-100 transition hover:bg-violet-500/40"
            >
              <Check className="h-3 w-3" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <label className="text-[10.5px] font-medium text-zinc-400" htmlFor="dvs-el-weight">
            Ketebalan
          </label>
          <select
            id="dvs-el-weight"
            value={weightDraft}
            onChange={(event) => commitWeight(event.target.value)}
            aria-label="Ketebalan huruf"
            className="h-6 rounded-md border border-white/[0.08] bg-[#14141f] px-1.5 text-[11px] text-zinc-100 focus:border-violet-400/50 focus:outline-none"
          >
            {WEIGHT_OPTIONS.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1" role="group" aria-label="Perataan teks">
          {(
            [
              ["left", AlignLeft, "Rata kiri"],
              ["center", AlignCenter, "Rata tengah"],
              ["right", AlignRight, "Rata kanan"],
            ] as const
          ).map(([value, Icon, title]) => {
            const active = applied.textAlign === value;
            return (
              <button
                key={value}
                type="button"
                title={title}
                aria-label={`${title} (perataan elemen)`}
                aria-pressed={active}
                onClick={() => commitAlign(value)}
                className={cx(
                  "inline-flex h-6 w-6 items-center justify-center rounded-md border transition",
                  active
                    ? "border-violet-400/50 bg-violet-500/25 text-violet-50"
                    : "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:border-violet-400/40 hover:text-white",
                )}
              >
                <Icon className="h-3.5 w-3.5" />
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() =>
            resetPreviewElementStyle({ selector: selected.selector, tag: selected.tag, label: selected.label })
          }
          title="Reset semua gaya yang diubah lewat toolbar pada elemen ini"
          className="ml-auto inline-flex h-6 items-center gap-1 rounded-md border border-white/[0.08] bg-white/[0.03] px-2 text-[10.5px] font-medium text-zinc-300 transition hover:border-violet-400/40 hover:text-white"
        >
          <RotateCcw className="h-3 w-3" />
          Reset gaya
        </button>
      </div>

      {/* Image controls */}
      {isImage && (
        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-2 border-t border-white/[0.07] pt-2.5">
          <div className="flex min-w-[180px] flex-1 items-center gap-1.5">
            <Link2 className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <input
              value={srcDraft}
              onChange={(event) => setSrcDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitImage(srcDraft, altDraft);
                }
              }}
              placeholder="Tempel URL gambar (https://…)"
              aria-label="URL gambar pengganti"
              spellCheck={false}
              className="h-7 min-w-0 flex-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 text-[11px] text-zinc-100 placeholder:text-zinc-600 focus:border-violet-400/50 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={() => commitImage(srcDraft, altDraft)}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 text-[10.5px] font-semibold text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white"
          >
            <Check className="h-3 w-3" />
            Pakai URL
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            aria-label="Unggah gambar pengganti"
            onChange={handleUpload}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-7 items-center gap-1 rounded-lg border border-violet-400/30 bg-violet-500/15 px-2 text-[10.5px] font-semibold text-violet-50 transition hover:border-violet-300/50 hover:bg-violet-500/25"
          >
            <ImageUp className="h-3.5 w-3.5" />
            Unggah
          </button>
          <div className="flex w-full items-center gap-1.5 sm:w-auto">
            <span className="text-[10.5px] font-medium text-zinc-400">Alt</span>
            <input
              value={altDraft}
              onChange={(event) => setAltDraft(event.target.value)}
              onBlur={() => {
                if (isImage && altDraft !== appliedAlt && (srcDraft.trim() || appliedSrc)) {
                  commitImage(srcDraft.trim() || appliedSrc, altDraft);
                }
              }}
              placeholder="Deskripsi gambar"
              aria-label="Teks alternatif gambar"
              className="h-7 min-w-0 flex-1 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 text-[11px] text-zinc-100 placeholder:text-zinc-600 focus:border-violet-400/50 focus:outline-none sm:w-[180px]"
            />
            {dirtyImage && (
              <button
                type="button"
                onClick={() => commitImage(srcDraft.trim() || appliedSrc, altDraft)}
                title="Terapkan perubahan gambar"
                aria-label="Terapkan perubahan gambar"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/25 text-violet-100 transition hover:bg-violet-500/40"
              >
                <Check className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
