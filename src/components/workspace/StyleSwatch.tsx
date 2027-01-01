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
    case "aurora":
      return (
        <span
          className={cx(base, "bg-[#f6f4ff]")}
          style={{
            background: `radial-gradient(circle at 18% 15%, ${primary}55 0%, transparent 60%), radial-gradient(circle at 85% 80%, ${accent}55 0%, transparent 58%), #f6f4ff`,
          }}
        >
          <span className="absolute inset-x-1.5 bottom-2 top-2.5 rounded-lg border border-white/70 bg-white/65 backdrop-blur-[2px]" />
          <span className="absolute left-2.5 top-3.5 h-[2px] w-3.5 rounded-full" style={{ background: primary }} />
          <span className="absolute left-2.5 top-[19px] h-[2px] w-2 rounded-full bg-indigo-950/35" />
          <span className="absolute bottom-3 right-2 h-1.5 w-2.5 rounded-full" style={{ background: accent }} />
        </span>
      );
    case "editorial":
      return (
        <span className={cx(base, "bg-[#f4efe5]")} style={{ border: "1px solid rgba(31,27,22,0.25)" }}>
          <span className="absolute left-1.5 top-1.5 h-2.5 w-2.5 bg-[#1f1b16]" />
          <span className="absolute left-1.5 top-[17px] h-[2px] w-5 bg-[#1f1b16]/80" />
          <span className="absolute left-1.5 top-[22px] h-[2px] w-4 bg-[#1f1b16]/45" />
          <span className="absolute bottom-1.5 left-1.5 h-[2px] w-4" style={{ background: primary }} />
          <span className="absolute bottom-1.5 right-1.5 h-[2px] w-2" style={{ background: accent }} />
        </span>
      );
    case "synthwave":
      return (
        <span
          className={cx(base, "bg-[#0b0620]")}
          style={{
            background: `radial-gradient(circle at 50% 10%, ${accent}88 0%, transparent 55%), linear-gradient(180deg, #0b0620 40%, ${primary}55 100%)`,
          }}
        >
          <span
            className="absolute left-1/2 top-2 h-4 w-4 -translate-x-1/2 rounded-full"
            style={{ background: `linear-gradient(180deg, ${accent}, ${primary})`, boxShadow: `0 0 8px ${accent}` }}
          />
          <span
            className="absolute inset-x-0 bottom-0 h-3 opacity-70"
            style={{
              backgroundImage: `linear-gradient(to right, ${primary}aa 1px, transparent 1px), linear-gradient(to bottom, ${accent}88 1px, transparent 1px)`,
              backgroundSize: "5px 4px",
            }}
          />
        </span>
      );
    case "clay":
      return (
        <span className={cx(base, "bg-[#eef0ff]")}>
          <span
            className="absolute left-1.5 top-1.5 h-4 w-4 rounded-full"
            style={{ background: primary, boxShadow: "0 3px 6px rgba(80,70,170,0.35), inset 2px 2px 3px rgba(255,255,255,0.5)" }}
          />
          <span
            className="absolute bottom-1.5 right-1.5 h-3.5 w-3.5 rounded-full"
            style={{ background: accent, boxShadow: "0 2px 5px rgba(80,70,170,0.3), inset 1.5px 1.5px 2px rgba(255,255,255,0.45)" }}
          />
          <span className="absolute bottom-2 left-2 h-2 w-3 rounded-full bg-white/85 shadow-[0_2px_4px_rgba(80,70,170,0.25)]" />
        </span>
      );
    case "terminal":
      return (
        <span className={cx(base, "bg-[#050806]")} style={{ border: "1px solid rgba(163,230,53,0.35)" }}>
          <span
            className="absolute inset-0 opacity-40"
            style={{ backgroundImage: "repeating-linear-gradient(0deg, rgba(0,0,0,0.5) 0 1px, transparent 1px 3px)" }}
          />
          <span className="absolute left-1.5 top-1.5 font-mono text-[7px] font-bold leading-none text-lime-300">$</span>
          <span className="absolute left-3 top-[5px] h-[3px] w-3.5 bg-lime-300/90" />
          <span className="absolute left-1.5 top-[15px] h-[2px] w-4 bg-lime-300/50" />
          <span className="absolute left-1.5 top-[20px] h-[2px] w-2.5 bg-lime-300/35" />
          <span className="absolute bottom-1.5 right-1.5 h-2 w-3 bg-lime-300/80" />
        </span>
      );
    case "riso":
      return (
        <span className={cx(base, "bg-[#f3ede0]")} style={{ border: "1px solid #1b1917" }}>
          <span
            className="absolute right-1 top-1 h-5 w-5 rounded-full"
            style={{ background: `radial-gradient(${primary} 1px, transparent 1.2px)`, backgroundSize: "4px 4px" }}
          />
          <span
            className="absolute left-1.5 top-1.5 h-4 w-5 bg-pink-500/85"
            style={{ boxShadow: `2px 2px 0 ${accent}` }}
          />
          <span className="absolute bottom-2 left-1.5 h-[3px] w-5 bg-[#1b1917]" />
          <span className="absolute bottom-1 left-1.5 h-[2px] w-3 bg-[#1b1917]/55" />
        </span>
      );
    case "memphis":
      return (
        <span className={cx(base, "bg-[#fff7e6]")} style={{ border: "2px solid #111" }}>
          <span
            className="absolute left-1.5 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-black"
            style={{ background: accent }}
          />
          <span
            className="absolute right-1.5 top-2 h-2.5 w-4 rotate-[-18deg] border-2 border-black"
            style={{ background: primary }}
          />
          <span className="absolute bottom-2 left-2 h-[3px] w-4 rotate-[14deg] bg-black" />
          <span className="absolute bottom-1.5 right-1 h-2 w-2 rotate-45 bg-black" />
        </span>
      );
    case "blueprint":
      return (
        <span
          className={cx(base, "bg-[#0a2f5c]")}
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(255,255,255,0.14) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.14) 1px, transparent 1px)",
            backgroundSize: "7px 7px",
          }}
        >
          <span className="absolute inset-x-1.5 bottom-1.5 top-2.5 border border-dashed border-sky-100/80" />
          <span className="absolute left-2.5 top-3.5 h-[2px] w-3.5 bg-sky-100/85" />
          <span className="absolute left-2.5 top-[18px] h-[2px] w-2.5 bg-sky-100/50" />
          <span className="absolute bottom-2 right-2 h-1.5 w-1.5 rounded-full border border-sky-100/80" />
        </span>
      );
    case "solarpunk":
      return (
        <span
          className={cx(base, "bg-[#f5f6e9]")}
          style={{
            background: `radial-gradient(circle at 80% 18%, ${accent}88 0%, transparent 48%), radial-gradient(circle at 15% 88%, ${primary}55 0%, transparent 55%), #f5f6e9`,
          }}
        >
          <span
            className="absolute bottom-1.5 left-2 h-4 w-3 rounded-t-full"
            style={{ background: primary, borderRadius: "999px 999px 4px 4px" }}
          />
          <span
            className="absolute bottom-2 right-2 h-3 w-3"
            style={{ background: "#fbfcf2", borderRadius: "60% 40% 55% 45% / 55% 50% 50% 45%", boxShadow: `0 2px 4px rgba(30,45,27,0.25)` }}
          />
          <span className="absolute right-2 top-1.5 h-2.5 w-2.5 rounded-full bg-amber-300" />
        </span>
      );
    case "3d":
      return (
        <span
          className={cx(base, "bg-[#070a1c]")}
          style={{
            background: `radial-gradient(circle at 22% 18%, ${primary}88 0%, transparent 52%), radial-gradient(circle at 82% 78%, ${accent}66 0%, transparent 50%), #070a1c`,
          }}
        >
          <span
            className="absolute left-2 top-2 h-4 w-4 rounded-full"
            style={{
              background: `radial-gradient(circle at 32% 28%, #fff 0%, ${primary} 55%, #0b1026 100%)`,
              boxShadow: `0 3px 7px -1px ${primary}`,
            }}
          />
          <span
            className="absolute bottom-2 right-2 h-3 w-3 rotate-[18deg] rounded-[4px] border border-white/50"
            style={{
              background: "linear-gradient(135deg, rgba(255,255,255,0.5), rgba(255,255,255,0.08))",
              boxShadow: `3px 3px 0 -1px ${accent}88`,
            }}
          />
          <span
            className="absolute bottom-0 left-0 right-0 h-2.5 opacity-70"
            style={{
              background: `repeating-linear-gradient(90deg, ${primary}77 0 1px, transparent 1px 5px), repeating-linear-gradient(0deg, ${primary}77 0 1px, transparent 1px 4px)`,
              maskImage: "linear-gradient(to top, black, transparent)",
              WebkitMaskImage: "linear-gradient(to top, black, transparent)",
            }}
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
