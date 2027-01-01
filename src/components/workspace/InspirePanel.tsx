"use client";

import { useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  FileCode2,
  Languages,
  Layers,
  LoaderCircle,
  MousePointerClick,
  Palette,
  Plus,
  RotateCcw,
  Shapes,
  Sparkles,
  Type,
  Upload,
  WandSparkles,
  X,
} from "lucide-react";
import { normalizeHex } from "@/lib/colors";
import { cx } from "@/lib/cx";
import { analyzeInspireSource, effectiveInspireColors } from "@/lib/inspire";
import { INSPIRE_SAMPLES } from "@/lib/inspire-samples";
import {
  INSPIRE_ADD_SECTIONS,
  INSPIRE_ELEMENT_LABELS,
  INSPIRE_FONTS,
  INSPIRE_GEOMETRIES,
  INSPIRE_MAX_CHARS,
  INSPIRE_TONES,
  describeInspireTweak,
  type InspireFontPreset,
  type InspireGeometryPreset,
  type InspireTweaks,
} from "@/lib/inspire-types";
import { useWorkspace } from "@/lib/store";
import { MetaChip } from "./ui";

const STEPS: [string, string, string][] = [
  ["1", "Tempel kode", "HTML / Tailwind dari situs open source"],
  ["2", "Atur visual", "Warna, bentuk sudut, dan font"],
  ["3", "Edit bagian", "Sembunyikan, tambah, atau klik teks"],
];

const TWEAK_ORDER: (keyof InspireTweaks)[] = [
  "theme",
  "headingScale",
  "textScale",
  "density",
  "container",
  "uppercaseHeadings",
  "headingWeight",
  "headingAlign",
  "tracking",
  "buttons",
  "shadow",
  "motion",
];

function BlockTitle({ icon, title, right }: { icon: ReactNode; title: string; right?: ReactNode }) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
        <span className="text-violet-300/90">{icon}</span>
        {title}
      </div>
      {right}
    </div>
  );
}

function ToneButton({
  name,
  primary,
  accent,
  active,
  onSelect,
}: {
  name: string;
  primary: string;
  accent: string;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      title={`${name} · ${primary.toUpperCase()} / ${accent.toUpperCase()}`}
      onClick={onSelect}
      className={cx(
        "flex min-w-0 items-center gap-2 rounded-xl border px-2 py-2 text-left transition",
        active
          ? "border-violet-400/60 bg-violet-500/[0.14] ring-1 ring-violet-400/20"
          : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.15] hover:bg-white/[0.05]",
      )}
    >
      <span
        className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full ring-1 ring-inset ring-white/20"
        style={{ background: `linear-gradient(135deg, ${primary} 52%, ${accent} 52%)` }}
        aria-hidden="true"
      >
        {active && <Check className="h-3 w-3 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]" strokeWidth={3.2} />}
      </span>
      <span
        className={cx(
          "min-w-0 flex-1 truncate text-[11px] leading-tight",
          active ? "font-semibold text-white" : "text-zinc-400",
        )}
      >
        {name}
      </span>
    </button>
  );
}

function ColorField({
  label,
  value,
  valid,
  onChange,
  inputLabel,
}: {
  label: string;
  value: string;
  valid: boolean;
  onChange: (value: string) => void;
  inputLabel: string;
}) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-white/[0.07] bg-[#0c0c14] px-2 py-1.5">
      <input
        type="color"
        value={valid ? value : "#000000"}
        onChange={(event) => onChange(event.target.value)}
        aria-label={`Pilih ${inputLabel}`}
        title={`Pilih ${inputLabel}`}
        className="color-input h-6 w-6 shrink-0 rounded-md"
      />
      <span className="shrink-0 text-[10.5px] font-medium text-zinc-500">{label}</span>
      <span className="ml-auto shrink-0 font-mono text-[11px] text-zinc-600">#</span>
      <input
        value={value.replace(/^#/, "")}
        onChange={(event) => {
          const next = event.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
          onChange(next);
        }}
        maxLength={6}
        spellCheck={false}
        autoComplete="off"
        aria-label={`Kode hex ${inputLabel}`}
        aria-invalid={!valid}
        placeholder="6366f1"
        className={cx(
          "h-7 w-full min-w-0 flex-1 bg-transparent font-mono text-[11.5px] uppercase tracking-wide text-zinc-100 placeholder:text-zinc-600 focus:outline-none",
          !valid && "text-rose-300",
        )}
      />
    </div>
  );
}

function CustomColors({
  initialPrimary,
  initialAccent,
  active,
  onApply,
}: {
  initialPrimary: string;
  initialAccent: string;
  active: boolean;
  onApply: (primary: string, accent: string) => void;
}) {
  const [primary, setPrimary] = useState(initialPrimary);
  const [accent, setAccent] = useState(initialAccent);
  const validPrimary = normalizeHex(primary);
  const validAccent = normalizeHex(accent);
  const sameAsInitial =
    validPrimary === normalizeHex(initialPrimary) && validAccent === normalizeHex(initialAccent);
  const disabled = !validPrimary || !validAccent || (sameAsInitial && active);

  const apply = () => {
    if (!validPrimary || !validAccent) return;
    onApply(validPrimary, validAccent);
  };

  return (
    <div
      className={cx(
        "mt-2.5 rounded-2xl border p-2.5 transition",
        active ? "border-violet-400/50 bg-violet-500/[0.07]" : "border-white/[0.07] bg-white/[0.02]",
      )}
    >
      <div className="mb-2 flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold text-zinc-300">
          <Palette className="h-3 w-3 text-violet-300" />
          Warna kustom
        </span>
        {active && <span className="text-[10px] font-semibold text-violet-200">Aktif</span>}
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        <ColorField
          label="Utama"
          value={primary}
          valid={!!validPrimary}
          onChange={setPrimary}
          inputLabel="warna utama kustom"
        />
        <ColorField
          label="Aksen"
          value={accent}
          valid={!!validAccent}
          onChange={setAccent}
          inputLabel="warna aksen kustom"
        />
      </div>
      {(!validPrimary || !validAccent) && (
        <p className="mt-1.5 text-[10.5px] text-rose-300">Format hex belum valid. Contoh: 6366F1 atau #0EA5E9.</p>
      )}
      <button
        type="button"
        onClick={apply}
        disabled={disabled}
        className="mt-2 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.05] text-[11.5px] font-semibold text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white disabled:pointer-events-none disabled:opacity-40"
      >
        <Check className="h-3.5 w-3.5" />
        Terapkan warna kustom
      </button>
    </div>
  );
}

function GeometryGlyph({ item }: { item: InspireGeometryPreset }) {
  const radius = item.id === "original" ? 7 : item.buttonRadius === "pill" ? 14 : Math.min(item.radius, 14);
  return (
    <span
      aria-hidden="true"
      className="flex h-7 w-7 shrink-0 items-center justify-center border border-white/20 bg-white/[0.06]"
      style={{
        borderRadius: radius,
        boxShadow: item.id === "brutal" ? "2px 2px 0 0 rgba(255,255,255,0.45)" : undefined,
      }}
    />
  );
}

function FontGlyph({ font }: { font: InspireFontPreset }) {
  const serif = font.id === "editorial" || font.id === "elegant";
  if (font.id === "original") {
    return (
      <span
        aria-hidden="true"
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] font-mono text-[11px] font-semibold text-zinc-500"
      >
        Asli
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cx(
        "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[15px] font-bold",
        serif
          ? "font-serif text-amber-100"
          : font.id === "tech"
            ? "font-mono text-violet-200"
            : font.id === "friendly"
              ? "font-sans text-emerald-100"
              : "font-display text-white",
      )}
    >
      Aa
    </span>
  );
}

export default function InspirePanel() {
  const current = useWorkspace((s) => s.versions[s.currentIndex]);
  const generating = useWorkspace((s) => s.generating);
  const inspireDraft = useWorkspace((s) => s.inspireDraft);
  const setInspireDraft = useWorkspace((s) => s.setInspireDraft);
  const importInspire = useWorkspace((s) => s.importInspire);
  const startInspireFromCurrent = useWorkspace((s) => s.startInspireFromCurrent);
  const setInspireTone = useWorkspace((s) => s.setInspireTone);
  const setInspireCustomColors = useWorkspace((s) => s.setInspireCustomColors);
  const setInspireGeometry = useWorkspace((s) => s.setInspireGeometry);
  const setInspireFont = useWorkspace((s) => s.setInspireFont);
  const toggleInspireSection = useWorkspace((s) => s.toggleInspireSection);
  const addInspireSection = useWorkspace((s) => s.addInspireSection);
  const removeInspireSection = useWorkspace((s) => s.removeInspireSection);
  const updateInspire = useWorkspace((s) => s.updateInspire);
  const clearInspireTextEdits = useWorkspace((s) => s.clearInspireTextEdits);
  const setInspireContentLang = useWorkspace((s) => s.setInspireContentLang);
  const setMobileView = useWorkspace((s) => s.setMobileView);
  const showToast = useWorkspace((s) => s.showToast);

  const fileRef = useRef<HTMLInputElement>(null);

  const inspire = current?.inspire ?? null;
  const baseHtml = inspire?.baseHtml ?? "";
  const sourceName = inspire?.sourceName;
  const analysis = useMemo(
    () => (baseHtml ? analyzeInspireSource(baseHtml, sourceName) : null),
    [baseHtml, sourceName],
  );
  const colors = inspire && analysis ? effectiveInspireColors(inspire, analysis) : null;
  const activeTweaks = inspire
    ? TWEAK_ORDER.filter((key) => inspire.tweaks?.[key] !== undefined).map((key) => ({
        key,
        label: describeInspireTweak(key, inspire.tweaks?.[key]),
      }))
    : [];
  const elementEdits = inspire?.elementEdits ?? [];
  const contentLang = inspire?.contentLang ?? "id";

  const overLimit = inspireDraft.length > INSPIRE_MAX_CHARS;
  const canImport = inspireDraft.trim().length > 0 && !generating && !overLimit;

  const handleImport = () => {
    if (!canImport) return;
    importInspire(inspireDraft, "kode-tempelan.html");
  };

  const handleFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 2_000_000) {
      showToast("Ukuran file terlalu besar (maks. 2 MB).", "error");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === "string" ? reader.result : "";
      if (!text.trim()) {
        showToast("File HTML kosong.", "error");
        return;
      }
      importInspire(text, file.name);
    };
    reader.onerror = () => showToast("Gagal membaca file HTML.", "error");
    reader.readAsText(file);
  };

  const importCard = (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <label htmlFor="inspire-source-input" className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
          <FileCode2 className="h-3.5 w-3.5 text-violet-300" />
          {inspire ? "Kode HTML sumber baru" : "Kode HTML / Tailwind sumber"}
        </label>
        <span className={cx("font-mono text-[10px]", overLimit ? "text-rose-300" : "text-zinc-600")}>
          {inspireDraft.length.toLocaleString("id-ID")} / {INSPIRE_MAX_CHARS.toLocaleString("id-ID")}
        </span>
      </div>
      <div className="rounded-2xl border border-white/[0.08] bg-[#0f0f18] transition focus-within:border-violet-400/50 focus-within:ring-2 focus-within:ring-violet-500/15">
        <textarea
          id="inspire-source-input"
          value={inspireDraft}
          onChange={(event) => setInspireDraft(event.target.value)}
          rows={7}
          spellCheck={false}
          placeholder={
            'Tempel kode di sini…\n\nContoh:\n<section class="py-20 bg-indigo-600 text-white">\n  <h1>Halo dunia</h1>\n</section>'
          }
          className="scroll-slim block max-h-72 min-h-[140px] w-full resize-y bg-transparent px-3.5 pb-2 pt-3 font-mono text-[11.5px] leading-relaxed text-zinc-200 placeholder:font-sans placeholder:text-zinc-600 focus:outline-none"
        />
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.05] px-2.5 pb-2.5 pt-2">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={generating}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2.5 text-[11.5px] font-medium text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white disabled:opacity-40"
          >
            <Upload className="h-3.5 w-3.5" />
            Unggah .html
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".html,.htm,text/html"
            className="hidden"
            aria-label="Unggah file HTML"
            onChange={handleFile}
          />
          <button
            type="button"
            onClick={handleImport}
            disabled={!canImport}
            className="btn-generate inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11.5px] font-semibold text-white transition disabled:opacity-40"
          >
            {generating ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-app-spin" />
            ) : (
              <WandSparkles className="h-3.5 w-3.5" />
            )}
            Muat ke Kanvas
          </button>
        </div>
      </div>
      <div className="mt-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zinc-500">
            Galeri template siap pakai
          </span>
          <span className="font-mono text-[10px] text-zinc-600">{INSPIRE_SAMPLES.length} template</span>
        </div>
        <div className="grid gap-2">
          {INSPIRE_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              disabled={generating}
              title={`Muat contoh ${sample.fileName} ke Mode Inspirasi`}
              onClick={() => importInspire(sample.html, sample.fileName)}
              className="group flex items-start gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-2.5 text-left transition hover:border-violet-400/40 hover:bg-violet-500/[0.08] disabled:opacity-40"
            >
              <span
                className="mt-0.5 h-9 w-9 shrink-0 rounded-lg ring-1 ring-inset ring-white/15"
                style={{ background: `linear-gradient(135deg, ${sample.accent[0]} 50%, ${sample.accent[1]} 50%)` }}
                aria-hidden="true"
              />
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-1.5">
                  <span className="truncate text-[11.5px] font-semibold text-zinc-100 group-hover:text-white">
                    {sample.label}
                  </span>
                  <span className="shrink-0 rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[9.5px] font-medium text-zinc-400">
                    {sample.category}
                  </span>
                </span>
                <span className="mt-0.5 block text-[10.5px] leading-snug text-zinc-500">{sample.description}</span>
                <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold text-violet-300 opacity-90">
                  Jadikan Mode Inspirasi
                </span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <p className="mt-2 text-[10.5px] leading-relaxed text-zinc-600">
        Kode hanya diproses di browser ini dan ditampilkan dalam pratinjau sandbox. Maks.{" "}
        {INSPIRE_MAX_CHARS.toLocaleString("id-ID")} karakter.
      </p>
    </div>
  );

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5">
        {!inspire && (
          <div>
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-violet-300/80">Mode Inspirasi</p>
            <h1 className="mt-1.5 font-display text-[21px] font-bold leading-tight tracking-tight text-white">
              Tempel kode, lalu poles langsung di sini
            </h1>
            <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
              Masukkan kode HTML situs atau template open source, lalu ubah warna, bentuk sudut, font, dan bagian
              halaman — tanpa compiler atau IDE.
            </p>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {STEPS.map(([num, title, text]) => (
                <div key={num} className="rounded-xl border border-white/[0.06] bg-white/[0.025] p-2.5">
                  <span className="font-mono text-[10px] font-semibold text-violet-300">{num}</span>
                  <p className="mt-1 text-[11.5px] font-semibold text-zinc-200">{title}</p>
                  <p className="mt-0.5 text-[10.5px] leading-snug text-zinc-500">{text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {current && !inspire && (
          <button
            type="button"
            onClick={startInspireFromCurrent}
            disabled={generating}
            className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-violet-400/25 bg-violet-500/[0.08] p-3.5 text-left transition hover:border-violet-400/50 hover:bg-violet-500/[0.14] disabled:opacity-50"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-100">
              <Layers className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-[12.5px] font-semibold text-white">Edit visual desain aktif</span>
              <span className="mt-0.5 block text-[11px] leading-snug text-zinc-400">
                Ubah warna, bentuk, font, dan bagian dari “{current.title}” tanpa menulis ulang prompt.
              </span>
            </span>
          </button>
        )}

        {inspire && analysis && colors && current ? (
          <>
            {/* Active source */}
            <div className="rounded-2xl border border-violet-400/25 bg-gradient-to-br from-violet-500/[0.13] to-white/[0.02] p-3.5">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-violet-300/25 bg-violet-500/15 text-violet-100">
                  <FileCode2 className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-200/80">
                    Sumber aktif
                  </p>
                  <p className="mt-0.5 truncate text-[13px] font-semibold text-white" title={analysis.title}>
                    {analysis.title}
                  </p>
                  <p className="truncate font-mono text-[10.5px] text-zinc-500">
                    {inspire.sourceName ?? "kode-tempelan.html"}
                  </p>
                </div>
                <span
                  className="flex shrink-0 items-center gap-1 pt-0.5"
                  title={`Warna efektif: ${colors.primary.toUpperCase()} / ${colors.accent.toUpperCase()}`}
                >
                  <span
                    className="h-5 w-5 rounded-full ring-1 ring-inset ring-white/25"
                    style={{ background: colors.primary }}
                  />
                  <span
                    className="h-5 w-5 rounded-full ring-1 ring-inset ring-white/25"
                    style={{ background: colors.accent }}
                  />
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <MetaChip>{analysis.chars.toLocaleString("id-ID")} karakter</MetaChip>
                <MetaChip>{analysis.sections.length} bagian</MetaChip>
                {analysis.tailwind && <MetaChip>Tailwind</MetaChip>}
                <MetaChip>{analysis.isDark ? "Nuansa gelap" : "Nuansa terang"}</MetaChip>
                {analysis.fonts[0] && <MetaChip>{analysis.fonts[0]}</MetaChip>}
              </div>
              <p className="mt-2 text-[10.5px] leading-relaxed text-zinc-500">
                Tone asli sumber: {analysis.primary.toUpperCase()} / {analysis.accent.toUpperCase()}
              </p>
            </div>

            <details
              key={inspire.sourceId}
              className="group mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.02]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-semibold text-zinc-200 [&::-webkit-details-marker]:hidden">
                <span className="flex items-center gap-1.5">
                  <FileCode2 className="h-3.5 w-3.5 text-violet-300" />
                  Impor kode lain
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-zinc-500 transition group-open:rotate-180" />
              </summary>
              <div className="border-t border-white/[0.06] p-3.5">{importCard}</div>
            </details>

            <div className="my-5 h-px bg-white/[0.06]" />

            {/* Tone */}
            <section>
              <BlockTitle
                icon={<Palette className="h-3.5 w-3.5" />}
                title="Tone Warna"
                right={
                  <span className="font-mono text-[10px] text-zinc-600">
                    {colors.primary.toUpperCase()} / {colors.accent.toUpperCase()}
                  </span>
                }
              />
              <div className="grid grid-cols-2 gap-2 min-[440px]:grid-cols-3">
                <ToneButton
                  name="Asli"
                  primary={analysis.primary}
                  accent={analysis.accent}
                  active={inspire.tone === "original"}
                  onSelect={() => setInspireTone("original")}
                />
                {INSPIRE_TONES.map((tone) => (
                  <ToneButton
                    key={tone.id}
                    name={tone.name}
                    primary={tone.primary}
                    accent={tone.accent}
                    active={inspire.tone === tone.id}
                    onSelect={() => setInspireTone(tone.id)}
                  />
                ))}
              </div>
              <CustomColors
                key={`${inspire.sourceId}:${inspire.customPrimary}:${inspire.customAccent}`}
                initialPrimary={inspire.customPrimary}
                initialAccent={inspire.customAccent}
                active={inspire.tone === "custom"}
                onApply={setInspireCustomColors}
              />
            </section>

            <div className="my-5 h-px bg-white/[0.06]" />

            {/* Geometry */}
            <section>
              <BlockTitle icon={<Shapes className="h-3.5 w-3.5" />} title="Geometri Bentuk" />
              <div className="grid grid-cols-2 gap-2">
                {INSPIRE_GEOMETRIES.map((item) => {
                  const active = inspire.geometry === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={active}
                      title={item.hint}
                      onClick={() => setInspireGeometry(item.id)}
                      className={cx(
                        "flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition",
                        active
                          ? "border-violet-400/60 bg-violet-500/[0.14] ring-1 ring-violet-400/20"
                          : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.15] hover:bg-white/[0.05]",
                      )}
                    >
                      <GeometryGlyph item={item} />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cx(
                            "block truncate text-[12px] font-semibold",
                            active ? "text-white" : "text-zinc-200",
                          )}
                        >
                          {item.name}
                        </span>
                        <span className="block truncate text-[10px] text-zinc-500">{item.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="my-5 h-px bg-white/[0.06]" />

            {/* Typography */}
            <section>
              <BlockTitle icon={<Type className="h-3.5 w-3.5" />} title="Tipografi" />
              <div className="grid grid-cols-2 gap-2">
                {INSPIRE_FONTS.map((font) => {
                  const active = inspire.font === font.id;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      aria-pressed={active}
                      title={font.hint}
                      onClick={() => setInspireFont(font.id)}
                      className={cx(
                        "flex items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition",
                        active
                          ? "border-violet-400/60 bg-violet-500/[0.14] ring-1 ring-violet-400/20"
                          : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.15] hover:bg-white/[0.05]",
                      )}
                    >
                      <FontGlyph font={font} />
                      <span className="min-w-0 flex-1">
                        <span
                          className={cx(
                            "block truncate text-[12px] font-semibold",
                            active ? "text-white" : "text-zinc-200",
                          )}
                        >
                          {font.name}
                        </span>
                        <span className="block truncate text-[10px] text-zinc-500">{font.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            <div className="my-5 h-px bg-white/[0.06]" />

            {/* Active adjustments (command-driven tweaks & semantic text edits) */}
            {activeTweaks.length > 0 || elementEdits.length > 0 ? (
              <>
                <section>
                  <BlockTitle
                    icon={<WandSparkles className="h-3.5 w-3.5" />}
                    title="Penyesuaian Aktif"
                    right={
                      activeTweaks.length > 0 ? (
                        <button
                          type="button"
                          onClick={() => updateInspire({ tweaks: undefined }, "Reset penyesuaian tampilan")}
                          className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100"
                        >
                          <RotateCcw className="h-3 w-3" />
                          Reset penyesuaian
                        </button>
                      ) : undefined
                    }
                  />
                  {activeTweaks.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {activeTweaks.map(({ key, label }) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            const next: InspireTweaks = { ...(inspire.tweaks ?? {}) };
                            delete next[key];
                            const hasAny = (Object.keys(next) as (keyof InspireTweaks)[]).some(
                              (item) => next[item] !== undefined,
                            );
                            updateInspire(
                              { tweaks: hasAny ? next : undefined },
                              `Hapus penyesuaian: ${label}`,
                            );
                          }}
                          aria-label={`Hapus penyesuaian ${label}`}
                          title={`Hapus penyesuaian ${label}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-violet-500/[0.12] py-1 pl-2.5 pr-1.5 text-[11px] font-medium text-violet-100 transition hover:border-violet-400/60 hover:bg-violet-500/20"
                        >
                          {label}
                          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-white/[0.06] text-zinc-300">
                            <X className="h-2.5 w-2.5" />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  {elementEdits.length > 0 && (
                    <ul className={cx("space-y-1.5", activeTweaks.length > 0 && "mt-2.5")}>
                      {elementEdits.map((edit) => {
                        const label = INSPIRE_ELEMENT_LABELS[edit.target];
                        return (
                          <li
                            key={edit.target}
                            className="flex items-start justify-between gap-2 rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px] leading-relaxed"
                          >
                            <span className="min-w-0">
                              <span className="block text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-500">
                                {label}
                              </span>
                              <span className="mt-0.5 block break-words text-zinc-100">{edit.text}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                const rest = (inspire.elementEdits ?? []).filter((item) => item.target !== edit.target);
                                updateInspire(
                                  { elementEdits: rest.length > 0 ? rest : undefined },
                                  `Kembalikan ${label.toLowerCase()}`,
                                );
                              }}
                              aria-label={`Kembalikan ${label.toLowerCase()}`}
                              title={`Kembalikan ${label.toLowerCase()}`}
                              className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                </section>
                <div className="my-5 h-px bg-white/[0.06]" />
              </>
            ) : null}

            {/* Detected sections */}
            <section>
              <BlockTitle
                icon={<Eye className="h-3.5 w-3.5" />}
                title="Bagian Halaman"
                right={
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-zinc-400 ring-1 ring-inset ring-white/[0.06]">
                    {analysis.sections.length - inspire.hiddenSections.filter((key) => analysis.sections.some((s) => s.key === key)).length}
                    /{analysis.sections.length} tampil
                  </span>
                }
              />
              {analysis.sections.length === 0 ? (
                <p className="rounded-xl border border-white/[0.07] bg-white/[0.02] px-3 py-2.5 text-[11.5px] leading-relaxed text-zinc-500">
                  Tidak ada bagian yang terdeteksi otomatis. Kamu tetap bisa mengubah tone, bentuk, font, dan menambah
                  bagian baru.
                </p>
              ) : (
                <ul className="space-y-1.5">
                  {analysis.sections.map((section) => {
                    const hidden = inspire.hiddenSections.includes(section.key);
                    return (
                      <li key={section.key}>
                        <button
                          type="button"
                          aria-pressed={!hidden}
                          aria-label={`${hidden ? "Tampilkan" : "Sembunyikan"} bagian ${section.label}${section.heading ? `: ${section.heading}` : ""}`}
                          title={hidden ? "Klik untuk menampilkan kembali" : "Klik untuk menyembunyikan"}
                          onClick={() => toggleInspireSection(section.key)}
                          className={cx(
                            "flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition",
                            hidden
                              ? "border-white/[0.05] bg-transparent hover:border-white/[0.12]"
                              : "border-white/[0.07] bg-white/[0.025] hover:border-violet-400/35 hover:bg-violet-500/[0.07]",
                          )}
                        >
                          <span
                            className={cx(
                              "flex h-6 w-6 shrink-0 items-center justify-center rounded-lg",
                              hidden ? "bg-white/[0.03] text-zinc-600" : "bg-violet-500/15 text-violet-200",
                            )}
                          >
                            {hidden ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={cx(
                                "block truncate text-[12px]",
                                hidden ? "text-zinc-500 line-through" : "font-semibold text-zinc-100",
                              )}
                            >
                              {section.label}
                            </span>
                            {section.heading && (
                              <span className="block truncate text-[10.5px] text-zinc-500">{section.heading}</span>
                            )}
                          </span>
                          <span
                            className={cx(
                              "shrink-0 text-[10px] font-semibold",
                              hidden ? "text-zinc-600" : "text-violet-300/90",
                            )}
                          >
                            {hidden ? "Sembunyi" : "Tampil"}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <div className="my-5 h-px bg-white/[0.06]" />

            {/* Add sections */}
            <section>
              <BlockTitle
                icon={<Plus className="h-3.5 w-3.5" />}
                title="Tambah Bagian"
                right={
                  <div
                    className="inline-flex items-center rounded-lg border border-white/[0.08] bg-white/[0.03] p-0.5"
                    role="group"
                    aria-label="Bahasa konten bagian tambahan"
                  >
                    <Languages className="mx-1 h-3 w-3 text-zinc-500" aria-hidden="true" />
                    {(["id", "en"] as const).map((code) => {
                      const active = contentLang === code;
                      return (
                        <button
                          key={code}
                          type="button"
                          aria-pressed={active}
                          title={
                            code === "id"
                              ? "Salin bagian tambahan dalam Bahasa Indonesia"
                              : "Salin bagian tambahan dalam Bahasa Inggris"
                          }
                          onClick={() => setInspireContentLang(code)}
                          className={cx(
                            "inline-flex h-6 items-center rounded-md px-2 text-[10.5px] font-semibold transition",
                            active
                              ? "bg-violet-500/25 text-violet-50"
                              : "text-zinc-500 hover:text-zinc-200",
                          )}
                        >
                          {code === "id" ? "ID" : "EN"}
                        </button>
                      );
                    })}
                  </div>
                }
              />
              <p className="mb-2.5 text-[10.5px] leading-relaxed text-zinc-500">
                Copy bagian yang ditambahkan memakai{" "}
                <span className="font-semibold text-zinc-300">
                  {contentLang === "en" ? "Bahasa Inggris" : "Bahasa Indonesia"}
                </span>
                . Ganti bahasa kapan pun — semua section tambahan ikut diperbarui.
              </p>
              <div className="flex flex-wrap gap-1.5">
                {INSPIRE_ADD_SECTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    aria-label={`Tambah bagian ${item.label}`}
                    title={`Tambah bagian ${item.label}`}
                    onClick={() => addInspireSection(item.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.07] bg-white/[0.025] px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-violet-100"
                  >
                    <Plus className="h-3 w-3 text-violet-300" />
                    {item.label}
                  </button>
                ))}
              </div>
              {inspire.addedSections.length > 0 && (
                <ul className="mt-2.5 space-y-1.5">
                  {inspire.addedSections.map((section) => {
                    const meta = INSPIRE_ADD_SECTIONS.find((item) => item.id === section.kind);
                    const label = meta?.label ?? section.kind;
                    return (
                      <li
                        key={section.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2"
                      >
                        <span className="flex min-w-0 items-center gap-2 text-[12px] text-zinc-200">
                          <Sparkles className="h-3 w-3 shrink-0 text-violet-300" />
                          <span className="truncate">Bagian {label}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => removeInspireSection(section.id)}
                          aria-label={`Hapus bagian tambahan ${label}`}
                          title={`Hapus bagian ${label}`}
                          className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <div className="my-5 h-px bg-white/[0.06]" />

            {/* Inline text edits */}
            <section>
              <BlockTitle
                icon={<MousePointerClick className="h-3.5 w-3.5" />}
                title="Edit Teks Langsung"
                right={
                  inspire.textEdits.length > 0 || elementEdits.length > 0 ? (
                    <button
                      type="button"
                      onClick={clearInspireTextEdits}
                      className="inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 text-[10.5px] font-medium text-zinc-400 transition hover:bg-white/[0.05] hover:text-zinc-100"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Reset edit teks
                    </button>
                  ) : undefined
                }
              />
              <p className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3 py-2.5 text-[11.5px] leading-relaxed text-zinc-400">
                Aktifkan tombol <span className="font-semibold text-zinc-200">Edit teks</span> di atas kanvas, lalu klik
                teks mana pun di pratinjau untuk mengubahnya. Tekan{" "}
                <span className="font-mono text-[10.5px] text-zinc-300">Enter</span> untuk menyimpan atau{" "}
                <span className="font-mono text-[10.5px] text-zinc-300">Esc</span> untuk batal.
              </p>
              {inspire.textEdits.length > 0 && (
                <ul className="mt-2 space-y-1.5">
                  {inspire.textEdits.map((edit, index) => (
                    <li
                      key={`${edit.from}:${index}`}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-[11px] leading-relaxed"
                    >
                      <span className="text-zinc-500 line-through">{edit.from}</span>
                      <span className="mx-1.5 text-zinc-600">→</span>
                      <span className="text-zinc-100">{edit.to}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        ) : (
          <section className="mt-5">{importCard}</section>
        )}
      </div>

      {/* Sticky mobile footer */}
      <div className="shrink-0 border-t border-white/[0.06] bg-[#0b0b12]/95 px-4 py-3 backdrop-blur sm:px-5 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileView("result")}
          disabled={!current}
          className="btn-generate flex h-10 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-semibold text-white transition disabled:opacity-40"
        >
          <Eye className="h-4 w-4" />
          Lihat Hasil
        </button>
      </div>
    </div>
  );
}
