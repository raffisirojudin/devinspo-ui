"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";
import { IconButton } from "./ui";

interface DrawerProps {
  title: string;
  subtitle: string;
  icon: ReactNode;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
}

export default function Drawer({ title, subtitle, icon, onClose, children, footer }: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    panelRef.current?.focus();
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={title}>
      <button
        type="button"
        aria-label="Tutup panel"
        onClick={onClose}
        className="absolute inset-0 animate-fade-in cursor-default bg-black/60 backdrop-blur-[3px]"
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className="animate-drawer-in relative flex h-full w-full max-w-[420px] flex-col border-l border-white/[0.08] bg-[#0b0b12] shadow-2xl shadow-black/70 focus:outline-none"
      >
        <div className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-white/[0.06] px-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-violet-400/25 bg-violet-500/[0.12] text-violet-200">
              {icon}
            </span>
            <div className="min-w-0">
              <h2 className="font-display text-[15px] font-bold leading-tight tracking-tight text-white">{title}</h2>
              <p className="truncate text-[11px] leading-tight text-zinc-500">{subtitle}</p>
            </div>
          </div>
          <IconButton label="Tutup" onClick={onClose}>
            <X className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="scroll-slim min-h-0 flex-1 overflow-y-auto">{children}</div>

        {footer && (
          <div className="shrink-0 border-t border-white/[0.06] bg-[#090910]/70 px-4 py-3 text-[11px] leading-relaxed text-zinc-500">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
