"use client";

import { cx } from "@/lib/cx";
import type { StyleId } from "@/lib/types";

/** Tiny CSS-only visual preview for each style preset. */
export function StyleSwatch({ style, primary, accent }: { style: StyleId; primary: string; accent: string }) {
  const base = "relative block h-9 w-9 shrink-0 overflow-hidden rounded-[10px] ring-1 ring-inset ring-white/10";

  switch (style) {
    case "minimalist":
      return (
        <span className={cx(base, "bg-[#f5f4f0]")}>
          <span className="absolute left-1.5 top-1.5 h-[3px] w-4 rounded-full bg-zinc-900" />
          <span className="absolute left-1.5 top-[13px] h-[2px] w-3 rounded-full bg-zinc-400" />
          <span className="absolute bottom-1.5 left-1.5 h-2.5 w-2.5 rounded-full" style={{ background: accent }} />
          <span className="absolute bottom-1.5 right-1.5 h-2.5 w-4 rounded-[2px]" style={{ background: primary }} />
        </span>
      );
    case "glassmorphism":
      return (
        <span
          className={cx(base)}
          style={{
            background: `radial-gradient(circle at 18% 18%, ${primary} 0%, transparent 62%), radial-gradient(circle at 88% 84%, ${accent} 0%, transparent 58%), #140f2b`,
          }}
        >
          <span className="absolute inset-x-1.5 bottom-2 top-2.5 rounded-md border border-white/25 bg-white/15 backdrop-blur-[2px]" />
          <span className="absolute left-2.5 top-3.5 h-[2px] w-3.5 rounded-full bg-white/85" />
          <span className="absolute left-2.5 top-[19px] h-[2px] w-2 rounded-full bg-white/45" />
        </span>
      );
    case "brutalism":
      return (
        <span className={cx(base)} style={{ background: accent, border: "1.5px solid #000" }}>
          <span className="absolute left-1.5 top-1.5 h-4 w-4 border-[1.5px] border-black bg-white shadow-[2px_2px_0_0_#000]" />
          <span className="absolute bottom-2 right-1.5 block h-[2px] w-4 bg-black" />
          <span className="absolute bottom-[11px] right-1.5 block h-[2px] w-2.5 bg-black/75" />
        </span>
      );
    case "corporate":
      return (
        <span className={cx(base, "bg-white")}>
          <span className="absolute inset-x-1.5 top-1.5 h-1.5 rounded-[2px]" style={{ background: primary }} />
          <span className="absolute left-1.5 top-4 h-1 w-3.5 rounded-full bg-slate-300" />
          <span className="absolute left-1.5 top-[22px] h-1 w-2.5 rounded-full bg-slate-200" />
          <span
            className="absolute bottom-1.5 right-1.5 top-4 w-3.5 rounded-[3px]"
            style={{ background: `linear-gradient(135deg, ${primary}, ${accent})` }}
          />
        </span>
      );
    case "modern-dark":
      return (
        <span className={cx(base, "bg-[#08080f]")}>
          <span
            className="absolute -right-2 -top-2 h-6 w-6 rounded-full opacity-90 blur-[6px]"
            style={{ background: primary }}
          />
          <span className="absolute bottom-3 left-1.5 h-[1.5px] w-4 rounded-full bg-white/80" />
          <span className="absolute bottom-1.5 left-1.5 right-2 h-[1.5px] rounded-full bg-white/25" />
          <span
            className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full"
            style={{ background: accent }}
          />
        </span>
      );
    case "retro":
    default:
      return (
        <span className={cx(base)} style={{ background: "#fff1d6" }}>
          <span
            className="absolute right-1.5 top-1.5 h-4 w-4 rounded-full"
            style={{ background: accent, boxShadow: "inset -2px -2px 0 rgba(43, 27, 18, 0.18)" }}
          />
          <span
            className="absolute bottom-0 left-0 right-0 h-3"
            style={{
              background: `repeating-linear-gradient(135deg, ${primary} 0 3px, #fff1d6 3px 6px)`,
            }}
          />
        </span>
      );
  }
}
