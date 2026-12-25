"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Braces, CircleAlert, FileCode2, LoaderCircle, RefreshCw, WandSparkles } from "lucide-react";
import { cx } from "@/lib/cx";
import { fileNameFor } from "@/lib/download";
import { countLines, formatBytes } from "@/lib/format";
import { escapeHtml, highlightCode } from "@/lib/highlight";
import { useWorkspace } from "@/lib/store";
import type { OutputFormat } from "@/lib/types";

function useHighlighted(code: string, format: OutputFormat): { html: string; pending: boolean } {
  const key = `${format}\u0000${code}`;
  const [state, setState] = useState<{ key: string; html: string }>({ key: "", html: "" });

  useEffect(() => {
    if (!code) return;
    let cancelled = false;
    highlightCode(code, format)
      .then((html) => {
        if (!cancelled) setState({ key, html });
      })
      .catch(() => {
        if (!cancelled) setState({ key, html: escapeHtml(code) });
      });
    return () => {
      cancelled = true;
    };
  }, [code, format, key]);

  if (!code) return { html: "", pending: false };
  if (state.key === key) return { html: state.html, pending: false };
  return { html: escapeHtml(code), pending: true };
}

/* ------------------------------------------------------------------ */
/* Streaming view                                                      */
/* ------------------------------------------------------------------ */

function StreamingCodeView() {
  const streamText = useWorkspace((s) => s.streamText);
  const streamFormat = useWorkspace((s) => s.streamFormat);
  const generatingKind = useWorkspace((s) => s.generatingKind);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [streamText]);

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#08080f]">
      <div className="flex h-[52px] shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] bg-[#0b0b12]/85 px-3 backdrop-blur sm:px-4">
        <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-zinc-100">
          <LoaderCircle className="h-4 w-4 shrink-0 animate-app-spin text-violet-300" />
          <span className="truncate">
            {generatingKind === "refine" ? "Menerima kode hasil revisi…" : "Menerima kode dari generator…"}
          </span>
        </div>
        <span className="shrink-0 font-mono text-[10.5px] text-zinc-500">
          {streamText ? `${formatBytes(streamText.length)} · ${streamFormat.toUpperCase()}` : "menunggu…"}
        </span>
      </div>

      <div ref={scrollRef} className="scroll-dark relative min-h-0 flex-1 overflow-auto bg-[#08080f]">
        {streamText ? (
          <pre className="stream-cursor m-0 whitespace-pre px-4 py-4 font-mono text-[12px] leading-[21px] text-zinc-300">
            {streamText}
          </pre>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <LoaderCircle className="h-6 w-6 animate-app-spin text-violet-300" />
            <div>
              <p className="text-sm font-medium text-zinc-200">Menyiapkan generasi pertama…</p>
              <p className="mt-1 text-xs text-zinc-500">
                Kode akan muncul dan mengalir di sini secara real-time.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Code pane                                                           */
/* ------------------------------------------------------------------ */

export default function CodePane() {
  const current = useWorkspace((s) => s.versions[s.currentIndex]);
  const format = useWorkspace((s) => s.format);
  const setFormat = useWorkspace((s) => s.setFormat);
  const setMobileView = useWorkspace((s) => s.setMobileView);
  const generating = useWorkspace((s) => s.generating);
  const convertingJsxFor = useWorkspace((s) => s.convertingJsxFor);
  const jsxErrorFor = useWorkspace((s) => s.jsxErrorFor);
  const ensureJsx = useWorkspace((s) => s.ensureJsx);

  const versionId = current?.id ?? null;
  const needsJsx = format === "jsx" && !!current && !current.jsx;

  useEffect(() => {
    if (!versionId || !needsJsx) return;
    if (generating) return;
    if (convertingJsxFor === versionId) return;
    if (jsxErrorFor === versionId) return;
    void ensureJsx();
  }, [versionId, needsJsx, generating, convertingJsxFor, jsxErrorFor, ensureJsx]);

  const activeCode = useMemo(() => {
    if (!current) return "";
    if (format === "jsx") return current.jsx ?? "";
    return current.html;
  }, [current, format]);

  const { html: highlighted, pending } = useHighlighted(activeCode, format);
  const lineNumbers = useMemo(() => {
    const total = countLines(activeCode);
    if (total <= 0) return "";
    let out = "1";
    for (let i = 2; i <= total; i++) out += `\n${i}`;
    return out;
  }, [activeCode]);

  if (generating) return <StreamingCodeView />;

  if (!current) {
    return (
      <div className="flex h-full min-h-0 flex-col items-center justify-center px-6 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
          <FileCode2 className="h-6 w-6 text-violet-200" />
        </div>
        <h2 className="mt-5 font-display text-xl font-bold text-white">Belum ada kode</h2>
        <p className="mt-2 max-w-sm text-[13px] leading-relaxed text-zinc-400">
          Buat desain pertamamu, lalu kode HTML + Tailwind CSS dan React JSX-nya bisa disalin atau diunduh dari sini.
        </p>
        <button
          type="button"
          onClick={() => setMobileView("prompt")}
          className="btn-generate mt-6 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[13px] font-semibold text-white lg:hidden"
        >
          <WandSparkles className="h-4 w-4" />
          Tulis prompt
        </button>
      </div>
    );
  }

  const converting = format === "jsx" && !current.jsx && convertingJsxFor === current.id;
  const failed = format === "jsx" && !current.jsx && jsxErrorFor === current.id;
  const fileName = fileNameFor(current.spec?.brandName || current.title || "design", format);
  const lineCount = countLines(activeCode);

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#08080f]">
      {/* Header */}
      <div className="flex h-[52px] shrink-0 items-center justify-between gap-2 border-b border-white/[0.06] bg-[#0b0b12]/85 px-3 backdrop-blur sm:px-4">
        <div
          className="inline-flex shrink-0 items-center rounded-lg border border-white/[0.06] bg-white/[0.03] p-0.5"
          role="group"
          aria-label="Format kode"
        >
          <button
            type="button"
            aria-pressed={format === "html"}
            onClick={() => setFormat("html")}
            title="HTML + Tailwind CSS (CDN)"
            className={cx(
              "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-semibold transition",
              format === "html" ? "bg-white/[0.1] text-white shadow-sm" : "text-zinc-500 hover:text-zinc-200",
            )}
          >
            <FileCode2 className="h-3.5 w-3.5" />
            HTML
          </button>
          <button
            type="button"
            aria-pressed={format === "jsx"}
            onClick={() => setFormat("jsx")}
            title="React + Tailwind CSS (JSX)"
            className={cx(
              "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11.5px] font-semibold transition",
              format === "jsx" ? "bg-white/[0.1] text-white shadow-sm" : "text-zinc-500 hover:text-zinc-200",
            )}
          >
            <Braces className="h-3.5 w-3.5" />
            React<span className="hidden sm:inline">JSX</span>
          </button>
        </div>

        <div className="flex min-w-0 items-center justify-end gap-2.5 text-[10.5px] text-zinc-500">
          {pending && (
            <span className="inline-flex shrink-0 items-center gap-1 text-violet-300/80">
              <LoaderCircle className="h-3 w-3 animate-app-spin" />
              <span className="hidden sm:inline">memformat…</span>
            </span>
          )}
          <span className="hidden max-w-[220px] truncate font-mono lg:inline" title={fileName}>
            {fileName}
          </span>
          <span className="inline-flex shrink-0 items-center gap-1.5 font-mono">
            <span>{lineCount.toLocaleString("id-ID")} baris</span>
            <span className="text-zinc-700">·</span>
            <span>{formatBytes(activeCode.length)}</span>
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="relative min-h-0 flex-1 bg-[#08080f]">
        {converting ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <LoaderCircle className="h-6 w-6 animate-app-spin text-violet-300" />
            <div>
              <p className="text-sm font-medium text-zinc-200">Menyiapkan komponen React…</p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-500">
                Mengubah HTML + Tailwind menjadi satu komponen JSX yang siap tempel.
              </p>
            </div>
          </div>
        ) : failed ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-400/20 bg-rose-500/10">
              <CircleAlert className="h-5 w-5 text-rose-300" />
            </div>
            <p className="mt-4 text-sm font-semibold text-zinc-100">Kode React belum berhasil dibuat</p>
            <p className="mt-1 max-w-xs text-xs leading-relaxed text-zinc-500">
              Koneksi ke generator terputus atau AI tidak merespons. Coba lagi atau tetap pakai versi HTML.
            </p>
            <button
              type="button"
              onClick={() => void ensureJsx(true)}
              className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.05] px-3.5 text-xs font-semibold text-zinc-100 transition hover:border-violet-400/40 hover:bg-violet-500/15"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Coba lagi
            </button>
          </div>
        ) : (
          <div className="scroll-slim absolute inset-0 overflow-auto">
            <div className="flex min-h-full w-max min-w-full font-mono text-[12.5px] leading-[22px]">
              <div
                aria-hidden="true"
                className="sticky left-0 z-10 shrink-0 select-none border-r border-white/[0.05] bg-[#0a0a12] py-4 pl-3 pr-3 text-right text-zinc-600 shadow-[8px_0_18px_-12px_rgba(0,0,0,0.95)]"
              >
                <pre className="m-0 font-mono text-[12.5px] leading-[22px]">{lineNumbers}</pre>
              </div>
              <pre className="m-0 flex-1 whitespace-pre py-4 pl-4 pr-6 font-mono text-[12.5px] leading-[22px]">
                <code
                  className={cx("code-block", format === "jsx" ? "language-jsx" : "language-markup")}
                  dangerouslySetInnerHTML={{ __html: highlighted }}
                />
              </pre>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
