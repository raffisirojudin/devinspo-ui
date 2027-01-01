"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Accessibility,
  CheckCircle2,
  CircleAlert,
  Gauge,
  Rocket,
  Search,
  TriangleAlert,
  WandSparkles,
  X,
} from "lucide-react";
import { auditHtml, autoFixAudit, type AuditCategory, type AuditCheck } from "@/lib/audit";
import { cx } from "@/lib/cx";
import { useWorkspace } from "@/lib/store";

const CATEGORY_META: Record<
  AuditCategory,
  { label: string; hint: string; weight: string; icon: typeof Search; bar: string; tint: string }
> = {
  seo: {
    label: "SEO",
    hint: "Title, deskripsi, bahasa, viewport, dan struktur H1",
    weight: "30%",
    icon: Search,
    bar: "bg-sky-400",
    tint: "text-sky-200 bg-sky-500/15 border-sky-400/25",
  },
  a11y: {
    label: "Aksesibilitas",
    hint: "Kontras warna, hierarki heading, alt gambar, label, ukuran teks",
    weight: "50%",
    icon: Accessibility,
    bar: "bg-violet-400",
    tint: "text-violet-200 bg-violet-500/15 border-violet-400/25",
  },
  performance: {
    label: "Performa",
    hint: "Ukuran halaman, skrip blocking, lazy loading, jumlah elemen",
    weight: "20%",
    icon: Rocket,
    bar: "bg-emerald-400",
    tint: "text-emerald-200 bg-emerald-500/15 border-emerald-400/25",
  },
};

const CATEGORY_ORDER: AuditCategory[] = ["seo", "a11y", "performance"];

function statusIcon(status: AuditCheck["status"]) {
  if (status === "pass") return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />;
  if (status === "warn") return <TriangleAlert className="h-3.5 w-3.5 text-amber-300" />;
  return <CircleAlert className="h-3.5 w-3.5 text-rose-300" />;
}

function gradeColor(grade: string): string {
  if (grade === "A") return "text-emerald-300";
  if (grade === "B") return "text-sky-300";
  if (grade === "C") return "text-amber-300";
  return "text-rose-300";
}

export default function AuditDialog({ onClose }: { onClose: () => void }) {
  const current = useWorkspace((s) => s.versions[s.currentIndex]);
  const applyAuditFix = useWorkspace((s) => s.applyAuditFix);
  const showToast = useWorkspace((s) => s.showToast);
  const [lastFixes, setLastFixes] = useState<string[] | null>(null);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const html = current?.html ?? "";
  const report = useMemo(() => auditHtml(html), [html]);
  const preview = useMemo(() => autoFixAudit(html), [html]);
  const fixableCount = report.checks.filter((check) => check.fixable && check.status !== "pass").length;

  const handleFix = () => {
    if (!current) return;
    const result = autoFixAudit(current.html);
    if (!result.changed || result.fixes.length === 0) {
      showToast("Tidak ada temuan yang bisa diperbaiki otomatis.", "info");
      return;
    }
    setLastFixes(result.fixes);
    applyAuditFix(result.html, result.fixes);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="audit-dialog-title"
    >
      <button
        type="button"
        aria-label="Tutup dialog audit"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-black/70 backdrop-blur-sm"
        tabIndex={-1}
      />
      <div className="animate-pop relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/[0.1] bg-[#0c0c15] shadow-2xl shadow-black/70">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] px-4 py-3.5 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/15 text-violet-100">
              <Gauge className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 id="audit-dialog-title" className="font-display text-[16px] font-bold tracking-tight text-white">
                Audit Otomatis
              </h2>
              <p className="mt-0.5 truncate text-[11.5px] text-zinc-500">
                SEO, aksesibilitas, dan performa · {current?.title ?? "Desain aktif"}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup audit"
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/[0.08] bg-white/[0.03] text-zinc-400 transition hover:border-white/20 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-5">
          {!current ? (
            <p className="text-sm text-zinc-400">Belum ada desain aktif untuk diaudit.</p>
          ) : (
            <>
              {/* Score summary */}
              <div className="flex flex-col gap-4 rounded-2xl border border-white/[0.07] bg-white/[0.025] p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="relative flex h-[76px] w-[76px] shrink-0 flex-col items-center justify-center rounded-full border border-white/[0.09] bg-[#0a0a12]">
                    <span className={cx("font-display text-[26px] font-extrabold leading-none", gradeColor(report.grade))}>
                      {report.score}
                    </span>
                    <span className="mt-0.5 font-mono text-[9.5px] uppercase tracking-widest text-zinc-500">
                      /100
                    </span>
                  </div>
                  <div>
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      Nilai {report.grade}
                      <span className="rounded-full border border-white/[0.08] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[9.5px] font-medium text-zinc-400">
                        {report.summary}
                      </span>
                    </p>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-500">
                      Bobot skor: SEO 30% · Aksesibilitas 50% · Performa 20%.
                    </p>
                  </div>
                </div>
                <div className="grid flex-1 gap-2 sm:min-w-[200px]">
                  {CATEGORY_ORDER.map((category) => {
                    const meta = CATEGORY_META[category];
                    const value = report.scores[category];
                    const Icon = meta.icon;
                    return (
                      <div key={category} className="flex items-center gap-2.5">
                        <Icon className="h-3.5 w-3.5 shrink-0 text-zinc-500" />
                        <span className="w-[86px] shrink-0 truncate text-[11px] font-medium text-zinc-300">
                          {meta.label}
                        </span>
                        <span className="h-1.5 min-w-[60px] flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                          <span
                            className={cx("block h-full rounded-full transition-all", meta.bar)}
                            style={{ width: `${value}%` }}
                          />
                        </span>
                        <span className="w-8 shrink-0 text-right font-mono text-[11px] text-zinc-400">{value}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {lastFixes && lastFixes.length > 0 && (
                <div className="mt-3 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.08] px-3.5 py-2.5">
                  <p className="flex items-center gap-1.5 text-[11.5px] font-semibold text-emerald-100">
                    <WandSparkles className="h-3.5 w-3.5" />
                    Perbaikan otomatis diterapkan
                  </p>
                  <ul className="mt-1.5 space-y-1 text-[11px] leading-relaxed text-emerald-100/80">
                    {lastFixes.map((fix) => (
                      <li key={fix}>• {fix}</li>
                    ))}
                  </ul>
                </div>
              )}

              {current.inspire && fixableCount > 0 && (
                <p className="mt-3 rounded-xl border border-amber-400/20 bg-amber-400/[0.06] px-3.5 py-2.5 text-[11px] leading-relaxed text-amber-100/90">
                  Desain ini sedang diedit di Mode Inspirasi. Perbaikan otomatis akan membuat versi HTML baru sebagai
                  hasil akhir; versi lama beserta kontrol Mode Inspirasinya tetap tersimpan di riwayat.
                </p>
              )}

              {/* Checks per category */}
              <div className="mt-4 space-y-4">
                {CATEGORY_ORDER.map((category) => {
                  const meta = CATEGORY_META[category];
                  const Icon = meta.icon;
                  const checks = report.checks.filter((check) => check.category === category);
                  return (
                    <section key={category} aria-label={`Pemeriksaan ${meta.label}`}>
                      <div className="mb-2 flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span
                            className={cx(
                              "inline-flex h-7 w-7 items-center justify-center rounded-lg border",
                              meta.tint,
                            )}
                          >
                            <Icon className="h-3.5 w-3.5" />
                          </span>
                          <div>
                            <h3 className="text-[12.5px] font-semibold text-zinc-100">{meta.label}</h3>
                            <p className="text-[10.5px] text-zinc-500">{meta.hint}</p>
                          </div>
                        </div>
                        <span className="shrink-0 font-mono text-[10px] text-zinc-500">
                          bobot {meta.weight}
                        </span>
                      </div>
                      <ul className="space-y-1.5">
                        {checks.map((check) => (
                          <li
                            key={check.id}
                            className={cx(
                              "flex items-start gap-2.5 rounded-xl border px-3 py-2",
                              check.status === "pass"
                                ? "border-white/[0.05] bg-white/[0.015]"
                                : check.status === "warn"
                                  ? "border-amber-400/20 bg-amber-400/[0.04]"
                                  : "border-rose-400/20 bg-rose-400/[0.04]",
                            )}
                          >
                            <span className="mt-0.5 shrink-0">{statusIcon(check.status)}</span>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11.5px] font-semibold text-zinc-100">{check.label}</span>
                                {check.status !== "pass" && check.fixable && (
                                  <span className="rounded-full border border-violet-400/25 bg-violet-500/10 px-1.5 py-0.5 text-[9.5px] font-medium text-violet-200">
                                    bisa diperbaiki otomatis
                                  </span>
                                )}
                              </div>
                              <p className="mt-0.5 break-words text-[11px] leading-relaxed text-zinc-400">
                                {check.detail}
                              </p>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] bg-[#0a0a12]/80 px-4 py-3 sm:px-5">
          <p className="text-[10.5px] text-zinc-500">
            Audit berjalan lokal di browser — kode tidak dikirim ke server.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex h-8 items-center rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 text-[11.5px] font-semibold text-zinc-200 transition hover:border-white/20 hover:text-white"
            >
              Tutup
            </button>
            <button
              type="button"
              onClick={handleFix}
              disabled={!current || !preview.changed}
              title={
                preview.changed
                  ? `Terapkan ${preview.fixes.length} perbaikan otomatis`
                  : "Tidak ada temuan yang bisa diperbaiki otomatis"
              }
              className="btn-generate inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[11.5px] font-semibold text-white transition disabled:pointer-events-none disabled:opacity-40"
            >
              <WandSparkles className="h-3.5 w-3.5" />
              Perbaiki otomatis
              {preview.changed && (
                <span className="rounded-full bg-white/20 px-1.5 py-0.5 font-mono text-[9.5px] leading-none">
                  {preview.fixes.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
