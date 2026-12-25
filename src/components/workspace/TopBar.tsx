"use client";

import { Bookmark, Bot, Cpu, LoaderCircle, Sparkles } from "lucide-react";
import { cx } from "@/lib/cx";
import { useWorkspace } from "@/lib/store";

export default function TopBar() {
  const engineInfo = useWorkspace((s) => s.engineInfo);
  const galleryCount = useWorkspace((s) => s.gallery.length);
  const openDrawer = useWorkspace((s) => s.openDrawer);
  const showToast = useWorkspace((s) => s.showToast);

  const isAi = engineInfo?.engine === "ai";
  const badgeTitle = !engineInfo
    ? "Memeriksa mesin generator…"
    : isAi
      ? `Mesin AI aktif: ${engineInfo.provider ?? "AI"}${engineInfo.model ? ` · ${engineInfo.model}` : ""}`
      : "Mesin lokal aktif (tanpa API key). Tambahkan API key di .env.local untuk mengaktifkan AI.";

  const handleEngineClick = () => {
    if (!engineInfo) return;
    if (isAi) {
      showToast(
        `Mesin AI aktif: ${engineInfo.provider ?? "AI"}${engineInfo.model ? ` · ${engineInfo.model}` : ""}.`,
        "info",
      );
    } else {
      showToast(
        "Mesin lokal aktif — tanpa API key. Tambahkan API key di .env.local untuk mengaktifkan AI.",
        "info",
      );
    }
  };

  return (
    <header className="relative z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#090910]/85 px-3 backdrop-blur-xl sm:h-16 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
        <div className="btn-generate relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
          <Sparkles className="h-[18px] w-[18px] text-white" strokeWidth={2.2} />
        </div>
        <div className="min-w-0 leading-none">
          <div className="flex items-center gap-1.5">
            <span className="font-display text-[17px] font-bold tracking-tight text-white">DevInspo</span>
            <span className="rounded-md bg-violet-500/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-violet-200 ring-1 ring-inset ring-violet-400/25">
              UI
            </span>
          </div>
          <p className="mt-1 hidden truncate text-[11px] text-zinc-500 md:block">
            Inspirasi desain &amp; kode landing page dalam hitungan detik
          </p>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={handleEngineClick}
          title={badgeTitle}
          aria-label={badgeTitle}
          className={cx(
            "inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium transition sm:gap-2 sm:px-3",
            !engineInfo
              ? "border-white/[0.07] bg-white/[0.03] text-zinc-400"
              : isAi
                ? "border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-100 hover:border-cyan-300/40 hover:bg-cyan-400/[0.14]"
                : "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-100 hover:border-emerald-300/35 hover:bg-emerald-400/[0.12]",
          )}
        >
          {!engineInfo ? (
            <LoaderCircle className="h-3.5 w-3.5 animate-app-spin" />
          ) : isAi ? (
            <Bot className="h-3.5 w-3.5" />
          ) : (
            <Cpu className="h-3.5 w-3.5" />
          )}
          {engineInfo && (
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              {isAi && (
                <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-cyan-300 opacity-60" />
              )}
              <span
                className={cx(
                  "relative inline-flex h-1.5 w-1.5 rounded-full",
                  isAi ? "bg-cyan-300" : "bg-emerald-400",
                )}
              />
            </span>
          )}
          <span className="sm:hidden">
            {!engineInfo ? "…" : isAi ? "AI" : "Lokal"}
          </span>
          <span className="hidden max-w-[170px] truncate sm:inline">
            {!engineInfo
              ? "Memeriksa mesin…"
              : isAi
                ? `AI · ${engineInfo.model ?? engineInfo.provider ?? "aktif"}`
                : "Mesin Lokal"}
          </span>
        </button>

        <button
          type="button"
          onClick={() => openDrawer("gallery")}
          className="relative inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 text-[11.5px] font-semibold text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white sm:px-3"
          title="Buka galeri inspirasi tersimpan"
        >
          <Bookmark className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Galeri</span>
          {galleryCount > 0 && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-500/25 px-1 font-mono text-[10px] font-semibold text-violet-100">
              {galleryCount}
            </span>
          )}
        </button>
      </div>
    </header>
  );
}
