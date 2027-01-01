import { mix, rgbaCompact } from "../colors";
import { initialsOf, tileLook, type RenderCtx } from "./helpers";
import { icon } from "./icons";
import type { Theme } from "./theme";
import { cx, h, type VNode } from "./vnode";

function radial(theme: Theme, alpha: number): string {
  return `bg-[radial-gradient(circle,${rgbaCompact(theme.primary, alpha)},transparent_65%)]`;
}

/** Soft glow is only used on dark themes; light styles stay crisp. */
function visualGlow(ctx: RenderCtx, alpha = 0.28): VNode | null {
  const t = ctx.theme;
  if (
    t.style === "glassmorphism" ||
    t.style === "modern-dark" ||
    t.style === "synthwave" ||
    t.style === "terminal" ||
    t.style === "blueprint" ||
    t.style === "3d"
  ) {
    return h("div", { class: cx("pointer-events-none absolute -inset-10 blur-3xl", radial(t, alpha)) });
  }
  return null;
}

function frameClass(t: Theme): string {
  switch (t.style) {
    case "glassmorphism":
      return "glass-strong relative rounded-3xl p-2.5";
    case "brutalism":
      return "relative border-[3px] border-black bg-white p-2.5 shadow-brutal-lg";
    case "retro":
      return "relative rounded-3xl border-2 border-[#2b1b12] bg-[#fffaf0] p-2.5 shadow-retro-lg";
    case "corporate":
      return "relative rounded-2xl border border-slate-200 bg-white p-2.5 shadow-soft";
    case "modern-dark":
      return "relative rounded-2xl border border-white/10 bg-[#0d0d15] p-2.5 shadow-2xl shadow-black/60";
    case "aurora":
      return "relative rounded-[2rem] border border-white/80 bg-white/80 p-2.5 shadow-[0_30px_80px_-40px_rgba(79,70,229,0.5)] backdrop-blur";
    case "editorial":
      return "relative rounded-none border border-[#1f1b16]/20 bg-[#faf6ee] p-2.5 paper-shadow";
    case "synthwave":
      return "neon-border relative rounded-xl bg-[#120a2e] p-2.5";
    case "clay":
      return "clay relative rounded-[2rem] p-2.5";
    case "terminal":
      return "term-border relative rounded-none bg-[#08100b] p-2.5";
    case "riso":
      return "riso-shadow relative rounded-none border-2 border-[#1b1917] bg-[#fbf7ee] p-2.5";
    case "memphis":
      return "memphis-shadow relative rounded-2xl border-[3px] border-[#111] bg-white p-2.5";
    case "blueprint":
      return "bp-frame relative rounded-none bg-[#0d3766]/70 p-2.5";
    case "solarpunk":
      return "sol-card sol-shadow relative border border-[#2f4a2b]/15 bg-[#fbfcf2] p-2.5";
    case "3d":
      return "d3-surface d3-tilt relative rounded-[2rem] p-2.5";
    case "minimalist":
    default:
      return "relative rounded-2xl border border-zinc-900/10 bg-white p-2.5 shadow-[0_30px_80px_-40px_rgba(24,24,27,0.4)]";
  }
}

const CHART_HEIGHTS = [
  "h-[36%]",
  "h-[54%]",
  "h-[46%]",
  "h-[64%]",
  "h-[58%]",
  "h-[74%]",
  "h-[66%]",
  "h-[88%]",
  "h-[72%]",
  "h-full",
];

function saasVisual(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const pill = cx("inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold", t.bgSoft, t.check);
  const statCards: [string, string][] = [
    ["Pendapatan", "Rp84,2jt"],
    ["Tugas selesai", "128"],
    ["Tim aktif", "24"],
  ];
  const sidebarItems = ["w-16", "w-20", "w-14", "w-[4.5rem]", "w-12"];

  return h(
    "div",
    { class: "relative mx-auto w-full max-w-lg" },
    visualGlow(ctx, 0.26),
    h(
      "div",
      { class: frameClass(t) },
      h(
        "div",
        { class: cx("overflow-hidden rounded-2xl border", t.softBorder) },
        // window bar
        h(
          "div",
          { class: cx("flex items-center gap-1.5 border-b px-4 py-3", t.softBorder, t.bgSoft) },
          h("span", { class: "h-2.5 w-2.5 rounded-full bg-red-400" }),
          h("span", { class: "h-2.5 w-2.5 rounded-full bg-amber-400" }),
          h("span", { class: "h-2.5 w-2.5 rounded-full bg-emerald-400" }),
          h("span", { class: "ml-3 h-2 w-24 rounded-full bg-current opacity-15 sm:w-36" }),
        ),
        h(
          "div",
          { class: "flex" },
          // sidebar
          h(
            "div",
            { class: cx("hidden w-36 shrink-0 flex-col gap-1.5 border-r p-4 sm:flex", t.softBorder) },
            h(
              "div",
              { class: "mb-3 flex items-center gap-2" },
              h("span", { class: "h-6 w-6 rounded-lg bg-gradient-to-br from-brand-500 to-accent" }),
              h("span", { class: "h-2 w-14 rounded-full bg-current opacity-25" }),
            ),
            sidebarItems.map((w, i) =>
              h(
                "div",
                {
                  class: cx(
                    "flex items-center gap-2 rounded-lg px-2 py-1.5",
                    i === 0 ? t.bgSoft : "opacity-50",
                  ),
                },
                h("span", { class: cx("h-2 w-2 shrink-0 rounded-full", i === 0 ? "bg-brand-500" : "bg-current") }),
                h("span", { class: cx("h-2 rounded-full bg-current opacity-40", w) }),
              ),
            ),
          ),
          // main panel
          h(
            "div",
            { class: "min-w-0 flex-1 p-4 sm:p-5" },
            h(
              "div",
              { class: "flex items-center justify-between gap-3" },
              h(
                "div",
                null,
                h("p", { class: "text-xs font-semibold sm:text-sm" }, "Ringkasan minggu ini"),
                h("p", { class: cx("mt-0.5 text-[10px] sm:text-[11px]", t.muted) }, "12 – 18 Oktober"),
              ),
              h("span", { class: pill }, icon("trending-up", "h-3 w-3"), "+12,4%"),
            ),
            h(
              "div",
              { class: "mt-4 grid grid-cols-3 gap-2 sm:gap-2.5" },
              statCards.map(([label, value]) =>
                h(
                  "div",
                  { class: cx("rounded-xl p-2.5 sm:p-3", t.bgSoft) },
                  h("p", { class: cx("truncate text-[10px]", t.muted) }, label),
                  h("p", { class: "mt-1 truncate font-display text-xs font-bold sm:text-sm" }, value),
                ),
              ),
            ),
            h(
              "div",
              { class: cx("mt-3.5 rounded-xl p-3.5 sm:p-4", t.bgSoft) },
              h(
                "div",
                { class: "flex items-center justify-between" },
                h("p", { class: "text-xs font-semibold" }, "Aktivitas tim"),
                h("span", { class: cx("text-[10px]", t.muted) }, "7 hari terakhir"),
              ),
              h(
                "div",
                { class: "mt-4 flex h-20 items-end gap-1.5 sm:h-24" },
                CHART_HEIGHTS.map((height, i) =>
                  h("div", {
                    class: cx(
                      "flex-1 rounded-t-md",
                      i === CHART_HEIGHTS.length - 1
                        ? "bg-accent"
                        : "bg-gradient-to-t from-brand-600 to-brand-400",
                      height,
                    ),
                  }),
                ),
              ),
            ),
            h(
              "div",
              { class: "mt-3.5 hidden space-y-2 sm:block" },
              ["Selesaikan desain onboarding", "Review laporan bulanan"].map((task) =>
                h(
                  "div",
                  { class: cx("flex items-center gap-2.5 rounded-xl px-3 py-2", t.bgSoft) },
                  icon("check-circle", cx("h-3.5 w-3.5 shrink-0", t.check)),
                  h("span", { class: "text-[11px] font-medium" }, task),
                ),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

function portfolioVisual(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const brand = ctx.brand;
  const initials = initialsOf(brand);
  const c1 = mix(t.primary, "#ffffff", 0.1);
  const c2 = mix(t.primary, "#000000", 0.35);
  const c3 = mix(t.accent, "#000000", 0.1);
  const gradClass = `bg-[linear-gradient(145deg,${c1},${c2}_55%,${c3})]`;

  const frame = cx(
    "relative overflow-hidden",
    t.style === "brutalism" || t.style === "editorial" || t.style === "terminal" || t.style === "riso" || t.style === "blueprint"
      ? "rounded-none"
      : t.style === "memphis"
        ? "rounded-2xl"
        : t.style === "solarpunk"
          ? "sol-card"
          : t.style === "clay"
            ? "rounded-[2.5rem]"
            : t.style === "synthwave"
              ? "rounded-xl"
              : "rounded-[2rem]",
    t.style === "brutalism"
      ? "border-[3px] border-black shadow-brutal-lg"
      : t.style === "retro"
        ? "border-2 border-[#2b1b12] shadow-retro-lg"
        : t.style === "glassmorphism"
          ? "glass-strong"
          : t.style === "modern-dark"
            ? "border border-white/10 bg-white/[0.03]"
            : t.style === "synthwave"
              ? "neon-border bg-[#120a2e]"
              : t.style === "corporate"
                ? "border border-slate-200 bg-white shadow-soft"
                : t.style === "aurora"
                  ? "border border-white/80 bg-white/80 shadow-[0_30px_80px_-40px_rgba(79,70,229,0.5)] backdrop-blur"
                  : t.style === "editorial"
                    ? "border border-[#1f1b16]/20 bg-[#faf6ee] paper-shadow"
                    : t.style === "clay"
                      ? "clay"
                      : t.style === "terminal"
                        ? "term-border bg-[#08100b]"
                        : t.style === "riso"
                          ? "riso-shadow-accent border-2 border-[#1b1917] bg-[#fbf7ee]"
                          : t.style === "memphis"
                            ? "memphis-shadow border-[3px] border-[#111] bg-white"
                            : t.style === "blueprint"
                              ? "bp-frame bg-[#0d3766]/70"
                              : t.style === "solarpunk"
                                ? "sol-shadow border border-[#2f4a2b]/15 bg-[#fbfcf2]"
                                : t.style === "3d"
                                  ? "d3-surface d3-tilt"
                                  : "border border-zinc-900/10 bg-white shadow-[0_30px_80px_-40px_rgba(24,24,27,0.4)]",
  );

  return h(
    "div",
    { class: "relative mx-auto w-full max-w-sm" },
    visualGlow(ctx, 0.24),
    h(
      "div",
      { class: frame },
      h(
        "div",
        { class: cx("relative flex aspect-[4/4.4] flex-col justify-end overflow-hidden p-6", gradClass) },
        h("div", { class: "bg-grid absolute inset-0 opacity-20" }),
        h(
          "span",
          { class: "pointer-events-none absolute -right-4 -top-10 select-none font-display text-[11rem] leading-none text-white/15" },
          initials.slice(0, 1),
        ),
        h("div", { class: "absolute right-7 top-7 h-24 w-24 rounded-full border-[6px] border-white/25" }),
        h("div", { class: "absolute right-16 top-24 h-14 w-14 rotate-12 rounded-2xl bg-accent opacity-90" }),
        h(
          "div",
          { class: "relative z-10" },
          h(
            "span",
            { class: "inline-flex items-center gap-2 rounded-full bg-black/30 px-3 py-1 text-[11px] font-medium text-white backdrop-blur" },
            h("span", { class: "h-2 w-2 rounded-full bg-emerald-400" }),
            "Tersedia untuk proyek baru",
          ),
          h("p", { class: "mt-3 font-display text-2xl font-bold leading-tight text-white sm:text-3xl" }, brand),
          h("p", { class: "mt-1 text-sm text-white/80" }, "Product Designer & Frontend Developer"),
        ),
      ),
      h(
        "div",
        { class: "flex items-center justify-between gap-3 px-5 py-4" },
        h(
          "div",
          null,
          h("p", { class: "text-sm font-semibold" }, "Lihat karya terbaru"),
          h("p", { class: cx("mt-0.5 text-xs", t.muted) }, "12 proyek pilihan · 2024–2027"),
        ),
        h(
          "span",
          { class: cx("flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-500", t.onBrand) },
          icon("arrow-up-right", "h-4 w-4"),
        ),
      ),
    ),
    h(
      "div",
      { class: cx("mt-7 flex items-center justify-between gap-4 border-t pt-5", t.softBorder) },
      h(
        "div",
        null,
        h("p", { class: "font-display text-2xl font-bold leading-none" }, "8+"),
        h("p", { class: cx("mt-1.5 text-xs", t.muted) }, "tahun pengalaman"),
      ),
      h(
        "div",
        null,
        h("div", { class: "flex items-center gap-1" }, [0, 1, 2, 3, 4].map(() => icon("star", cx("h-3.5 w-3.5 fill-current", t.star)))),
        h("p", { class: cx("mt-1.5 text-xs", t.muted) }, "4,9/5 rating klien"),
      ),
    ),
  );
}

function ecommerceVisual(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const lookA = tileLook(0, t);
  const lookB = tileLook(2, t);
  const lookC = tileLook(1, t);

  const productTile = (
    look: { bgClass: string; fgClass: string },
    iconName: string,
    tag: string,
    name: string,
    price: string,
    aspect: string,
  ): VNode =>
    h(
      "div",
      { class: t.tile },
      h(
        "div",
        { class: cx("relative flex items-center justify-center overflow-hidden", aspect, look.bgClass) },
        h("div", { class: "bg-grid absolute inset-0 opacity-15" }),
        icon(iconName, cx("relative h-14 w-14 opacity-80", look.fgClass)),
        h("span", { class: cx("absolute left-3 top-3", t.badge) }, tag),
      ),
      h(
        "div",
        { class: "p-4" },
        h("p", { class: "font-display text-sm font-bold leading-snug sm:text-base" }, name),
        h("p", { class: cx("mt-1 font-display text-base font-bold sm:text-lg", t.check) }, price),
      ),
    );

  return h(
    "div",
    { class: "relative mx-auto w-full max-w-md sm:max-w-lg" },
    visualGlow(ctx, 0.22),
    h(
      "div",
      { class: "relative grid grid-cols-2 gap-4 sm:gap-5" },
      h(
        "div",
        { class: "space-y-4 sm:space-y-5" },
        productTile(lookA, "shopping-bag", "Best Seller", "Totebag Kanvas Loka", "Rp189.000", "aspect-[4/4.6]"),
        h(
          "div",
          { class: cx("flex items-center gap-2.5", t.panel) },
          icon("star", cx("h-4 w-4 shrink-0 fill-current", t.star)),
          h(
            "div",
            null,
            h("p", { class: "text-xs font-bold leading-none" }, "4,9/5"),
            h("p", { class: cx("mt-1 text-[10px]", t.muted) }, "12.000+ pelanggan"),
          ),
        ),
      ),
      h(
        "div",
        { class: "mt-8 space-y-4 sm:mt-12 sm:space-y-5" },
        productTile(lookB, "sun", "Baru", "Lilin Aroma Senja", "Rp149.000", "aspect-square"),
        productTile(lookC, "heart", "Favorit", "Tumbler Bambu 450ml", "Rp165.000", "aspect-[4/3]"),
      ),
    ),
    t.style === "retro" || t.style === "brutalism" || t.style === "memphis" || t.style === "3d"
      ? h(
          "div",
          {
            class: cx(
              "absolute -bottom-5 -left-4 flex h-20 w-20 -rotate-6 flex-col items-center justify-center rounded-full bg-accent shadow-xl sm:-left-6",
              t.onAccent,
            ),
          },
          h("span", { class: "font-display text-xl font-bold leading-none" }, "20%"),
          h("span", { class: "mt-0.5 text-[10px] font-bold uppercase tracking-wider" }, "Hemat"),
        )
      : null,
  );
}

function agencyVisual(ctx: RenderCtx): VNode {
  const t = ctx.theme;

  const caseCard = (
    tag: string,
    title: string,
    desc: string,
    stat: string,
    statLabel: string,
    offset: string,
  ): VNode =>
    h(
      "div",
      { class: cx(t.card, "relative", offset) },
      h(
        "div",
        { class: "flex items-start justify-between gap-3" },
        h("span", { class: t.tag }, tag),
        h("span", { class: cx("shrink-0", t.check) }, icon("arrow-up-right", "h-5 w-5")),
      ),
      h("h3", { class: "mt-5 font-display text-2xl font-bold leading-tight" }, title),
      h("p", { class: cx("mt-1.5 text-sm", t.muted) }, desc),
      h(
        "div",
        { class: cx("mt-6 border-t pt-4", t.softBorder) },
        h("p", { class: cx("font-display text-3xl font-bold leading-none", t.check) }, stat),
        h("p", { class: cx("mt-2 text-xs", t.muted) }, statLabel),
      ),
    );

  return h(
    "div",
    { class: "relative mx-auto w-full max-w-md" },
    visualGlow(ctx, 0.2),
    t.style === "brutalism" || t.style === "retro"
      ? h("div", { class: "absolute -right-2 top-4 hidden h-24 w-24 rotate-12 rounded-3xl bg-accent opacity-80 sm:block" })
      : null,
    h("div", { class: "relative" }, caseCard("Brand Identity", "Kopi Kala", "Rebranding & situs pemesanan", "+182%", "engagement dalam 3 bulan", "ml-auto w-[90%]")),
    h("div", { class: "relative -mt-2" }, caseCard("Web Experience", "Northwind", "Situs B2B & pusat sumber daya", "2,4×", "leads masuk berkualitas", "w-[84%]")),
  );
}

function eventVisual(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const infos: [string, string, string][] = [
    ["calendar", "Tanggal", "12–14 Oktober 2027"],
    ["map-pin", "Lokasi", "JCC, Jakarta"],
    ["users", "Peserta", "1.200+ kursi"],
  ];
  const speakers = ["Nadia Pratama", "Adrian Wibowo", "Sinta Maharani", "Yoga Saputra", "Maya Kartika"];

  return h(
    "div",
    { class: "mx-auto mt-12 w-full max-w-3xl" },
    h(
      "div",
      { class: "grid gap-4 sm:grid-cols-3" },
      infos.map(([ic, label, value]) =>
        h(
          "div",
          { class: cx(t.panel, "flex items-center gap-3 text-left") },
          icon(ic, cx("h-5 w-5 shrink-0", t.check)),
          h(
            "div",
            { class: "min-w-0" },
            h("p", { class: cx("text-[11px] uppercase tracking-wider", t.muted) }, label),
            h("p", { class: "mt-0.5 text-sm font-semibold" }, value),
          ),
        ),
      ),
    ),
    h(
      "div",
      { class: "mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row" },
      h(
        "div",
        { class: "flex -space-x-2.5" },
        speakers.map((name, i) => {
          const look = tileLook(i + 1, t);
          return h(
            "span",
            {
              class: cx(
                "flex h-11 w-11 items-center justify-center rounded-full border-2 border-white text-[11px] font-bold",
                look.bgClass,
                look.fgClass,
              ),
            },
            initialsOf(name),
          );
        }),
      ),
      h(
        "p",
        { class: cx("text-sm", t.muted) },
        "Nadia, Adrian, Sinta, ",
        h("span", { class: "font-semibold" }, "+37 pembicara lainnya"),
      ),
    ),
  );
}

export function heroVisual(ctx: RenderCtx): VNode {
  switch (ctx.spec.category) {
    case "portfolio":
      return portfolioVisual(ctx);
    case "ecommerce":
      return ecommerceVisual(ctx);
    case "agency":
      return agencyVisual(ctx);
    case "event":
      return eventVisual(ctx);
    case "saas":
    default:
      return saasVisual(ctx);
  }
}

/** Decorative light-theme hero backdrop (dark themes already have a global backdrop). */
/** Decorative motif layer chosen from the active design recipe. */
export function motifDeco(ctx: RenderCtx): VNode | null {
  const t = ctx.theme;
  switch (ctx.motif) {
    case "grid":
      return h("div", {
        class: cx("bg-grid motif-fade pointer-events-none absolute inset-0", t.dark ? "opacity-70" : "opacity-80"),
      });
    case "dots":
      return h("div", { class: "bg-dots motif-fade pointer-events-none absolute inset-0 opacity-70" });
    case "stripes":
      return h("div", { class: "bg-stripes motif-fade pointer-events-none absolute inset-0 opacity-80" });
    case "glow":
      return h("div", {
        class:
          "pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--brand-500),transparent_62%)] opacity-[0.16]",
      });
    default:
      return null;
  }
}

export function heroDeco(ctx: RenderCtx): VNode | null {
  const t = ctx.theme;
  if (t.style === "brutalism") {
    return h("div", { class: "grain pointer-events-none absolute inset-0 opacity-40" });
  }
  if (t.style === "retro") {
    return h(
      "div",
      { class: "pointer-events-none absolute inset-0 overflow-hidden" },
      h("div", { class: "retro-rays absolute -right-32 -top-32 h-[26rem] w-[26rem] rounded-full opacity-70" }),
      h("div", { class: "retro-dots absolute -left-10 bottom-0 h-56 w-56 rounded-full opacity-60" }),
    );
  }
  if (t.style === "synthwave") {
    return h(
      "div",
      { class: "pointer-events-none absolute inset-0 overflow-hidden" },
      h("div", { class: "sunset absolute inset-x-0 top-0 h-72 opacity-70" }),
      h("div", { class: "scanlines absolute inset-0 opacity-50" }),
    );
  }
  if (t.style === "clay") {
    return h(
      "div",
      { class: "pointer-events-none absolute inset-0 overflow-hidden" },
      h("div", { class: "clay-blob-a absolute -right-16 top-8 h-56 w-56 rounded-full opacity-60 blur-2xl" }),
      h("div", { class: "clay-blob-b absolute -left-16 bottom-6 h-48 w-48 rounded-full opacity-50 blur-2xl" }),
    );
  }
  if (t.style === "riso") {
    return h(
      "div",
      { class: "pointer-events-none absolute inset-0 overflow-hidden" },
      h("div", { class: "riso-halftone-accent absolute inset-0 opacity-40" }),
    );
  }
  if (t.style === "memphis") {
    return h(
      "div",
      { class: "pointer-events-none absolute inset-0 overflow-hidden" },
      h("div", { class: "memphis-confetti absolute inset-0 opacity-40" }),
    );
  }
  if (t.style === "blueprint") {
    return h(
      "div",
      { class: "pointer-events-none absolute inset-0 overflow-hidden" },
      h("div", { class: "bp-grid absolute inset-0 opacity-50" }),
    );
  }
  if (t.style === "solarpunk") {
    return h(
      "div",
      { class: "pointer-events-none absolute inset-0 overflow-hidden" },
      h("div", { class: "sol-sun absolute -right-24 top-0 h-96 w-96 rounded-full opacity-70 blur-3xl" }),
      h("div", { class: "sol-leaf absolute -left-20 bottom-0 h-80 w-80 rounded-full opacity-60 blur-3xl" }),
    );
  }
  if (t.style === "3d") {
    return h(
      "div",
      { class: "pointer-events-none absolute inset-0 overflow-hidden", "aria-hidden": "true" },
      h("div", { class: "d3-ring d3-tumble-a absolute -right-16 top-24 h-40 w-40 opacity-25" }),
      h("div", { class: "d3-cube d3-float-b absolute left-[4%] top-40 hidden h-14 w-14 opacity-70 sm:block" }),
    );
  }
  return null;
}
