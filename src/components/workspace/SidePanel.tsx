"use client";

import type { ComponentType } from "react";
import { Layers, Sparkles } from "lucide-react";
import { cx } from "@/lib/cx";
import { useWorkspace, type PanelMode } from "@/lib/store";
import InspirePanel from "./InspirePanel";
import PromptPanel from "./PromptPanel";

const MODES: { id: PanelMode; label: string; hint: string; icon: ComponentType<{ className?: string }> }[] = [
  { id: "prompt", label: "Prompt", hint: "Buat desain baru dari brief", icon: Sparkles },
  { id: "inspire", label: "Mode Inspirasi", hint: "Impor kode HTML lalu poles langsung", icon: Layers },
];

export default function SidePanel() {
  const panelMode = useWorkspace((s) => s.panelMode);
  const setPanelMode = useWorkspace((s) => s.setPanelMode);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="shrink-0 border-b border-white/[0.06] bg-[#0a0a11]/60 px-3 py-2.5 sm:px-4">
        <div
          role="tablist"
          aria-label="Mode panel kiri"
          className="flex w-full items-center gap-0.5 rounded-xl border border-white/[0.06] bg-white/[0.03] p-1"
        >
          {MODES.map((mode) => {
            const active = panelMode === mode.id;
            const Icon = mode.icon;
            return (
              <button
                key={mode.id}
                type="button"
                role="tab"
                aria-selected={active}
                title={mode.hint}
                onClick={() => setPanelMode(mode.id)}
                className={cx(
                  "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg px-2 text-[12px] font-semibold transition",
                  active ? "bg-white/[0.1] text-white shadow-sm" : "text-zinc-500 hover:text-zinc-200",
                )}
              >
                <Icon className={cx("h-3.5 w-3.5", active ? "text-violet-200" : "text-zinc-500")} />
                {mode.label}
              </button>
            );
          })}
        </div>
      </div>
      <div className="min-h-0 flex-1">{panelMode === "inspire" ? <InspirePanel /> : <PromptPanel />}</div>
    </div>
  );
}
