"use client";

import { useState, type ComponentType, type KeyboardEvent, type ReactNode } from "react";
import {
  Check,
  CornerDownLeft,
  Eraser,
  Layers,
  Link2,
  LoaderCircle,
  Lock,
  Megaphone,
  Palette,
  Shapes,
  ShoppingBag,
  Sparkles,
  Ticket,
  User,
  WandSparkles,
} from "lucide-react";
import { normalizeHex } from "@/lib/colors";
import { cx } from "@/lib/cx";
import { CATEGORIES, EXAMPLE_PROMPTS, PALETTES, STYLES } from "@/lib/presets";
import { useWorkspace } from "@/lib/store";
import type { CategoryId } from "@/lib/types";
import { StyleSwatch } from "./StyleSwatch";

const CATEGORY_ICONS: Record<CategoryId, ComponentType<{ className?: string }>> = {
  saas: Layers,
  portfolio: User,
  ecommerce: ShoppingBag,
  agency: Megaphone,
  event: Ticket,
};

function GroupHead({
  icon,
  title,
  locked,
  badge = true,
}: {
  icon: ReactNode;
  title: string;
  locked?: boolean;
  badge?: boolean;
}) {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
        <span className="text-violet-300/90">{icon}</span>
        {title}
      </div>
      {badge && (
        <span
          title={
            locked
              ? "Pilihan manual terkunci sampai teks prompt diubah."
              : "Mengikuti kata kunci di prompt. Klik salah satu pilihan untuk mengunci secara manual."
          }
          className={cx(
            "inline-flex cursor-help items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset",
            locked
              ? "bg-violet-500/15 text-violet-200 ring-violet-400/30"
              : "bg-white/[0.03] text-zinc-500 ring-white/[0.06]",
          )}
        >
          {locked ? <Lock className="h-2.5 w-2.5" /> : <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" />}
          {locked ? "Manual" : "Auto"}
        </span>
      )}
    </div>
  );
}

export default function PromptPanel() {
  const inputs = useWorkspace((s) => s.inputs);
  const locks = useWorkspace((s) => s.locks);
  const generating = useWorkspace((s) => s.generating);
  const generatingKind = useWorkspace((s) => s.generatingKind);
  const engineInfo = useWorkspace((s) => s.engineInfo);

  const setPrompt = useWorkspace((s) => s.setPrompt);
  const setReference = useWorkspace((s) => s.setReference);
  const setStyle = useWorkspace((s) => s.setStyle);
  const setCategory = useWorkspace((s) => s.setCategory);
  const setPalette = useWorkspace((s) => s.setPalette);
  const setCustomColor = useWorkspace((s) => s.setCustomColor);
  const applyExample = useWorkspace((s) => s.applyExample);
  const generate = useWorkspace((s) => s.generate);

  const activePreset = PALETTES.find((p) => p.id === inputs.paletteId);
  const swatchPrimary = activePreset?.primary ?? inputs.customColor;
  const swatchAccent = activePreset?.accent ?? "#f59e0b";

  // Draft is derived from the store color: any external change (palette click, AI sync) resets it automatically.
  const [hexEdit, setHexEdit] = useState<{ base: string; value: string; error: boolean } | null>(null);
  const hexDraft =
    hexEdit && hexEdit.base === inputs.customColor ? hexEdit.value : inputs.customColor.replace("#", "");
  const hexError = !!hexEdit && hexEdit.base === inputs.customColor && hexEdit.error;

  const draftNormalized = normalizeHex(
    hexDraft.trim().startsWith("#") ? hexDraft.trim() : `#${hexDraft.trim()}`,
  );
  const pickerValue = draftNormalized ?? inputs.customColor;

  const commitHex = () => {
    const raw = hexDraft.trim();
    if (!raw) {
      setHexEdit(null);
      return;
    }
    const normalized = normalizeHex(raw.startsWith("#") ? raw : `#${raw}`);
    if (!normalized) {
      setHexEdit({ base: inputs.customColor, value: hexDraft, error: true });
      return;
    }
    setHexEdit(null);
    setCustomColor(normalized);
  };

  const handlePromptKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void generate();
    }
  };

  const isGenerating = generating && generatingKind === "generate";
  const promptLength = inputs.prompt.length;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-5 sm:px-5">
        {/* Header */}
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-violet-300/80">Ruang Brief</p>
          <h1 className="mt-1.5 font-display text-[21px] font-bold leading-tight tracking-tight text-white">
            Apa yang mau kamu bangun?
          </h1>
          <p className="mt-1.5 text-[13px] leading-relaxed text-zinc-400">
            Tulis idemu dalam bahasa sehari-hari, atau atur gaya, kategori, dan palet warna di bawah.
          </p>
        </div>

        {/* Prompt */}
        <section className="mt-5">
          <div className="mb-2 flex items-center justify-between gap-2">
            <label htmlFor="prompt-input" className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
              <WandSparkles className="h-3.5 w-3.5 text-violet-300" />
              Prompt
            </label>
            {promptLength > 0 && (
              <span className="font-mono text-[10px] text-zinc-600">{promptLength} karakter</span>
            )}
          </div>
          <div className="rounded-2xl border border-white/[0.08] bg-[#0f0f18] transition focus-within:border-violet-400/50 focus-within:ring-2 focus-within:ring-violet-500/15">
            <textarea
              id="prompt-input"
              value={inputs.prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={handlePromptKeyDown}
              rows={5}
              spellCheck={false}
              placeholder="Contoh: Landing page SaaS manajemen proyek bergaya modern dark, warna neon ungu, ada pricing 3 kolom, testimoni, dan FAQ…"
              className="scroll-slim block max-h-64 min-h-[132px] w-full resize-none bg-transparent px-4 pb-2 pt-3.5 text-[13.5px] leading-relaxed text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
            />
            <div className="flex items-center justify-between gap-2 px-3.5 pb-3">
              <span className="hidden items-center gap-1.5 text-[10.5px] text-zinc-600 sm:inline-flex">
                <CornerDownLeft className="h-3 w-3" />
                Ctrl/⌘ + Enter untuk generate
              </span>
              <div className="ml-auto flex items-center gap-1">
                {promptLength > 0 && (
                  <button
                    type="button"
                    onClick={() => setPrompt("")}
                    className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-500 transition hover:bg-white/[0.05] hover:text-zinc-200"
                  >
                    <Eraser className="h-3 w-3" />
                    Bersihkan
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Examples */}
          <div className="mt-3">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-zinc-500">Coba ide cepat</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {EXAMPLE_PROMPTS.map((example) => (
                <button
                  key={example.label}
                  type="button"
                  title={example.prompt}
                  onClick={() => applyExample(example.prompt)}
                  className="rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[11.5px] text-zinc-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-violet-100"
                >
                  {example.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="my-5 h-px bg-white/[0.06]" />

        {/* Style */}
        <section>
          <GroupHead icon={<Shapes className="h-3.5 w-3.5" />} title="Gaya Visual" locked={locks.style} />
          <div className="grid grid-cols-2 gap-2">
            {STYLES.map((style) => {
              const active = inputs.style === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setStyle(style.id)}
                  className={cx(
                    "group relative flex items-center gap-2.5 rounded-xl border p-2 text-left transition",
                    active
                      ? "border-violet-400/60 bg-violet-500/[0.12] ring-1 ring-violet-400/25"
                      : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.15] hover:bg-white/[0.05]",
                  )}
                >
                  <StyleSwatch style={style.id} primary={swatchPrimary} accent={swatchAccent} />
                  <span className="min-w-0 flex-1">
                    <span
                      className={cx(
                        "block truncate text-xs font-semibold",
                        active ? "text-white" : "text-zinc-200 group-hover:text-white",
                      )}
                    >
                      {style.name}
                    </span>
                    <span className="mt-0.5 block truncate text-[10px] leading-snug text-zinc-500">
                      {style.tagline}
                    </span>
                  </span>
                  {active && (
                    <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-violet-500 text-white shadow">
                      <Check className="h-2.5 w-2.5" strokeWidth={3.5} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <div className="my-5 h-px bg-white/[0.06]" />

        {/* Category */}
        <section>
          <GroupHead icon={<Layers className="h-3.5 w-3.5" />} title="Kategori" locked={locks.category} />
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((category) => {
              const active = inputs.category === category.id;
              const Icon = CATEGORY_ICONS[category.id];
              return (
                <button
                  key={category.id}
                  type="button"
                  aria-pressed={active}
                  title={category.description}
                  onClick={() => setCategory(category.id)}
                  className={cx(
                    "inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] font-medium transition",
                    active
                      ? "border-violet-400/60 bg-violet-500/20 text-white ring-1 ring-violet-400/25"
                      : "border-white/[0.07] bg-white/[0.025] text-zinc-300 hover:border-white/[0.15] hover:bg-white/[0.05] hover:text-white",
                  )}
                >
                  <Icon className={cx("h-3.5 w-3.5", active ? "text-violet-200" : "text-zinc-500")} />
                  {category.name}
                </button>
              );
            })}
          </div>
        </section>

        <div className="my-5 h-px bg-white/[0.06]" />

        {/* Palette */}
        <section>
          <GroupHead icon={<Palette className="h-3.5 w-3.5" />} title="Palet Warna" locked={locks.palette} />
          <div className="grid grid-cols-5 gap-2">
            {PALETTES.map((preset) => {
              const active = inputs.paletteId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={active}
                  title={`${preset.name} · ${preset.primary} / ${preset.accent}`}
                  onClick={() => setPalette(preset.id)}
                  className={cx(
                    "group flex flex-col items-center gap-1.5 rounded-xl border px-1 pb-1.5 pt-2 transition",
                    active
                      ? "border-violet-400/60 bg-violet-500/[0.1]"
                      : "border-white/[0.06] bg-white/[0.02] hover:border-white/[0.15] hover:bg-white/[0.05]",
                  )}
                >
                  <span
                    className={cx(
                      "flex h-7 w-7 items-center justify-center rounded-full p-[2.5px] transition",
                      active ? "bg-[conic-gradient(from_140deg,#a78bfa,#38bdf8,#a78bfa)]" : "bg-transparent",
                    )}
                  >
                    <span
                      className="flex h-full w-full items-center justify-center rounded-full ring-1 ring-inset ring-white/15"
                      style={{ background: `linear-gradient(135deg, ${preset.primary} 52%, ${preset.accent} 52%)` }}
                    >
                      {active && (
                        <Check className="h-3.5 w-3.5 text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.7)]" strokeWidth={3} />
                      )}
                    </span>
                  </span>
                  <span
                    className={cx(
                      "w-full truncate text-center text-[10px] leading-tight",
                      active ? "font-semibold text-violet-100" : "text-zinc-500 group-hover:text-zinc-300",
                    )}
                  >
                    {preset.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Custom hex */}
          <div
            className={cx(
              "mt-2.5 flex items-center gap-2 rounded-xl border p-2 transition",
              inputs.paletteId === "custom"
                ? "border-violet-400/50 bg-violet-500/[0.07]"
                : "border-white/[0.07] bg-white/[0.02]",
            )}
          >
            <input
              type="color"
              value={pickerValue}
              onChange={(event) => {
                setHexEdit(null);
                setCustomColor(event.target.value);
              }}
              aria-label="Pilih warna kustom"
              title="Pilih warna kustom"
              className="color-input h-8 w-8 shrink-0 rounded-[10px]"
            />
            <div className="relative min-w-0 flex-1">
              <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 font-mono text-[11px] text-zinc-500">
                #
              </span>
              <input
                value={hexDraft.replace(/^#/, "")}
                onChange={(event) => {
                  const value = event.target.value.replace(/[^0-9a-fA-F]/g, "").slice(0, 6);
                  setHexEdit({ base: inputs.customColor, value, error: false });
                }}
                onBlur={commitHex}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    commitHex();
                  }
                }}
                maxLength={6}
                spellCheck={false}
                autoComplete="off"
                aria-label="Kode hex warna kustom"
                aria-invalid={hexError}
                placeholder="6366f1"
                className={cx(
                  "h-8 w-full rounded-lg border bg-[#0c0c14] pl-6 pr-2 font-mono text-[12px] uppercase tracking-wide text-zinc-100 placeholder:text-zinc-600 focus:outline-none",
                  hexError
                    ? "border-rose-400/60 focus:border-rose-400"
                    : "border-white/[0.07] focus:border-violet-400/50",
                )}
              />
            </div>
            <button
              type="button"
              onClick={commitHex}
              className="h-8 shrink-0 rounded-lg border border-white/[0.08] bg-white/[0.05] px-2.5 text-[11.5px] font-semibold text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white"
            >
              Terapkan
            </button>
          </div>
          {hexError ? (
            <p className="mt-1.5 text-[11px] text-rose-300">Format hex belum valid. Contoh: 6366F1 atau #0EA5E9.</p>
          ) : (
            <p className="mt-1.5 text-[11px] text-zinc-600">
              {inputs.paletteId === "custom" ? (
                <span className="text-violet-300/90">Warna kustom aktif · {inputs.customColor.toUpperCase()}</span>
              ) : (
                "Punya warna brand sendiri? Tulis kode hex atau pilih lewat pemilih warna."
              )}
            </p>
          )}
        </section>

        <div className="my-5 h-px bg-white/[0.06]" />

        {/* Reference */}
        <section>
          <GroupHead icon={<Link2 className="h-3.5 w-3.5" />} title="Referensi gaya (opsional)" badge={false} />
          <div className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0f0f18] px-3 transition focus-within:border-violet-400/50 focus-within:ring-2 focus-within:ring-violet-500/15">
            <Link2 className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
            <input
              value={inputs.reference}
              onChange={(event) => setReference(event.target.value)}
              placeholder="cth. seperti Linear.app atau Stripe"
              spellCheck={false}
              autoComplete="off"
              aria-label="Referensi gaya"
              className="h-10 min-w-0 flex-1 bg-transparent text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none"
            />
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-600">
            Sebut nama situs atau suasana yang kamu suka — dipakai sebagai acuan arah visual.
          </p>
        </section>
      </div>

      {/* Sticky footer */}
      <div className="shrink-0 border-t border-white/[0.06] bg-[#0b0b12]/95 px-4 pb-4 pt-3.5 backdrop-blur sm:px-5">
        <button
          type="button"
          onClick={() => void generate()}
          disabled={generating}
          className="btn-generate flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[14px] font-semibold text-white transition active:scale-[0.995]"
        >
          {generating ? (
            <LoaderCircle className="h-[18px] w-[18px] animate-app-spin" />
          ) : (
            <Sparkles className="h-[18px] w-[18px]" />
          )}
          {isGenerating
            ? "Merancang desain…"
            : generating
              ? "Sedang memproses…"
              : "Generate Design"}
          {!generating && (
            <span className="ml-1 hidden rounded-md bg-white/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-white/85 sm:inline">
              Ctrl ↵
            </span>
          )}
        </button>
        <p className="mt-2 text-center text-[11px] text-zinc-500">
          {engineInfo?.engine === "ai"
            ? engineInfo.quotaExhausted
              ? `AI ${engineInfo.provider ?? ""} siap · kuota harian habis, permintaan berikutnya memakai mesin lokal`
              : `Ditenagai ${engineInfo.provider ?? "AI"}${engineInfo.model ? ` · ${engineInfo.model}` : ""}`
            : engineInfo?.available && !engineInfo.unlocked
              ? "Mesin lokal aktif · Mode AI terkunci — buka lewat badge di kanan atas."
              : "Mesin lokal aktif — generator bawaan siap dipakai."}
        </p>
      </div>
    </div>
  );
}
