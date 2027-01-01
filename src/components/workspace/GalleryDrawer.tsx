"use client";

import { Bookmark, Clock, FolderOpen, Trash2 } from "lucide-react";
import { formatRelativeTime } from "@/lib/format";
import { categoryName, styleName } from "@/lib/labels";
import { MAX_GALLERY, useWorkspace } from "@/lib/store";
import type { DesignSpec, SavedDesign } from "@/lib/types";
import Drawer from "./Drawer";
import { EngineTag, IconButton, MetaChip } from "./ui";

function radiusFor(spec: DesignSpec | null): number {
  if (!spec) return 12;
  if (
    spec.radius === "sharp" ||
    spec.style === "brutalism" ||
    spec.style === "editorial" ||
    spec.style === "terminal" ||
    spec.style === "riso" ||
    spec.style === "blueprint"
  ) {
    return 2;
  }
  if (
    spec.radius === "round" ||
    spec.style === "glassmorphism" ||
    spec.style === "retro" ||
    spec.style === "aurora" ||
    spec.style === "clay" ||
    spec.style === "memphis" ||
    spec.style === "solarpunk" ||
    spec.style === "3d"
  ) {
    return 14;
  }
  return 7;
}

/** Lightweight CSS mock of the generated landing page (no iframe needed). */
function DesignThumb({ spec }: { spec: DesignSpec | null }) {
  const style = spec?.style ?? "minimalist";
  const primary = spec?.primary ?? "#6366f1";
  const accent = spec?.accent ?? "#f59e0b";
  const dark =
    style === "modern-dark" ||
    style === "glassmorphism" ||
    style === "synthwave" ||
    style === "terminal" ||
    style === "blueprint" ||
    style === "3d";
  const brutal = style === "brutalism";
  const retro = style === "retro";
  const minimal = style === "minimalist";
  const editorial = style === "editorial";
  const clay = style === "clay";
  const aurora = style === "aurora";
  const terminal = style === "terminal";
  const blueprint = style === "blueprint";
  const riso = style === "riso";
  const memphis = style === "memphis";
  const solarpunk = style === "solarpunk";
  const threeD = style === "3d";
  const brand = spec?.brandName ?? "Brand";
  const radius = radiusFor(spec);

  const background = dark
    ? style === "glassmorphism"
      ? `radial-gradient(circle at 14% 12%, ${primary}77, transparent 58%), radial-gradient(circle at 88% 88%, ${accent}66, transparent 56%), #110b23`
      : style === "synthwave"
        ? `radial-gradient(circle at 50% 0%, ${accent}66, transparent 55%), #0b0620`
        : terminal
          ? "#050806"
          : blueprint
            ? `linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px), #0a2f5c`
            : threeD
              ? `radial-gradient(circle at 18% 12%, ${primary}66, transparent 48%), radial-gradient(circle at 84% 78%, ${accent}55, transparent 46%), linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px), #070a1c`
              : `radial-gradient(circle at 80% 10%, ${primary}55, transparent 55%), #08080f`
    : brutal
      ? "#f3ecdf"
      : retro
        ? "#fff1d6"
        : minimal
          ? "#f5f4f0"
          : editorial
            ? "#f4efe5"
            : clay
              ? "#f3f4ff"
              : aurora
                ? `radial-gradient(circle at 14% 10%, ${primary}33, transparent 55%), radial-gradient(circle at 88% 88%, ${accent}33, transparent 55%), #f6f4ff`
                : riso
                  ? "#f3ede0"
                  : memphis
                    ? "#fff7e6"
                    : solarpunk
                      ? "#f5f6e9"
                      : "#ffffff";

  const ink = terminal
    ? "#d8f5df"
    : blueprint
      ? "#eaf4ff"
      : dark
        ? "#ffffff"
        : retro || brutal || editorial || riso || memphis
          ? "#1f1712"
          : clay || aurora
            ? "#241f45"
            : solarpunk
              ? "#1e2d1b"
              : "#18181b";
  const soft = dark ? "rgba(255,255,255,0.22)" : "rgba(0,0,0,0.18)";
  const cardBg = dark
    ? terminal
      ? "#08100b"
      : blueprint
        ? "rgba(13,55,102,0.7)"
        : threeD
          ? "rgba(255,255,255,0.08)"
          : "rgba(255,255,255,0.07)"
    : brutal || editorial || clay || memphis
      ? "#ffffff"
      : riso
        ? "#fbf7ee"
        : solarpunk
          ? "#fbfcf2"
          : aurora
            ? "rgba(255,255,255,0.78)"
            : "rgba(255,255,255,0.72)";
  const cardBorder = dark
    ? terminal
      ? "rgba(163,230,53,0.35)"
      : blueprint
        ? "rgba(186,224,255,0.45)"
        : "rgba(255,255,255,0.12)"
    : brutal || riso || memphis
      ? "#111"
      : editorial || solarpunk
        ? "rgba(31,27,22,0.2)"
        : "rgba(0,0,0,0.08)";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-full w-full select-none overflow-hidden p-3"
      style={{ background }}
    >
      {/* Navbar */}
      <div className="flex items-center justify-between">
        <div className="flex min-w-0 items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 shrink-0"
            style={{
              background: brutal ? accent : primary,
              borderRadius: brutal ? 1 : 4,
              border: brutal ? "1px solid #111" : undefined,
            }}
          />
          <span
            className="truncate text-[7.5px] font-extrabold tracking-tight"
            style={{ color: ink, fontFamily: "var(--font-display)" }}
          >
            {brand}
          </span>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <span className="h-[3px] w-4 rounded-full" style={{ background: soft }} />
          <span className="h-[3px] w-3 rounded-full" style={{ background: soft }} />
          <span
            className="h-3 w-8"
            style={{
              background: primary,
              borderRadius: brutal ? 1 : 3,
              border: brutal ? "1px solid #111" : undefined,
            }}
          />
        </div>
      </div>

      {/* Hero */}
      <div className="mt-4 grid grid-cols-[1.15fr_0.85fr] items-center gap-2.5">
        <div>
          <span
            className="inline-block h-[3px] w-8 rounded-full"
            style={{ background: accent }}
          />
          <div className="mt-1.5 h-2 w-[94%]" style={{ background: ink, opacity: 0.88, borderRadius: brutal ? 1 : 3 }} />
          <div className="mt-1 h-2 w-[74%]" style={{ background: ink, opacity: 0.88, borderRadius: brutal ? 1 : 3 }} />
          <div
            className="mt-1 h-2 w-[52%]"
            style={{ background: brutal ? accent : primary, borderRadius: brutal ? 1 : 3 }}
          />
          <div className="mt-2 space-y-1">
            <div className="h-[3px] w-[90%] rounded-full" style={{ background: soft }} />
            <div className="h-[3px] w-[64%] rounded-full" style={{ background: soft, opacity: 0.75 }} />
          </div>
          <div className="mt-2.5 flex gap-1">
            <span
              className="h-3.5 w-11"
              style={{
                background: primary,
                borderRadius: brutal ? 1 : 4,
                border: brutal ? "1px solid #111" : undefined,
                boxShadow: brutal ? "1.5px 1.5px 0 #111" : undefined,
              }}
            />
            <span
              className="h-3.5 w-9"
              style={{
                borderRadius: brutal ? 1 : 4,
                border: `1px solid ${dark ? "rgba(255,255,255,0.28)" : "rgba(0,0,0,0.22)"}`,
              }}
            />
          </div>
        </div>
        <div className="relative">
          <div
            className="relative h-[66px] w-full overflow-hidden"
            style={{
              borderRadius: brutal ? 2 : 10,
              background: dark
                ? `linear-gradient(135deg, ${primary}dd, ${accent}aa)`
                : brutal
                  ? accent
                  : retro
                    ? `repeating-linear-gradient(135deg, ${primary}22 0 6px, transparent 6px 12px), #ffe6bf`
                    : `linear-gradient(135deg, ${primary}2e, ${accent}44)`,
              border: brutal ? "1.5px solid #111" : dark ? "1px solid rgba(255,255,255,0.18)" : "1px solid rgba(0,0,0,0.06)",
              boxShadow: brutal ? "3px 3px 0 #111" : dark ? `0 8px 18px -8px ${primary}aa` : undefined,
            }}
          >
            <span
              className="absolute left-2 top-2 h-10 w-[58%]"
              style={{
                borderRadius: brutal ? 1 : 6,
                background: dark ? "rgba(255,255,255,0.2)" : brutal ? "#fff" : "rgba(255,255,255,0.75)",
                border: brutal ? "1px solid #111" : "1px solid rgba(255,255,255,0.25)",
              }}
            />
            <span
              className="absolute bottom-2 right-2 h-3 w-9"
              style={{
                borderRadius: brutal ? 1 : 4,
                background: dark ? "rgba(255,255,255,0.85)" : brutal ? "#111" : accent,
              }}
            />
          </div>
        </div>
      </div>

      {/* Feature cards */}
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="p-1.5"
            style={{
              background: cardBg,
              border: `1px solid ${cardBorder}`,
              borderRadius: brutal ? 2 : radius > 10 ? 8 : 6,
              boxShadow: brutal
                ? "1.5px 1.5px 0 #111"
                : threeD
                  ? `0 6px 12px -6px ${primary}99, inset 0 1px 0 rgba(255,255,255,0.18)`
                  : undefined,
            }}
          >
            <span
              className="block h-2.5 w-2.5"
              style={{ background: item === 1 ? accent : primary, borderRadius: brutal ? 1 : 3 }}
            />
            <span
              className="mt-1.5 block h-[3px] w-[80%] rounded-full"
              style={{ background: ink, opacity: 0.55 }}
            />
            <span className="mt-1 block h-[3px] w-[96%] rounded-full" style={{ background: soft }} />
          </div>
        ))}
      </div>
    </div>
  );
}

function GalleryCard({
  item,
  disabled,
  onOpen,
  onDelete,
}: {
  item: SavedDesign;
  disabled: boolean;
  onOpen: () => void;
  onDelete: () => void;
}) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-white/[0.07] bg-white/[0.025] transition hover:border-violet-400/35 hover:bg-white/[0.04]">
      <button
        type="button"
        onClick={onOpen}
        disabled={disabled}
        title="Muat desain ini ke kanvas"
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-white/[0.06] text-left disabled:cursor-not-allowed disabled:opacity-60"
      >
        <DesignThumb spec={item.spec} />
        <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 backdrop-blur-[1px] transition group-hover:opacity-100">
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-[11.5px] font-semibold text-zinc-900 shadow-lg">
            <FolderOpen className="h-3.5 w-3.5" />
            Muat ke kanvas
          </span>
        </span>
      </button>

      <div className="p-3">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[12.5px] font-semibold text-zinc-100" title={item.title}>
              {item.title}
            </h3>
            <p className="mt-0.5 line-clamp-2 text-[11px] leading-relaxed text-zinc-500" title={item.prompt}>
              {item.prompt}
            </p>
          </div>
          <IconButton label="Hapus dari galeri" tone="danger" onClick={onDelete} className="h-7 w-7">
            <Trash2 className="h-3.5 w-3.5" />
          </IconButton>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {item.style && <MetaChip>{styleName(item.style)}</MetaChip>}
          {item.category && <MetaChip>{categoryName(item.category)}</MetaChip>}
          <EngineTag engine={item.engine} />
          <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] text-zinc-600">
            <Clock className="h-2.5 w-2.5" />
            {formatRelativeTime(item.createdAt)}
          </span>
        </div>
      </div>
    </article>
  );
}

export default function GalleryDrawer() {
  const gallery = useWorkspace((s) => s.gallery);
  const generating = useWorkspace((s) => s.generating);
  const openDrawer = useWorkspace((s) => s.openDrawer);
  const openGalleryItem = useWorkspace((s) => s.openGalleryItem);
  const deleteGalleryItem = useWorkspace((s) => s.deleteGalleryItem);

  return (
    <Drawer
      title="Galeri Inspirasi"
      subtitle={`${gallery.length} desain tersimpan · maksimal ${MAX_GALLERY}`}
      icon={<Bookmark className="h-4 w-4" />}
      onClose={() => openDrawer(null)}
      footer="Simpan desain favoritmu lewat tombol bookmark di panel hasil. Galeri tersimpan lokal di browser ini."
    >
      {gallery.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 py-12 text-center">
          <div className="relative">
            <div className="absolute -inset-3 rounded-3xl bg-violet-500/20 blur-xl" aria-hidden="true" />
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
              <Bookmark className="h-6 w-6 text-violet-200" />
            </div>
          </div>
          <h3 className="mt-5 font-display text-base font-bold text-white">Galeri masih kosong</h3>
          <p className="mt-1.5 max-w-[250px] text-[12.5px] leading-relaxed text-zinc-500">
            Tekan tombol <span className="font-semibold text-zinc-300">bookmark</span> pada panel hasil untuk menyimpan
            desain favoritmu di sini agar mudah dibuka kembali.
          </p>
        </div>
      ) : (
        <div className="space-y-3 p-3.5">
          {gallery.map((item) => (
            <GalleryCard
              key={item.id}
              item={item}
              disabled={generating}
              onOpen={() => openGalleryItem(item.id)}
              onDelete={() => deleteGalleryItem(item.id)}
            />
          ))}
        </div>
      )}
    </Drawer>
  );
}
