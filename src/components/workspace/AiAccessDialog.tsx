"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
  Bot,
  CircleAlert,
  Cpu,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  Lock,
  LogOut,
  ShieldCheck,
  X,
} from "lucide-react";
import { cx } from "@/lib/cx";
import { useWorkspace } from "@/lib/store";
import type { AiQuotaBucket } from "@/lib/types";

interface QuotaRow {
  label: string;
  hint: string;
  bucket: AiQuotaBucket;
  barClass: string;
}

function formatExpiry(exp: number | null | undefined): string | null {
  if (!exp) return null;
  try {
    return new Intl.DateTimeFormat("id-ID", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(exp * 1000));
  } catch {
    return null;
  }
}

function QuotaBar({ row }: { row: QuotaRow }) {
  const limit = Math.max(1, row.bucket.limit);
  const percent = Math.min(100, Math.round((row.bucket.used / limit) * 100));
  const exhausted = row.bucket.used >= row.bucket.limit;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-[11.5px] font-medium text-zinc-200">{row.label}</span>
        <span className={cx("font-mono text-[10.5px]", exhausted ? "text-amber-300" : "text-zinc-400")}>
          {row.bucket.used}/{row.bucket.limit}
        </span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-white/[0.06]">
        <div
          className={cx("h-full rounded-full transition-[width]", exhausted ? "bg-amber-400" : row.barClass)}
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1 text-[10.5px] leading-snug text-zinc-500">{row.hint}</p>
    </div>
  );
}

export default function AiAccessDialog({ onClose }: { onClose: () => void }) {
  const engineInfo = useWorkspace((s) => s.engineInfo);
  const refreshConfig = useWorkspace((s) => s.refreshConfig);
  const showToast = useWorkspace((s) => s.showToast);

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [locking, setLocking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const available = Boolean(engineInfo?.available);
  const unlocked = Boolean(engineInfo?.unlocked && engineInfo?.engine === "ai");
  const loading = !engineInfo;

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  useEffect(() => {
    if (!unlocked && available) inputRef.current?.focus();
  }, [unlocked, available]);

  const handleUnlock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting || !password) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/ai/unlock", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        error?: string;
        code?: string;
        attemptsRemaining?: number;
      };
      if (!res.ok) {
        let message = data.error ?? "Gagal membuka Mode AI.";
        if (data.code === "AI_BAD_PASSWORD" && typeof data.attemptsRemaining === "number") {
          message = `${message} Sisa percobaan: ${data.attemptsRemaining}.`;
        }
        setError(message);
        if (data.code === "AI_NOT_CONFIGURED" || data.code === "AI_UNAVAILABLE") {
          void refreshConfig();
        }
        return;
      }
      setPassword("");
      setError(null);
      await refreshConfig();
      showToast("Mode AI aktif. Desain berikutnya akan dibuat dengan AI.", "success");
    } catch {
      setError("Tidak bisa terhubung ke server. Periksa koneksi lalu coba lagi.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleLock = async () => {
    if (locking) return;
    setLocking(true);
    setError(null);
    try {
      await fetch("/api/ai/lock", { method: "POST" });
      setPassword("");
      await refreshConfig();
      showToast("Mode AI dikunci. Generator lokal tetap aktif.", "info");
    } catch {
      setError("Gagal mengunci Mode AI. Coba lagi.");
    } finally {
      setLocking(false);
    }
  };

  const expiry = formatExpiry(engineInfo?.expiresAt);
  const quotaRows: QuotaRow[] =
    engineInfo?.quota && unlocked
      ? [
          {
            label: "Sesi ini",
            hint: "Batas harian untuk sesi browser ini.",
            bucket: engineInfo.quota.session,
            barClass: "bg-violet-400",
          },
          {
            label: "Jaringan ini",
            hint: "Batas harian per alamat IP.",
            bucket: engineInfo.quota.ip,
            barClass: "bg-sky-400",
          },
          {
            label: "Global semua pengguna",
            hint: "Plafon harian bersama untuk menjaga kuota tetap aman.",
            bucket: engineInfo.quota.global,
            barClass: "bg-emerald-400",
          },
        ]
      : [];
  const fallbackProviders =
    unlocked && engineInfo?.providers && engineInfo.providers.length > 1
      ? engineInfo.providers.slice(1).map((p) => `${p.label} · ${p.model}`).join(" → ")
      : null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center px-4 py-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ai-access-title"
    >
      <button
        type="button"
        aria-label="Tutup dialog Mode AI"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in cursor-default bg-black/65 backdrop-blur-[3px]"
      />
      <div className="animate-pop relative w-full max-w-[430px] overflow-hidden rounded-2xl border border-white/[0.09] bg-[#0d0d16] shadow-2xl shadow-black/70">
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.06] px-5 pb-4 pt-5">
          <div className="flex min-w-0 items-start gap-3">
            <span
              className={cx(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                unlocked
                  ? "border-cyan-400/25 bg-cyan-400/[0.1] text-cyan-200"
                  : available
                    ? "border-violet-400/25 bg-violet-500/[0.12] text-violet-200"
                    : "border-emerald-400/20 bg-emerald-400/[0.08] text-emerald-200",
              )}
            >
              {unlocked ? (
                <Bot className="h-5 w-5" />
              ) : available ? (
                <Lock className="h-5 w-5" />
              ) : (
                <Cpu className="h-5 w-5" />
              )}
            </span>
            <div className="min-w-0">
              <h2
                id="ai-access-title"
                className="font-display text-[16px] font-bold leading-tight tracking-tight text-white"
              >
                {unlocked ? "Mode AI Aktif" : available ? "Buka Mode AI" : "Mode AI Belum Tersedia"}
              </h2>
              <p className="mt-1 text-[11.5px] leading-relaxed text-zinc-400">
                {unlocked
                  ? `${engineInfo?.provider ?? "AI"}${engineInfo?.model ? ` · ${engineInfo.model}` : ""}`
                  : available
                    ? "Masukkan password akses untuk memakai AI."
                    : "Generator lokal tetap bisa dipakai tanpa password."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup dialog"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/[0.07] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-5">
          {loading && (
            <div className="flex items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 text-[12.5px] text-zinc-300">
              <LoaderCircle className="h-4 w-4 animate-app-spin text-violet-300" />
              Memeriksa status mesin AI…
            </div>
          )}

          {!loading && unlocked && (
            <>
              <div className="rounded-xl border border-cyan-400/20 bg-cyan-400/[0.05] px-3.5 py-3">
                <div className="flex items-center gap-2 text-[12px] font-semibold text-cyan-100">
                  <ShieldCheck className="h-4 w-4" />
                  Akses AI terverifikasi
                </div>
                <p className="mt-1.5 text-[11.5px] leading-relaxed text-zinc-400">
                  Generator memakai AI untuk membuat desain. Jika AI gagal atau kuota habis, permintaan otomatis
                  memakai mesin lokal.
                </p>
                {fallbackProviders && (
                  <p className="mt-1.5 text-[11px] leading-relaxed text-zinc-500">
                    Cadangan otomatis: {fallbackProviders}
                  </p>
                )}
                {expiry && (
                  <p className="mt-1.5 font-mono text-[10.5px] text-zinc-500">Sesi berlaku sampai {expiry}</p>
                )}
              </div>

              {engineInfo?.quotaExhausted && (
                <div className="flex items-start gap-2.5 rounded-xl border border-amber-400/25 bg-amber-400/[0.07] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-amber-100">
                  <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  Kuota AI harian sudah habis. Permintaan berikutnya otomatis memakai mesin lokal sampai kuota
                  direset.
                </div>
              )}

              {quotaRows.length > 0 && (
                <div className="space-y-3.5 rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                    Pemakaian AI hari ini
                  </div>
                  {quotaRows.map((row) => (
                    <QuotaBar key={row.label} row={row} />
                  ))}
                </div>
              )}

              {error && (
                <p role="alert" className="text-[12px] leading-relaxed text-rose-300">
                  {error}
                </p>
              )}

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleLock()}
                  disabled={locking}
                  className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-white/[0.09] bg-white/[0.04] px-4 text-[12.5px] font-semibold text-zinc-200 transition hover:border-rose-400/35 hover:bg-rose-500/10 hover:text-rose-100 disabled:opacity-50"
                >
                  {locking ? (
                    <LoaderCircle className="h-4 w-4 animate-app-spin" />
                  ) : (
                    <LogOut className="h-4 w-4" />
                  )}
                  Kunci Mode AI
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-white/[0.08] px-4 text-[12.5px] font-semibold text-zinc-300 transition hover:bg-white/[0.06] hover:text-white"
                >
                  Tutup
                </button>
              </div>
            </>
          )}

          {!loading && !unlocked && available && (
            <form onSubmit={handleUnlock} className="space-y-3.5">
              <label className="block">
                <span className="mb-1.5 block text-[11.5px] font-semibold text-zinc-300">Password akses AI</span>
                <div
                  className={cx(
                    "flex h-11 items-center gap-2 rounded-xl border bg-[#0f0f18] pl-3 pr-1.5 transition",
                    "border-white/[0.09] focus-within:border-violet-400/55 focus-within:ring-2 focus-within:ring-violet-500/15",
                  )}
                >
                  <KeyRound className="h-4 w-4 shrink-0 text-violet-300" />
                  <input
                    ref={inputRef}
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      if (error) setError(null);
                    }}
                    disabled={submitting}
                    autoComplete="current-password"
                    autoCapitalize="none"
                    spellCheck={false}
                    maxLength={256}
                    placeholder="Masukkan password…"
                    aria-label="Password akses AI"
                    aria-invalid={error ? true : undefined}
                    className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none disabled:opacity-60"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    title={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-zinc-500 transition hover:bg-white/[0.06] hover:text-zinc-200"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </label>

              {error && (
                <p
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-rose-400/25 bg-rose-500/[0.08] px-3 py-2 text-[12px] leading-relaxed text-rose-200"
                >
                  <CircleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{error}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={submitting || !password}
                className="btn-generate flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-semibold text-white transition active:scale-[0.995] disabled:opacity-50"
              >
                {submitting ? (
                  <LoaderCircle className="h-4 w-4 animate-app-spin" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                {submitting ? "Memeriksa password…" : "Buka Mode AI"}
              </button>

              <p className="text-center text-[11px] leading-relaxed text-zinc-500">
                Tanpa password, generator lokal tetap bisa dipakai seperti biasa.
              </p>
            </form>
          )}

          {!loading && !unlocked && !available && (
            <>
              <div className="rounded-xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 text-[12px] leading-relaxed text-zinc-400">
                {engineInfo?.reason === "unavailable"
                  ? "Status server sedang tidak dapat diperiksa. Generator lokal tetap berjalan normal."
                  : "Mode AI belum dikonfigurasi di server ini. Semua fitur generator lokal tetap bisa dipakai tanpa password."}
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-10 w-full items-center justify-center rounded-xl border border-white/[0.09] bg-white/[0.04] text-[12.5px] font-semibold text-zinc-200 transition hover:bg-white/[0.07] hover:text-white"
              >
                Tutup
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
