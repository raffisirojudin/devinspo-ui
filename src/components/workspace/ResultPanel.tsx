"use client";

import { useEffect, useRef, useState } from "react";
import {
  Bookmark,
  BookmarkCheck,
  Check,
  Code2,
  Copy,
  Download,
  Eye,
  FileArchive,
  FileCode2,
  Gauge,
  History,
  Layers,
  LoaderCircle,
  Package,
  Redo2,
  Undo2,
} from "lucide-react";
import { copyText } from "@/lib/clipboard";
import { cx } from "@/lib/cx";
import { downloadBlob, downloadText, fileNameFor, slugify } from "@/lib/download";
import { buildProjectZip, buildReactExport, fetchTailwindRuntime } from "@/lib/export-project";
import { useWorkspace } from "@/lib/store";
import AuditDialog from "./AuditDialog";
import CodePane from "./CodePane";
import PreviewPane from "./PreviewPane";
import RefineBar from "./RefineBar";
import { EngineTag, IconButton } from "./ui";

export default function ResultPanel() {
  const current = useWorkspace((s) => s.versions[s.currentIndex]);
  const currentIndex = useWorkspace((s) => s.currentIndex);
  const versions = useWorkspace((s) => s.versions);
  const gallery = useWorkspace((s) => s.gallery);
  const rightTab = useWorkspace((s) => s.rightTab);
  const format = useWorkspace((s) => s.format);
  const generating = useWorkspace((s) => s.generating);
  const setRightTab = useWorkspace((s) => s.setRightTab);
  const undo = useWorkspace((s) => s.undo);
  const redo = useWorkspace((s) => s.redo);
  const openDrawer = useWorkspace((s) => s.openDrawer);
  const saveCurrent = useWorkspace((s) => s.saveCurrent);
  const ensureJsx = useWorkspace((s) => s.ensureJsx);
  const showToast = useWorkspace((s) => s.showToast);

  // The "copied" flag is tied to the visible code key, so switching version/tab/format resets it automatically.
  const visibleKey = `${current?.id ?? ""}|${rightTab}|${format}`;
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const copied = copiedKey === visibleKey;
  const [busyAction, setBusyAction] = useState<"copy" | "download" | "zip" | "react" | null>(null);
  const [exportOpen, setExportOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const copyTimer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimer.current) window.clearTimeout(copyTimer.current);
    };
  }, []);

  const flashCopied = () => {
    setCopiedKey(visibleKey);
    if (copyTimer.current) window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopiedKey(null), 1800);
  };

  /** Resolve the code for the currently visible format, converting to JSX on demand. */
  const resolveVisibleCode = async (): Promise<{ code: string; ext: "html" | "jsx" } | null> => {
    if (!current) return null;
    const wantJsx = rightTab === "code" && format === "jsx";
    if (!wantJsx) return { code: current.html, ext: "html" };
    if (current.jsx) return { code: current.jsx, ext: "jsx" };
    await ensureJsx();
    const latest = useWorkspace.getState();
    const version = latest.versions[latest.currentIndex];
    if (version?.jsx) return { code: version.jsx, ext: "jsx" };
    showToast("Kode React belum siap. Coba lagi sebentar lagi.", "info");
    return null;
  };

  const handleCopy = async () => {
    if (!current || busyAction) return;
    setBusyAction("copy");
    try {
      const resolved = await resolveVisibleCode();
      if (!resolved) return;
      const ok = await copyText(resolved.code);
      if (ok) {
        flashCopied();
        showToast(
          resolved.ext === "jsx" ? "Kode React JSX disalin ke clipboard." : "Kode HTML disalin ke clipboard.",
          "success",
        );
      } else {
        showToast("Browser menolak akses clipboard. Buka tab Kode lalu salin secara manual.", "error");
      }
    } finally {
      setBusyAction(null);
    }
  };

  const handleDownload = async () => {
    if (!current || busyAction) return;
    setBusyAction("download");
    try {
      const resolved = await resolveVisibleCode();
      if (!resolved) return;
      const base = current.spec?.brandName || current.title || "design";
      const fileName = fileNameFor(base, resolved.ext);
      downloadText(
        fileName,
        resolved.code,
        resolved.ext === "jsx" ? "text/plain" : "text/html",
      );
      showToast(`${fileName} berhasil diunduh.`, "success");
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportZip = async () => {
    if (!current || busyAction) return;
    setExportOpen(false);
    setBusyAction("zip");
    try {
      const tailwindRuntime = await fetchTailwindRuntime();
      const zip = buildProjectZip(current, { tailwindRuntime });
      const buffer = zip.bytes.buffer.slice(
        zip.bytes.byteOffset,
        zip.bytes.byteOffset + zip.bytes.byteLength,
      ) as ArrayBuffer;
      downloadBlob(zip.fileName, new Blob([buffer], { type: "application/zip" }));
      showToast(
        tailwindRuntime
          ? `${zip.fileName} diunduh — Tailwind lokal + konfigurasi CLI + komponen React.`
          : `${zip.fileName} diunduh tanpa CDN (butuh build Tailwind CLI sekali jalan).`,
        "success",
      );
    } catch {
      showToast("Gagal membuat arsip proyek. Coba lagi.", "error");
    } finally {
      setBusyAction(null);
    }
  };

  const handleExportReact = async () => {
    if (!current || busyAction) return;
    setExportOpen(false);
    setBusyAction("react");
    try {
      const code = buildReactExport(current);
      const base = current.spec?.brandName || current.title || "design";
      const fileName = `${slugify(base)}-component.jsx`;
      downloadText(fileName, code, "text/plain");
      showToast(`${fileName} diunduh — props konten terpisah siap ditempel.`, "success");
    } catch {
      showToast("Gagal menyiapkan komponen React. Coba lagi.", "error");
    } finally {
      setBusyAction(null);
    }
  };

  const saved = !!current && gallery.some((item) => item.html === current.html);
  const canUndo = currentIndex > 0 && !generating;
  const canRedo = currentIndex < versions.length - 1 && !generating;
  const hasCurrent = !!current;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {/* Toolbar */}
      <header className="relative z-40 flex h-[52px] shrink-0 items-center justify-between gap-1.5 border-b border-white/[0.06] bg-[#0a0a11]/85 px-2 backdrop-blur sm:gap-2 sm:px-4">
        <div
          className="inline-flex shrink-0 items-center rounded-xl border border-white/[0.06] bg-white/[0.03] p-1"
          role="tablist"
          aria-label="Tampilan hasil"
        >
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === "preview"}
            onClick={() => setRightTab("preview")}
            className={cx(
              "inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[11.5px] font-semibold transition sm:px-3",
              rightTab === "preview" ? "bg-white/[0.1] text-white shadow-sm" : "text-zinc-500 hover:text-zinc-200",
            )}
          >
            <Eye className="h-3.5 w-3.5" />
            Preview
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={rightTab === "code"}
            onClick={() => setRightTab("code")}
            className={cx(
              "inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[11.5px] font-semibold transition sm:px-3",
              rightTab === "code" ? "bg-white/[0.1] text-white shadow-sm" : "text-zinc-500 hover:text-zinc-200",
            )}
          >
            <Code2 className="h-3.5 w-3.5" />
            Kode
          </button>
        </div>

        <div className="mx-2 hidden min-w-0 flex-1 items-center gap-2 lg:flex">
          {current && (
            <>
              <EngineTag engine={current.engine} />
              {current.inspire && (
                <span
                  title="Desain diedit lewat Mode Inspirasi"
                  className="inline-flex shrink-0 items-center gap-1 rounded-full border border-violet-400/25 bg-violet-500/[0.12] px-2 py-0.5 text-[10px] font-semibold text-violet-100"
                >
                  <Layers className="h-2.5 w-2.5" />
                  Mode Inspirasi
                </span>
              )}
              <span className="truncate text-[12px] text-zinc-400" title={current.title}>
                {current.title}
              </span>
            </>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-px sm:gap-1">
          <IconButton label="Undo — kembali ke versi sebelumnya" onClick={undo} disabled={!canUndo}>
            <Undo2 className="h-4 w-4" />
          </IconButton>
          <IconButton label="Redo — maju ke versi berikutnya" onClick={redo} disabled={!canRedo}>
            <Redo2 className="h-4 w-4" />
          </IconButton>

          <span className="mx-0.5 hidden h-5 w-px bg-white/[0.08] sm:block" aria-hidden="true" />

          <IconButton
            label={`Riwayat versi (${versions.length})`}
            onClick={() => openDrawer("history")}
            active={false}
          >
            <span className="relative">
              <History className="h-4 w-4" />
              {versions.length > 1 && (
                <span className="absolute -right-2 -top-1.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-violet-500 px-0.5 font-mono text-[8.5px] font-bold leading-none text-white">
                  {versions.length}
                </span>
              )}
            </span>
          </IconButton>

          <IconButton
            label={saved ? "Sudah tersimpan di galeri inspirasi" : "Simpan ke galeri inspirasi"}
            onClick={saveCurrent}
            disabled={!hasCurrent || generating}
            active={saved}
            tone="accent"
          >
            {saved ? <BookmarkCheck className="h-4 w-4 text-violet-300" /> : <Bookmark className="h-4 w-4" />}
          </IconButton>

          <span className="mx-0.5 hidden h-5 w-px bg-white/[0.08] sm:block" aria-hidden="true" />

          <IconButton
            label="Audit otomatis — SEO, aksesibilitas, performa"
            onClick={() => setAuditOpen(true)}
            disabled={!hasCurrent || generating}
            active={auditOpen}
          >
            <Gauge className="h-4 w-4" />
          </IconButton>

          <button
            type="button"
            onClick={() => void handleCopy()}
            disabled={!hasCurrent || generating || busyAction !== null}
            title="Salin kode sesuai tab yang aktif"
            className={cx(
              "inline-flex h-7 items-center gap-1.5 rounded-lg border px-2 text-[11.5px] font-semibold transition disabled:pointer-events-none disabled:opacity-35 sm:h-8",
              copied
                ? "border-emerald-400/35 bg-emerald-400/[0.12] text-emerald-100"
                : "border-white/[0.08] bg-white/[0.04] text-zinc-200 hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white",
            )}
          >
            {busyAction === "copy" ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-app-spin" />
            ) : copied ? (
              <Check className="h-3.5 w-3.5" strokeWidth={2.6} />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">{copied ? "Tersalin" : "Salin"}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setExportOpen((open) => !open)}
              disabled={!hasCurrent || generating || busyAction !== null}
              aria-haspopup="menu"
              aria-expanded={exportOpen}
              title="Ekspor proyek siap pakai (.zip) atau komponen React"
              className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] px-2 text-[11.5px] font-semibold text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white disabled:pointer-events-none disabled:opacity-35 sm:h-8"
            >
              {busyAction === "zip" || busyAction === "react" ? (
                <LoaderCircle className="h-3.5 w-3.5 animate-app-spin" />
              ) : (
                <FileArchive className="h-3.5 w-3.5" />
              )}
              <span className="hidden sm:inline">Ekspor</span>
            </button>
            {exportOpen && (
              <>
                <button
                  type="button"
                  aria-label="Tutup menu ekspor"
                  onClick={() => setExportOpen(false)}
                  className="fixed inset-0 z-30 cursor-default"
                  tabIndex={-1}
                />
                <div
                  role="menu"
                  aria-label="Pilihan ekspor"
                  className="absolute right-0 top-full z-40 mt-1.5 w-[270px] overflow-hidden rounded-xl border border-white/[0.1] bg-[#0e0e18] p-1 shadow-2xl shadow-black/60"
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleExportZip()}
                    className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-violet-500/15"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-500/15 text-violet-200">
                      <Package className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11.5px] font-semibold text-zinc-100">
                        Proyek siap pakai (.zip)
                      </span>
                      <span className="mt-0.5 block text-[10.5px] leading-snug text-zinc-500">
                        index.html + Tailwind lokal/CLI + komponen React dengan props terpisah
                      </span>
                    </span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => void handleExportReact()}
                    className="flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition hover:bg-violet-500/15"
                  >
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-200">
                      <FileCode2 className="h-3.5 w-3.5" />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[11.5px] font-semibold text-zinc-100">
                        Komponen React (.jsx)
                      </span>
                      <span className="mt-0.5 block text-[10.5px] leading-snug text-zinc-500">
                        Satu file siap tempel dengan objek defaultContent terpisah
                      </span>
                    </span>
                  </button>
                </div>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={!hasCurrent || generating || busyAction !== null}
            title="Unduh kode sebagai file"
            className="btn-generate inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[11.5px] font-semibold text-white transition disabled:pointer-events-none disabled:opacity-40 sm:h-8 sm:px-2.5"
          >
            {busyAction === "download" ? (
              <LoaderCircle className="h-3.5 w-3.5 animate-app-spin" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            <span className="hidden md:inline">Unduh</span>
          </button>
        </div>
      </header>

      {/* Main pane */}
      <div className="relative min-h-0 flex-1">{rightTab === "preview" ? <PreviewPane /> : <CodePane />}</div>

      {/* Refine / follow-up */}
      <RefineBar />

      {auditOpen && <AuditDialog onClose={() => setAuditOpen(false)} />}
    </div>
  );
}
