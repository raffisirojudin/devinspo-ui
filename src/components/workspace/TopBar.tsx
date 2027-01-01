"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { Bookmark, Bot, Cpu, DatabaseBackup, LoaderCircle, Lock, Sparkles, Upload } from "lucide-react";
import { cx } from "@/lib/cx";
import { useWorkspace } from "@/lib/store";
import AiAccessDialog from "./AiAccessDialog";

export default function TopBar() {
  const engineInfo = useWorkspace((s) => s.engineInfo);
  const galleryCount = useWorkspace((s) => s.gallery.length);
  const openDrawer = useWorkspace((s) => s.openDrawer);
  const generating = useWorkspace((s) => s.generating);
  const exportWorkspace = useWorkspace((s) => s.exportWorkspace);
  const importWorkspace = useWorkspace((s) => s.importWorkspace);
  const showToast = useWorkspace((s) => s.showToast);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const importRef = useRef<HTMLInputElement>(null);

  const handleImportFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (file.size > 12 * 1024 * 1024) {
      showToast("File backup melebihi 12 MB.", "error");
      return;
    }
    try {
      const text = await file.text();
      importWorkspace(text);
    } catch {
      showToast("Gagal membaca file backup. Pastikan file JSON yang valid.", "error");
    }
  };

  const loading = !engineInfo;
  const isAi = engineInfo?.engine === "ai";
  const quotaOut = isAi && Boolean(engineInfo?.quotaExhausted);
  const locked = !loading && !isAi && Boolean(engineInfo?.available);
  const localOnly = !loading && !isAi && !locked;

  const aiLabel = `${engineInfo?.provider ?? "AI"}${engineInfo?.model ? ` · ${engineInfo.model}` : ""}`;
  const badgeTitle = loading
    ? "Memeriksa mesin generator…"
    : isAi
      ? `Mode AI aktif: ${aiLabel}${quotaOut ? " · kuota harian habis" : ""}. Klik untuk mengelola.`
      : locked
        ? "Mode AI terkunci — klik untuk membuka dengan password."
        : "Mesin lokal aktif — mode AI belum dikonfigurasi di server ini.";

  return (
    <>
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
            onClick={() => setAiDialogOpen(true)}
            title={badgeTitle}
            aria-label={badgeTitle}
            aria-haspopup="dialog"
            className={cx(
              "inline-flex h-8 items-center gap-1.5 rounded-full border px-2.5 text-[11.5px] font-medium transition sm:gap-2 sm:px-3",
              loading && "border-white/[0.07] bg-white/[0.03] text-zinc-400",
              isAi &&
                !quotaOut &&
                "border-cyan-400/25 bg-cyan-400/[0.08] text-cyan-100 hover:border-cyan-300/40 hover:bg-cyan-400/[0.14]",
              quotaOut &&
                "border-amber-400/25 bg-amber-400/[0.08] text-amber-100 hover:border-amber-300/40 hover:bg-amber-400/[0.14]",
              locked &&
                "border-violet-400/25 bg-violet-500/[0.09] text-violet-100 hover:border-violet-300/45 hover:bg-violet-500/[0.16]",
              localOnly &&
                "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-100 hover:border-emerald-300/35 hover:bg-emerald-400/[0.12]",
            )}
          >
            {loading ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-app-spin" />
            ) : isAi ? (
              <Bot className="h-3.5 w-3.5" />
            ) : locked ? (
              <Lock className="h-3.5 w-3.5" />
            ) : (
              <Cpu className="h-3.5 w-3.5" />
            )}
            {!loading && (
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                {isAi && !quotaOut && (
                  <span className="absolute inline-flex h-full w-full animate-pulse-ring rounded-full bg-cyan-300 opacity-60" />
                )}
                <span
                  className={cx(
                    "relative inline-flex h-1.5 w-1.5 rounded-full",
                    quotaOut
                      ? "bg-amber-300"
                      : isAi
                        ? "bg-cyan-300"
                        : locked
                          ? "bg-violet-300"
                          : "bg-emerald-400",
                  )}
                />
              </span>
            )}
            <span className="sm:hidden">{loading ? "…" : isAi || locked ? "AI" : "Lokal"}</span>
            <span className="hidden max-w-[170px] truncate sm:inline">
              {loading
                ? "Memeriksa mesin…"
                : isAi
                  ? `AI · ${engineInfo.model ?? engineInfo.provider ?? "aktif"}`
                  : locked
                    ? "Buka Mode AI"
                    : "Mesin Lokal"}
            </span>
          </button>

          <button
            type="button"
            onClick={exportWorkspace}
            disabled={generating}
            title="Ekspor backup workspace (.json): galeri, riwayat versi, chat, dan state Mode Inspirasi"
            aria-label="Ekspor backup workspace sebagai file JSON"
            className="inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 text-[11.5px] font-semibold text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white disabled:pointer-events-none disabled:opacity-40 sm:px-3"
          >
            <DatabaseBackup className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Backup</span>
          </button>

          <input
            ref={importRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            aria-label="Pilih file backup JSON untuk dipulihkan"
            onChange={(event) => void handleImportFile(event)}
          />
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            disabled={generating}
            title="Pulihkan workspace dari file backup JSON"
            aria-label="Pulihkan workspace dari file backup JSON"
            className="inline-flex h-8 items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-2.5 text-[11.5px] font-semibold text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-white disabled:pointer-events-none disabled:opacity-40 sm:px-3"
          >
            <Upload className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Pulihkan</span>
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

      {aiDialogOpen && <AiAccessDialog onClose={() => setAiDialogOpen(false)} />}
    </>
  );
}
