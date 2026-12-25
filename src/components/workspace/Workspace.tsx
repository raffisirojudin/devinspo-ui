"use client";

import { useEffect } from "react";
import { Eye, SquarePen } from "lucide-react";
import { cx } from "@/lib/cx";
import { useWorkspace } from "@/lib/store";
import GalleryDrawer from "./GalleryDrawer";
import HistoryDrawer from "./HistoryDrawer";
import PromptPanel from "./PromptPanel";
import ResultPanel from "./ResultPanel";
import Toast from "./Toast";
import TopBar from "./TopBar";

export default function Workspace() {
  const hydrated = useWorkspace((s) => s.hydrated);
  const mobileView = useWorkspace((s) => s.mobileView);
  const setMobileView = useWorkspace((s) => s.setMobileView);
  const drawer = useWorkspace((s) => s.drawer);
  const setEngineInfo = useWorkspace((s) => s.setEngineInfo);
  const undo = useWorkspace((s) => s.undo);
  const redo = useWorkspace((s) => s.redo);
  const versionCount = useWorkspace((s) => s.versions.length);
  const hasResult = useWorkspace((s) => s.versions.length > 0 && s.currentIndex >= 0);

  /* Rehydrate persisted workspace state after mount (avoids SSR mismatch). */
  useEffect(() => {
    void useWorkspace.persist.rehydrate();
    // Safety net in case storage access throws before the rehydrate callback runs.
    const timer = window.setTimeout(() => {
      if (!useWorkspace.getState().hydrated) useWorkspace.setState({ hydrated: true });
    }, 700);
    return () => window.clearTimeout(timer);
  }, []);

  /* Detect the active generator engine (AI provider vs. built-in local engine). */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/config", { cache: "no-store" });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as { engine?: string; provider?: string | null; model?: string | null };
        if (cancelled) return;
        setEngineInfo({
          engine: data.engine === "ai" ? "ai" : "local",
          provider: data.provider ?? null,
          model: data.model ?? null,
        });
      } catch {
        if (!cancelled) setEngineInfo({ engine: "local", provider: null, model: null });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [setEngineInfo]);

  /* First visit on small screens: open the prompt panel instead of the empty canvas. */
  useEffect(() => {
    if (!hydrated) return;
    const state = useWorkspace.getState();
    if (state.versions.length === 0 && window.matchMedia("(max-width: 1023px)").matches) {
      setMobileView("prompt");
    }
  }, [hydrated, setMobileView]);

  /* Undo / redo keyboard shortcuts (ignored while typing in form fields). */
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      const target = event.target as HTMLElement | null;
      const typing =
        !!target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if (typing) return;
      const key = event.key.toLowerCase();
      if (key === "z") {
        event.preventDefault();
        if (event.shiftKey) redo();
        else undo();
      } else if (key === "y") {
        event.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [undo, redo]);

  return (
    <div className="app-shell flex h-dvh w-full flex-col overflow-hidden font-sans text-zinc-100">
      <TopBar />

      {/* Mobile panel switch */}
      <div
        className="flex shrink-0 items-center gap-1 border-b border-white/[0.06] bg-[#090910] p-1.5 lg:hidden"
        role="tablist"
        aria-label="Panel kerja"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === "prompt"}
          onClick={() => setMobileView("prompt")}
          className={cx(
            "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold transition",
            mobileView === "prompt" ? "bg-white/[0.09] text-white" : "text-zinc-500 hover:text-zinc-200",
          )}
        >
          <SquarePen className="h-3.5 w-3.5" />
          Prompt
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobileView === "result"}
          onClick={() => setMobileView("result")}
          className={cx(
            "inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold transition",
            mobileView === "result" ? "bg-white/[0.09] text-white" : "text-zinc-500 hover:text-zinc-200",
          )}
        >
          <Eye className="h-3.5 w-3.5" />
          Hasil
          {hasResult && (
            <span className="flex h-4 min-w-4 items-center justify-center rounded-full bg-violet-500/25 px-1 font-mono text-[9.5px] font-semibold text-violet-100">
              {versionCount}
            </span>
          )}
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1">
        {/* Left: prompt & selectors */}
        <aside
          className={cx(
            "panel-surface min-h-0 w-full flex-col border-white/[0.06] lg:flex lg:w-[400px] lg:shrink-0 lg:border-r xl:w-[436px]",
            mobileView === "prompt" ? "flex" : "hidden",
          )}
          aria-label="Panel prompt dan pengaturan desain"
        >
          <PromptPanel />
        </aside>

        {/* Right: preview, code, refine */}
        <main
          className={cx(
            "min-h-0 min-w-0 flex-1 flex-col bg-[#08080d]/60 lg:flex",
            mobileView === "result" ? "flex" : "hidden",
          )}
          aria-label="Panel hasil desain"
        >
          <ResultPanel />
        </main>
      </div>

      {drawer === "history" && <HistoryDrawer />}
      {drawer === "gallery" && <GalleryDrawer />}

      <Toast />
    </div>
  );
}
