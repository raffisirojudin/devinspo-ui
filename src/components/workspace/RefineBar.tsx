"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUp, LoaderCircle, MessageSquareText, Sparkles } from "lucide-react";
import { cx } from "@/lib/cx";
import { formatClock } from "@/lib/format";
import { INSPIRE_REFINE_SUGGESTIONS } from "@/lib/inspire-types";
import { REFINE_SUGGESTIONS } from "@/lib/presets";
import { useWorkspace } from "@/lib/store";

export default function RefineBar() {
  const current = useWorkspace((s) => s.versions[s.currentIndex]);
  const chat = useWorkspace((s) => s.chat);
  const generating = useWorkspace((s) => s.generating);
  const generatingKind = useWorkspace((s) => s.generatingKind);
  const refine = useWorkspace((s) => s.refine);

  const [draft, setDraft] = useState("");
  const chatScrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const refining = generating && generatingKind === "refine";
  const busy = generating && generatingKind !== "refine";

  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chat.length, refining]);

  if (!current) return null;

  const isInspire = !!current.inspire;
  const suggestions = isInspire ? INSPIRE_REFINE_SUGGESTIONS : REFINE_SUGGESTIONS;

  const submit = (value: string) => {
    const text = value.trim();
    if (!text || generating) return;
    setDraft("");
    void refine(text);
  };

  return (
    <div className="shrink-0 border-t border-white/[0.06] bg-[#0b0b12]/95 backdrop-blur">
      {/* Conversation */}
      {chat.length > 0 && (
        <div
          ref={chatScrollRef}
          className="scroll-slim max-h-[164px] space-y-2 overflow-y-auto px-3 pt-3 sm:px-4"
          aria-live="polite"
          aria-label="Riwayat revisi"
        >
          {chat.map((message) =>
            message.role === "user" ? (
              <div key={message.id} className="flex justify-end">
                <div className="max-w-[86%] rounded-2xl rounded-br-md border border-violet-400/25 bg-violet-500/[0.14] px-3 py-1.5 text-[12.5px] leading-relaxed text-violet-50">
                  {message.text}
                </div>
              </div>
            ) : (
              <div key={message.id} className="flex items-start gap-2">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-violet-200">
                  <Sparkles className="h-3 w-3" />
                </span>
                <div className="min-w-0 max-w-[86%]">
                  <div className="rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.035] px-3 py-1.5 text-[12.5px] leading-relaxed text-zinc-200">
                    {message.text}
                  </div>
                  <span className="mt-0.5 block pl-1 font-mono text-[9.5px] text-zinc-600">
                    {formatClock(message.createdAt)}
                  </span>
                </div>
              </div>
            ),
          )}
          {refining && (
            <div className="flex items-start gap-2">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-violet-200">
                <Sparkles className="h-3 w-3" />
              </span>
              <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.035] px-3 py-2 text-violet-200">
                <span className="typing-dot" />
                <span className="typing-dot" />
                <span className="typing-dot" />
              </div>
            </div>
          )}
        </div>
      )}

      {/* Quick suggestions */}
      {chat.length === 0 && !refining && (
        <div className="scroll-slim flex items-center gap-1.5 overflow-x-auto px-3 pt-2.5 sm:px-4">
          <span className="hidden shrink-0 items-center gap-1 text-[10.5px] font-medium text-zinc-500 sm:inline-flex">
            <MessageSquareText className="h-3 w-3" />
            Saran:
          </span>
          {suggestions.map((suggestion) => (
            <button
              key={suggestion}
              type="button"
              disabled={generating}
              onClick={() => submit(suggestion)}
              className="shrink-0 rounded-full border border-white/[0.07] bg-white/[0.025] px-2.5 py-1 text-[11px] text-zinc-300 transition hover:border-violet-400/40 hover:bg-violet-500/10 hover:text-violet-100 disabled:opacity-50"
            >
              {suggestion}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={(event) => {
          event.preventDefault();
          submit(draft);
        }}
        className="flex items-center gap-2 px-3 py-2.5 sm:px-4"
      >
        <div
          className={cx(
            "flex h-10 min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/[0.08] bg-[#0f0f18] pl-3 pr-2 transition",
            "focus-within:border-violet-400/50 focus-within:ring-2 focus-within:ring-violet-500/15",
          )}
        >
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-violet-300" />
          <input
            ref={inputRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            disabled={busy}
            placeholder={
              refining
                ? "Sedang menerapkan revisi…"
                : isInspire
                  ? chat.length > 0
                    ? "Minta revisi lanjutan… ketik “bantuan” untuk daftar perintah"
                    : "Mis. “buat tema gelap”, “perbesar judul”, “ganti judul menjadi …”, atau ketik “bantuan”"
                  : chat.length > 0
                    ? "Minta revisi lanjutan…"
                    : "Minta revisi, mis. “perbesar hero” atau “ganti warna ke biru”"
            }
            aria-label="Instruksi revisi desain"
            spellCheck={false}
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-[13px] text-zinc-100 placeholder:text-zinc-600 focus:outline-none disabled:opacity-60"
          />
          <span className="hidden shrink-0 rounded-md border border-white/[0.07] bg-white/[0.03] px-1.5 py-0.5 font-mono text-[9.5px] text-zinc-500 sm:inline">
            Refine
          </span>
        </div>
        <button
          type="submit"
          disabled={!draft.trim() || generating}
          aria-label="Kirim instruksi revisi"
          title="Kirim instruksi revisi"
          className="btn-generate inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white transition active:scale-95 disabled:opacity-40"
        >
          {refining ? (
            <LoaderCircle className="h-4 w-4 animate-app-spin" />
          ) : (
            <ArrowUp className="h-4 w-4" strokeWidth={2.6} />
          )}
        </button>
      </form>
    </div>
  );
}
