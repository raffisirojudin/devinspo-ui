"use client";

import { CircleAlert, CircleCheck, Info, X } from "lucide-react";
import { cx } from "@/lib/cx";
import { useWorkspace } from "@/lib/store";

export default function Toast() {
  const toast = useWorkspace((s) => s.toast);
  const dismissToast = useWorkspace((s) => s.dismissToast);
  const hydrated = useWorkspace((s) => s.hydrated);

  if (!toast || !hydrated) return null;

  const Icon = toast.kind === "success" ? CircleCheck : toast.kind === "error" ? CircleAlert : Info;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[108px] z-[70] flex justify-center px-4">
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        className={cx(
          "animate-pop pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-[12.5px] font-medium shadow-2xl shadow-black/60 backdrop-blur-xl",
          toast.kind === "success" && "border-emerald-400/25 bg-[#0d1713]/95 text-emerald-50",
          toast.kind === "error" && "border-rose-400/30 bg-[#1d0f14]/95 text-rose-50",
          toast.kind === "info" && "border-white/[0.1] bg-[#11111b]/95 text-zinc-100",
        )}
      >
        <Icon
          className={cx(
            "mt-0.5 h-4 w-4 shrink-0",
            toast.kind === "success" && "text-emerald-300",
            toast.kind === "error" && "text-rose-300",
            toast.kind === "info" && "text-violet-300",
          )}
        />
        <span className="leading-relaxed">{toast.text}</span>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Tutup notifikasi"
          className="-mr-1 ml-1 rounded-md p-0.5 text-current opacity-50 transition hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
