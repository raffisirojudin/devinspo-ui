"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Bot, Cpu } from "lucide-react";
import { cx } from "@/lib/cx";
import type { Engine } from "@/lib/types";

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  children: ReactNode;
  active?: boolean;
  tone?: "default" | "danger" | "accent";
}

export function IconButton({ label, children, active, tone = "default", className, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-zinc-400 transition sm:h-8 sm:w-8",
        "hover:bg-white/[0.07] hover:text-white disabled:pointer-events-none disabled:opacity-30",
        active && "bg-white/[0.08] text-white",
        tone === "danger" && "hover:bg-rose-500/10 hover:text-rose-300",
        tone === "accent" && "hover:bg-violet-500/15 hover:text-violet-200",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

export function EngineTag({ engine, className }: { engine: Engine; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-wider ring-1 ring-inset",
        engine === "ai"
          ? "bg-cyan-400/10 text-cyan-200 ring-cyan-400/25"
          : "bg-white/[0.04] text-zinc-400 ring-white/[0.08]",
        className,
      )}
    >
      {engine === "ai" ? <Bot className="h-2.5 w-2.5" /> : <Cpu className="h-2.5 w-2.5" />}
      {engine === "ai" ? "AI" : "Lokal"}
    </span>
  );
}

export function MetaChip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 text-[10.5px] font-medium text-zinc-300",
        className,
      )}
    >
      {children}
    </span>
  );
}
