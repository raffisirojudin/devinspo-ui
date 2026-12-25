"use client";

import { Check, Clock, History, RotateCcw } from "lucide-react";
import { cx } from "@/lib/cx";
import { formatRelativeTime } from "@/lib/format";
import { categoryName, paletteLabel, styleName } from "@/lib/labels";
import { MAX_VERSIONS, useWorkspace } from "@/lib/store";
import type { DesignVersion } from "@/lib/types";
import Drawer from "./Drawer";
import { StyleSwatch } from "./StyleSwatch";
import { EngineTag, MetaChip } from "./ui";

function VersionCard({
  version,
  index,
  active,
  disabled,
  onRestore,
}: {
  version: DesignVersion;
  index: number;
  active: boolean;
  disabled: boolean;
  onRestore: () => void;
}) {
  const spec = version.spec;
  const primary = spec?.primary ?? "#8b5cf6";
  const accent = spec?.accent ?? "#f59e0b";

  return (
    <div
      className={cx(
        "rounded-2xl border p-3 transition",
        active
          ? "border-violet-400/50 bg-violet-500/[0.08] ring-1 ring-violet-400/15"
          : "border-white/[0.07] bg-white/[0.025] hover:border-white/[0.14] hover:bg-white/[0.04]",
      )}
    >
      <div className="flex items-start gap-3">
        {spec ? (
          <StyleSwatch style={spec.style} primary={primary} accent={accent} />
        ) : (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] border border-white/10 bg-white/[0.04] font-mono text-[10px] text-zinc-400">
            #{index + 1}
          </span>
        )}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <span className="font-mono text-[10px] font-semibold text-zinc-500">V{index + 1}</span>
            {active && (
              <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-violet-100">
                <Check className="h-2.5 w-2.5" strokeWidth={3} />
                Aktif
              </span>
            )}
            <EngineTag engine={version.engine} className="ml-auto" />
          </div>
          <p className="mt-1 truncate text-[12.5px] font-semibold text-zinc-100" title={version.title}>
            {version.title}
          </p>
          <p className="mt-0.5 line-clamp-2 text-[11.5px] leading-relaxed text-zinc-500">{version.summary}</p>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
        {spec && (
          <>
            <MetaChip>{styleName(spec.style)}</MetaChip>
            <MetaChip>{categoryName(spec.category)}</MetaChip>
            <MetaChip>
              <span
                className="h-2 w-2 rounded-full ring-1 ring-inset ring-white/25"
                style={{ background: primary }}
                aria-hidden="true"
              />
              {paletteLabel(spec)}
            </MetaChip>
            <MetaChip className="hidden sm:inline-flex">
              <span
                className="h-2 w-2 rounded-full ring-1 ring-inset ring-white/25"
                style={{ background: accent }}
                aria-hidden="true"
              />
              Aksen
            </MetaChip>
          </>
        )}
        <span className="ml-auto inline-flex items-center gap-1 font-mono text-[10px] text-zinc-600">
          <Clock className="h-2.5 w-2.5" />
          {formatRelativeTime(version.createdAt)}
        </span>
      </div>

      {!active && (
        <button
          type="button"
          onClick={onRestore}
          disabled={disabled}
          className="mt-2.5 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] text-[11.5px] font-semibold text-zinc-200 transition hover:border-violet-400/40 hover:bg-violet-500/15 hover:text-white disabled:pointer-events-none disabled:opacity-40"
        >
          <RotateCcw className="h-3 w-3" />
          Kembali ke versi ini
        </button>
      )}
    </div>
  );
}

export default function HistoryDrawer() {
  const versions = useWorkspace((s) => s.versions);
  const currentIndex = useWorkspace((s) => s.currentIndex);
  const generating = useWorkspace((s) => s.generating);
  const openDrawer = useWorkspace((s) => s.openDrawer);
  const restoreVersion = useWorkspace((s) => s.restoreVersion);

  const ordered = versions.map((version, index) => ({ version, index })).reverse();

  return (
    <Drawer
      title="Riwayat Versi"
      subtitle={`${versions.length} dari maksimal ${MAX_VERSIONS} versi tersimpan`}
      icon={<History className="h-4 w-4" />}
      onClose={() => openDrawer(null)}
      footer="Setiap generate dan revisi tercatat otomatis. Pilih versi mana pun untuk kembali — riwayat tersimpan di browser ini."
    >
      {ordered.length === 0 ? (
        <div className="flex h-full flex-col items-center justify-center px-8 py-12 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
            <Clock className="h-6 w-6 text-violet-200" />
          </div>
          <h3 className="mt-4 font-display text-base font-bold text-white">Belum ada riwayat</h3>
          <p className="mt-1.5 max-w-[240px] text-[12.5px] leading-relaxed text-zinc-500">
            Buat desain pertamamu, lalu setiap perubahan akan tersimpan sebagai versi di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5 p-3.5">
          {ordered.map(({ version, index }) => (
            <VersionCard
              key={version.id}
              version={version}
              index={index}
              active={index === currentIndex}
              disabled={generating}
              onRestore={() => restoreVersion(index)}
            />
          ))}
        </div>
      )}
    </Drawer>
  );
}
