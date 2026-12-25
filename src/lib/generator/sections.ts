import type { SectionId } from "../types";
import { rgbaCompact } from "../colors";
import { CATEGORIES } from "../presets";
import { fill, type SectionIntro, type ShowcaseItem } from "./content";
import { NAV_CTA_LABEL, SECTION_ANCHOR, initialsOf, richText, tileLook, type RenderCtx } from "./helpers";
import { icon } from "./icons";
import type { Theme } from "./theme";
import { cx, h, type VNode } from "./vnode";
import { heroDeco, heroVisual } from "./visuals";

function has(ctx: RenderCtx, s: SectionId): boolean {
  return ctx.spec.sections.includes(s);
}

function linkIf(ctx: RenderCtx, s: SectionId, fallback = "#top"): string {
  return has(ctx, s) ? `#${SECTION_ANCHOR[s]}` : fallback;
}

function primaryHref(ctx: RenderCtx): string {
  switch (ctx.spec.category) {
    case "portfolio":
      return linkIf(ctx, "cta", linkIf(ctx, "showcase"));
    case "ecommerce":
      return linkIf(ctx, "showcase", linkIf(ctx, "features"));
    default:
      return linkIf(ctx, "pricing", linkIf(ctx, "features"));
  }
}

function secondaryHref(ctx: RenderCtx): string {
  switch (ctx.spec.category) {
    case "saas":
      return linkIf(ctx, "features");
    case "portfolio":
      return linkIf(ctx, "cta", linkIf(ctx, "showcase"));
    case "ecommerce":
      return linkIf(ctx, "features", linkIf(ctx, "showcase"));
    default:
      return linkIf(ctx, "showcase", linkIf(ctx, "features"));
  }
}

function btn(
  ctx: RenderCtx,
  label: string,
  href: string,
  variant: "primary" | "secondary" = "primary",
  opts: { full?: boolean } = {},
): VNode {
  const t = ctx.theme;
  return h(
    "a",
    {
      href,
      class: cx(variant === "primary" ? t.btnPrimary : t.btnSecondary, opts.full ? "w-full" : ""),
    },
    label,
    variant === "primary" ? icon("arrow-right", "h-4 w-4") : null,
  );
}

function sectionHead(
  ctx: RenderCtx,
  intro: SectionIntro,
  opts: { center?: boolean; className?: string; highlightOverride?: string } = {},
): VNode {
  const t = ctx.theme;
  const center = opts.center ?? true;
  return h(
    "div",
    { class: cx(center ? "mx-auto max-w-2xl text-center" : "max-w-2xl", opts.className) },
    h(
      "span",
      { class: t.eyebrow },
      h("span", { class: "inline-block h-1.5 w-1.5 rounded-full bg-current" }),
      fill(intro.eyebrow, ctx.brand),
    ),
    h("h2", { class: cx(t.h2, "mt-4") }, ...richText(ctx, intro.title, opts.highlightOverride)),
    h("p", { class: cx(t.sub, "mt-4") }, fill(intro.sub, ctx.brand)),
  );
}

function logo(ctx: RenderCtx): VNode {
  return h(
    "a",
    { href: "#top", class: "flex items-center gap-2.5", "aria-label": ctx.brand },
    h("span", { class: ctx.theme.logoMark }, initialsOf(ctx.brand).slice(0, 1)),
    h("span", { class: cx(ctx.theme.logoText, "whitespace-nowrap") }, ctx.brand),
  );
}

/* ------------------------------------------------------------------ */
/* Navbar                                                              */
/* ------------------------------------------------------------------ */

function navLinks(ctx: RenderCtx): { label: string; href: string }[] {
  const labels = CATEGORIES.find((c) => c.id === ctx.spec.category)?.navLabels ?? {};
  const order: SectionId[] = ["features", "showcase", "pricing", "testimonials", "faq"];
  const fallback: Partial<Record<SectionId, string>> = {
    features: "Fitur",
    showcase: "Sorotan",
    pricing: "Harga",
    testimonials: "Testimoni",
    faq: "FAQ",
  };
  return order
    .filter((s) => has(ctx, s))
    .slice(0, 4)
    .map((s) => ({ label: labels[s] ?? fallback[s] ?? s, href: `#${SECTION_ANCHOR[s]}` }));
}

function Navbar(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const links = navLinks(ctx);
  const navCta = t.btnPrimary.replace("px-6 py-3", "px-5 py-2.5");
  const ctaHref = linkIf(ctx, "cta", linkIf(ctx, "pricing", linkIf(ctx, "showcase", "#top")));

  return h(
    "header",
    { class: t.nav },
    h(
      "div",
      { class: t.navInner },
      logo(ctx),
      h(
        "nav",
        { class: "hidden items-center gap-8 lg:flex", "aria-label": "Navigasi utama" },
        links.map((l) => h("a", { href: l.href, class: t.navLink }, l.label)),
      ),
      h(
        "div",
        { class: "hidden items-center gap-3 lg:flex" },
        h("a", { href: ctaHref, class: navCta }, NAV_CTA_LABEL[ctx.spec.category]),
      ),
      h(
        "details",
        { class: "relative lg:hidden" },
        h(
          "summary",
          { class: "flex h-10 w-10 cursor-pointer items-center justify-center", "aria-label": "Buka menu" },
          icon("menu", "h-6 w-6"),
        ),
        h(
          "div",
          { class: cx("absolute right-0 top-12 z-50 w-64", t.panel) },
          h(
            "nav",
            { class: "flex flex-col gap-1", "aria-label": "Navigasi seluler" },
            links.map((l) =>
              h("a", { href: l.href, class: cx("rounded-xl px-3 py-2", t.navLink, t.hoverBg) }, l.label),
            ),
          ),
          h(
            "a",
            { href: ctaHref, class: cx(t.btnPrimary, "mt-3 w-full") },
            NAV_CTA_LABEL[ctx.spec.category],
          ),
        ),
      ),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function Hero(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const { content, spec, brand } = ctx;
  const center = spec.category === "event";
  const headline = spec.headline?.trim() ? spec.headline : ctx.pick(content.headlines, 7);
  const eyebrow = ctx.pick(content.heroEyebrows, 3);
  const sub = ctx.pick(content.subs, 5);

  const copy = h(
    "div",
    { class: cx("relative min-w-0", center && "mx-auto max-w-3xl text-center") },
    h(
      "span",
      { class: cx(t.eyebrow, "animate-rise") },
      h("span", { class: "inline-block h-1.5 w-1.5 rounded-full bg-current" }),
      fill(eyebrow, brand),
    ),
    h("h1", { class: cx(t.h1, "mt-6 animate-rise") }, ...richText(ctx, headline)),
    h(
      "p",
      { class: cx(t.lead, "mt-6 max-w-xl", center && "mx-auto") },
      fill(sub, brand),
    ),
    h(
      "div",
      { class: cx("mt-8 flex flex-col gap-3 sm:flex-row sm:items-center", center && "justify-center") },
      btn(ctx, content.ctaPrimary, primaryHref(ctx), "primary"),
      btn(ctx, content.ctaSecondary, secondaryHref(ctx), "secondary"),
    ),
    h(
      "p",
      { class: cx(t.muted, "mt-5 flex items-center gap-2 text-sm", center && "justify-center") },
      icon("check-circle", cx("h-4 w-4 shrink-0", t.check)),
      h("span", null, fill(content.heroNote, brand)),
    ),
  );

  const visual = h("div", { class: "relative min-w-0" }, heroVisual(ctx));

  return h(
    "section",
    { id: "top", class: cx("relative scroll-mt-24 overflow-hidden", t.sectionLayer, t.heroPadding) },
    heroDeco(ctx),
    center
      ? h("div", { class: "relative mx-auto max-w-6xl px-5 sm:px-8" }, copy, visual)
      : h(
          "div",
          {
            class:
              "relative mx-auto grid max-w-6xl items-center gap-14 px-5 sm:px-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12",
          },
          copy,
          visual,
        ),
  );
}

/* ------------------------------------------------------------------ */
/* Logo strip                                                          */
/* ------------------------------------------------------------------ */

function Logos(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const { content, spec } = ctx;

  if (t.style === "brutalism") {
    const items = [...content.logos, ...content.logos];
    return h(
      "section",
      {
        id: "trusted",
        class: cx(
          "relative scroll-mt-24 overflow-hidden border-y-[3px] border-black bg-accent py-4",
          t.onAccent === "text-white" ? "text-white" : "text-black",
        ),
      },
      h(
        "div",
        { class: "marquee-wrap overflow-hidden" },
        h(
          "div",
          { class: "flex w-max animate-marquee items-center gap-8" },
          items.map((name) =>
            h(
              "span",
              { class: "flex items-center gap-8 whitespace-nowrap font-display text-lg uppercase tracking-wide" },
              name,
              icon("sparkles", "h-4 w-4"),
            ),
          ),
        ),
      ),
    );
  }

  const chipStyle = ["portfolio", "agency", "event"].includes(spec.category);
  return h(
    "section",
    { id: "trusted", class: cx("relative scroll-mt-24 py-10 sm:py-12", t.sectionLayer) },
    h(
      "div",
      { class: "mx-auto max-w-6xl px-5 sm:px-8" },
      h(
        "p",
        { class: cx("text-center text-xs font-semibold uppercase tracking-[0.18em]", t.muted) },
        fill(content.logosTitle, ctx.brand),
      ),
      h(
        "div",
        { class: cx("mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4", chipStyle && "gap-x-3 gap-y-3") },
        content.logos.map((name) =>
          chipStyle
            ? h("span", { class: cx(t.chip, "font-semibold") }, name)
            : h("span", { class: "font-display text-lg font-semibold tracking-tight opacity-50 sm:text-xl" }, name),
        ),
      ),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Features                                                            */
/* ------------------------------------------------------------------ */

function Features(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  return h(
    "section",
    { id: "features", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: "mx-auto max-w-6xl px-5 sm:px-8" },
      sectionHead(ctx, ctx.content.featuresIntro),
      h(
        "div",
        { class: "mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3" },
        ctx.content.features.map((f) =>
          h(
            "article",
            { class: cx(t.card, t.cardHover) },
            h("span", { class: t.iconWrap }, icon(f.icon, "h-5 w-5")),
            h("h3", { class: cx(t.h3, "mt-6") }, f.title),
            h("p", { class: cx("mt-3 text-sm leading-relaxed sm:text-[15px]", t.muted) }, f.desc),
          ),
        ),
      ),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

function Stats(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  return h(
    "section",
    { id: "stats", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
    h(
      "div",
      { class: "mx-auto max-w-6xl px-5 sm:px-8" },
      sectionHead(ctx, ctx.content.statsIntro),
      h(
        "dl",
        { class: "mt-14 grid grid-cols-2 gap-x-6 gap-y-10 text-center lg:grid-cols-4" },
        ctx.content.stats.map((s) =>
          h(
            "div",
            { class: "flex flex-col-reverse gap-2" },
            h("dt", { class: cx("text-sm", t.muted) }, s.label),
            h("dd", { class: t.statValue }, s.value),
          ),
        ),
      ),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Showcase                                                            */
/* ------------------------------------------------------------------ */

function showcaseCard(ctx: RenderCtx, item: ShowcaseItem, i: number): VNode {
  const t = ctx.theme;
  const category = ctx.spec.category;

  if (category === "ecommerce") {
    const look = tileLook(i, t);
    const icons = ["shopping-bag", "sun", "heart", "star", "pen", "sparkles"];
    return h(
      "article",
      { class: cx(t.tile, t.cardHover) },
      h(
        "div",
        { class: cx("relative flex aspect-[4/3] items-center justify-center overflow-hidden", look.bgClass) },
        h("div", { class: "bg-grid absolute inset-0 opacity-15" }),
        icon(item.icon ?? icons[i % icons.length], cx("relative h-16 w-16 opacity-80", look.fgClass)),
        h("span", { class: cx("absolute left-3 top-3", t.badge) }, item.tag),
      ),
      h(
        "div",
        { class: "p-5" },
        h("h3", { class: t.h3 }, item.title),
        h("p", { class: cx("mt-1.5 text-sm leading-relaxed", t.muted) }, item.desc),
        h(
          "div",
          { class: "mt-5 flex items-end justify-between gap-3" },
          h(
            "div",
            null,
            h("p", { class: cx("font-display text-xl font-bold leading-none", t.check) }, item.highlight ?? ""),
            h("p", { class: cx("mt-1.5 text-xs", t.muted) }, item.meta ?? ""),
          ),
          h(
            "span",
            {
              class: cx(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                t.bgSoft,
                t.check,
              ),
            },
            icon("plus", "h-4 w-4"),
          ),
        ),
      ),
    );
  }

  if (category === "event") {
    const look = tileLook(i + 1, t);
    return h(
      "article",
      { class: cx(t.card, t.cardHover) },
      h(
        "div",
        { class: "flex items-start justify-between gap-3" },
        h(
          "span",
          {
            class: cx(
              "flex h-14 w-14 items-center justify-center rounded-full font-display text-lg font-bold",
              look.bgClass,
              look.fgClass,
            ),
          },
          initialsOf(item.title),
        ),
        h("span", { class: t.tag }, item.tag),
      ),
      h("h3", { class: cx(t.h3, "mt-5") }, item.title),
      h("p", { class: cx("mt-2 text-sm leading-relaxed", t.muted) }, item.desc),
      item.meta
        ? h(
            "p",
            { class: cx("mt-5 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider", t.check) },
            icon("calendar", "h-3.5 w-3.5"),
            item.meta,
          )
        : null,
    );
  }

  if (category === "saas") {
    return h(
      "article",
      { class: cx(t.card, t.cardHover) },
      h("span", { class: t.iconWrap }, icon(item.icon ?? "layers", "h-5 w-5")),
      h("p", { class: cx("mt-6 text-xs font-semibold uppercase tracking-wider", t.check) }, item.tag),
      h("h3", { class: cx(t.h3, "mt-2") }, item.title),
      h("p", { class: cx("mt-3 text-sm leading-relaxed", t.muted) }, item.desc),
      item.highlight
        ? h(
            "p",
            { class: cx("mt-5 inline-flex items-center gap-1.5 text-sm font-semibold", t.check) },
            icon("check-circle", "h-4 w-4"),
            item.highlight,
          )
        : null,
    );
  }

  // portfolio & agency case studies
  const look = tileLook(i + (category === "agency" ? 1 : 0), t);
  return h(
    "article",
    { class: cx(t.tile, t.cardHover) },
    h(
      "div",
      { class: cx("relative flex h-52 items-end overflow-hidden p-6 sm:h-60", look.bgClass) },
      h("div", { class: "bg-grid absolute inset-0 opacity-20" }),
      h(
        "span",
        {
          class: cx(
            "pointer-events-none absolute -right-2 -top-8 select-none font-display text-[9rem] leading-none opacity-20",
            look.fgClass,
          ),
        },
        initialsOf(item.title).slice(0, 2),
      ),
      h(
        "div",
        { class: "relative flex w-full items-end justify-between gap-3" },
        h(
          "div",
          { class: "min-w-0" },
          h(
            "span",
            { class: "inline-flex items-center rounded-full bg-black/25 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur" },
            item.tag,
          ),
          h("h3", { class: cx("mt-2 font-display text-2xl font-bold leading-tight", look.fgClass) }, item.title),
        ),
        item.meta
          ? h(
              "span",
              { class: "shrink-0 rounded-full bg-black/25 px-3 py-1 text-xs font-medium text-white backdrop-blur" },
              item.meta,
            )
          : null,
      ),
    ),
    h(
      "div",
      { class: "p-6" },
      h("p", { class: cx("text-sm leading-relaxed", t.muted) }, item.desc),
      item.highlight
        ? h(
            "div",
            { class: cx("mt-5 flex items-center justify-between gap-3 border-t pt-4", t.softBorder) },
            h(
              "div",
              null,
              h("p", { class: cx("font-display text-xl font-bold leading-none", t.check) }, item.highlight),
              h("p", { class: cx("mt-1.5 text-xs", t.muted) }, category === "agency" ? "dampak terukur" : "hasil proyek"),
            ),
            h(
              "span",
              { class: cx("flex h-9 w-9 shrink-0 items-center justify-center rounded-full", t.bgSoft, t.check) },
              icon("arrow-up-right", "h-4 w-4"),
            ),
          )
        : null,
    ),
  );
}

function Showcase(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const category = ctx.spec.category;
  const gridClass =
    category === "ecommerce" || category === "event"
      ? "grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
      : category === "saas"
        ? "grid gap-6 md:grid-cols-3"
        : "grid gap-6 md:grid-cols-2";

  return h(
    "section",
    { id: "showcase", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: "mx-auto max-w-6xl px-5 sm:px-8" },
      sectionHead(ctx, ctx.content.showcaseIntro),
      h("div", { class: cx("mt-14", gridClass) }, ctx.content.showcase.map((item, i) => showcaseCard(ctx, item, i))),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Pricing                                                             */
/* ------------------------------------------------------------------ */

function popularCardClass(t: Theme): string {
  switch (t.style) {
    case "glassmorphism":
      return `glass-strong relative rounded-3xl p-7 shadow-[0_30px_80px_-35px_${rgbaCompact(t.primary, 0.7)}]`;
    case "brutalism":
      return "relative border-[3px] border-black bg-white p-7 shadow-brutal-lg";
    case "corporate":
      return "relative rounded-2xl border-2 border-brand-600 bg-white p-7 shadow-xl shadow-slate-200";
    case "modern-dark":
      return "relative rounded-2xl border border-brand-400 bg-white/[0.06] p-7 glow-brand";
    case "retro":
      return "relative rounded-3xl border-2 border-[#2b1b12] bg-[#fffaf0] p-7 shadow-retro-lg";
    case "minimalist":
    default:
      return "relative rounded-2xl border-2 border-brand-500 bg-white p-7 shadow-[0_24px_60px_-30px_rgba(24,24,27,0.4)]";
  }
}

function ribbonClass(t: Theme): string {
  if (t.style === "glassmorphism") {
    return "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-brand-500 to-brand-400 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white shadow-lg";
  }
  return cx("whitespace-nowrap", t.badge);
}

function Pricing(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return h(
    "section",
    { id: "pricing", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
    h(
      "div",
      { class: "mx-auto max-w-6xl px-5 sm:px-8" },
      sectionHead(ctx, content.pricingIntro),
      h(
        "div",
        { class: "mt-14 grid items-stretch gap-6 pt-2 lg:grid-cols-3" },
        content.plans.map((plan) =>
          h(
            "div",
            { class: cx("flex flex-col", plan.popular ? popularCardClass(t) : t.card) },
            plan.popular
              ? h(
                  "span",
                  { class: cx("absolute -top-3.5 left-1/2 -translate-x-1/2", ribbonClass(t)) },
                  icon("sparkles", "h-3 w-3"),
                  "Paling populer",
                )
              : null,
            h("h3", { class: "font-display text-xl font-bold" }, plan.name),
            h("p", { class: cx("mt-1.5 text-sm leading-relaxed", t.muted) }, plan.desc),
            h(
              "div",
              { class: "mt-6 flex items-end gap-1.5" },
              h("span", { class: "font-display text-4xl font-bold leading-none tracking-tight" }, plan.price),
              plan.period ? h("span", { class: cx("pb-1 text-sm", t.muted) }, plan.period) : null,
            ),
            h("div", { class: "mt-7" }, btn(ctx, plan.cta, "#contact", plan.popular ? "primary" : "secondary", { full: true })),
            h(
              "ul",
              { class: cx("mt-7 flex-1 space-y-3 border-t pt-6", t.softBorder) },
              plan.features.map((f) =>
                h(
                  "li",
                  { class: "flex items-start gap-2.5 text-sm" },
                  icon("check", cx("mt-0.5 h-4 w-4 shrink-0", t.check)),
                  h("span", null, f),
                ),
              ),
            ),
          ),
        ),
      ),
      h("p", { class: cx("mt-8 text-center text-sm", t.muted) }, content.pricingFootnote),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

function Testimonials(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const serif = t.style === "minimalist" || t.style === "retro";
  return h(
    "section",
    { id: "testimonials", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: "mx-auto max-w-6xl px-5 sm:px-8" },
      sectionHead(ctx, ctx.content.testimonialsIntro),
      h(
        "div",
        { class: "mt-14 grid gap-6 md:grid-cols-3" },
        ctx.content.testimonials.map((tm) =>
          h(
            "figure",
            { class: cx(t.card, t.cardHover, "flex flex-col") },
            h(
              "div",
              { class: "flex items-center gap-0.5" },
              [0, 1, 2, 3, 4].map(() => icon("star", cx("h-4 w-4 fill-current", t.star))),
            ),
            h(
              "blockquote",
              { class: cx("mt-5 flex-1", serif ? "font-display text-xl leading-snug" : "text-[15px] leading-relaxed sm:text-base") },
              `“${fill(tm.quote, ctx.brand)}”`,
            ),
            h(
              "figcaption",
              { class: cx("mt-6 flex items-center gap-3 border-t pt-5", t.softBorder) },
              h("span", { class: t.avatar }, tm.initials),
              h(
                "div",
                { class: "min-w-0" },
                h("p", { class: "text-sm font-semibold" }, tm.name),
                h("p", { class: cx("text-xs", t.muted) }, tm.role),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* FAQ                                                                 */
/* ------------------------------------------------------------------ */

function Faq(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  return h(
    "section",
    { id: "faq", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
    h(
      "div",
      { class: "mx-auto max-w-6xl px-5 sm:px-8" },
      sectionHead(ctx, ctx.content.faqIntro),
      h(
        "div",
        { class: cx("mx-auto mt-12 max-w-3xl border-t", t.softBorder) },
        ctx.content.faqs.map((f, i) =>
          h(
            "details",
            { class: cx("group py-5", t.faqItem), open: i === 0 ? true : undefined },
            h(
              "summary",
              { class: "flex cursor-pointer items-center justify-between gap-4" },
              h("span", { class: "text-left font-display text-lg font-semibold leading-snug" }, f.q),
              icon("chevron-down", cx("h-5 w-5 shrink-0 transition-transform group-open:rotate-180", t.muted)),
            ),
            h("p", { class: cx("mt-3 pr-8 text-sm leading-relaxed sm:text-[15px]", t.muted) }, f.a),
          ),
        ),
      ),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* CTA                                                                 */
/* ------------------------------------------------------------------ */

interface CtaStyle {
  panel: string;
  deco: VNode | null;
  heading: string;
  highlight: string;
  sub: string;
  note: string;
}

function ctaStyle(t: Theme): CtaStyle {
  switch (t.style) {
    case "minimalist":
      return {
        panel: "relative overflow-hidden rounded-[2.5rem] bg-zinc-900 px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h("div", {
          class: `pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full blur-3xl bg-[radial-gradient(circle,${rgbaCompact(t.primary, 0.55)},transparent_65%)]`,
        }),
        heading: "font-display text-4xl leading-[1.05] tracking-tight text-white sm:text-5xl lg:text-6xl",
        highlight: "italic text-brand-300",
        sub: "text-base leading-relaxed text-zinc-300 sm:text-lg",
        note: "text-zinc-400",
      };
    case "glassmorphism":
      return {
        panel: "glass-strong relative overflow-hidden rounded-[2.5rem] px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h(
          "div",
          { class: "pointer-events-none absolute inset-0" },
          h("div", { class: "blob-a absolute -left-24 -top-28 h-80 w-80 rounded-full blur-[90px]" }),
          h("div", { class: "blob-b absolute -bottom-32 -right-20 h-80 w-80 rounded-full blur-[90px]" }),
        ),
        heading: "font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl",
        highlight: t.highlight,
        sub: "text-base leading-relaxed text-white/70 sm:text-lg",
        note: "text-white/50",
      };
    case "brutalism": {
      const soft = t.onAccent === "text-black" ? "text-black/75" : "text-white/80";
      return {
        panel: "relative overflow-hidden border-[3px] border-black bg-accent px-6 py-16 text-center shadow-brutal-lg sm:px-16 sm:py-20",
        deco: null,
        heading: cx("font-display text-4xl uppercase leading-[0.95] sm:text-5xl lg:text-6xl", t.onAccent),
        highlight: "bg-black px-2 text-white box-decoration-clone",
        sub: `text-base leading-relaxed sm:text-lg ${soft}`,
        note: `text-sm ${soft}`,
      };
    }
    case "corporate":
      return {
        panel: "relative overflow-hidden rounded-3xl border border-brand-100 bg-brand-50 px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h("div", { class: "bg-grid pointer-events-none absolute inset-0 opacity-50" }),
        heading: "font-display text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl",
        highlight: "text-brand-600",
        sub: "text-base leading-relaxed text-slate-600 sm:text-lg",
        note: "text-slate-500",
      };
    case "modern-dark":
      return {
        panel: "relative overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/[0.03] px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h("div", { class: "beam pointer-events-none absolute inset-0" }),
        heading: "font-display text-4xl font-bold tracking-tight text-white sm:text-5xl",
        highlight: t.highlight,
        sub: "text-base leading-relaxed text-white/65 sm:text-lg",
        note: "text-white/45",
      };
    case "retro":
    default:
      return {
        panel: "relative overflow-hidden rounded-[2.5rem] border-2 border-[#2b1b12] bg-[#fffaf0] px-6 py-16 text-center shadow-retro-lg sm:px-16 sm:py-20",
        deco: h("div", { class: "retro-rays pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full opacity-60" }),
        heading: "font-display text-4xl leading-[1.05] sm:text-5xl lg:text-6xl",
        highlight: "italic text-brand-600",
        sub: "text-base leading-relaxed text-[#2b1b12]/70 sm:text-lg",
        note: "text-[#2b1b12]/60",
      };
  }
}

function ctaPrimaryHref(ctx: RenderCtx): string {
  switch (ctx.spec.category) {
    case "portfolio":
      return "mailto:halo@portofolio.id";
    case "ecommerce":
      return linkIf(ctx, "showcase", linkIf(ctx, "features"));
    default:
      return linkIf(ctx, "pricing", linkIf(ctx, "features"));
  }
}

function Cta(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const { content, spec } = ctx;
  const s = ctaStyle(t);
  const isNewsletter = spec.category === "ecommerce";

  const action = isNewsletter
    ? h(
        "div",
        { class: "mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row" },
        h("label", { class: "sr-only", for: "cta-email" }, "Alamat email"),
        h("input", {
          id: "cta-email",
          type: "email",
          name: "email",
          placeholder: "nama@email.com",
          class: cx(t.input, "min-w-0 flex-1"),
          required: true,
        }),
        h(
          "a",
          { href: ctaPrimaryHref(ctx), class: cx(t.btnPrimary, "shrink-0") },
          content.ctaPrimaryLabel,
          icon("arrow-right", "h-4 w-4"),
        ),
      )
    : h(
        "div",
        { class: "mt-8 flex justify-center" },
        h(
          "a",
          { href: ctaPrimaryHref(ctx), class: t.btnPrimary },
          spec.category === "portfolio" ? icon("mail", "h-4 w-4") : null,
          content.ctaPrimaryLabel,
          spec.category !== "portfolio" ? icon("arrow-right", "h-4 w-4") : null,
        ),
      );

  return h(
    "section",
    { id: "contact", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: "mx-auto max-w-6xl px-5 sm:px-8" },
      h(
        "div",
        { class: s.panel },
        s.deco,
        h(
          "div",
          { class: "relative" },
          h("h2", { class: cx(s.heading, "mx-auto max-w-3xl") }, ...richText(ctx, content.ctaTitle, s.highlight)),
          h("p", { class: cx(s.sub, "mx-auto mt-5 max-w-xl") }, fill(content.ctaSub, ctx.brand)),
          action,
          h("p", { class: cx(s.note, "mt-5 text-sm") }, content.ctaNote),
        ),
      ),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Footer                                                              */
/* ------------------------------------------------------------------ */

function footerHref(ctx: RenderCtx, label: string): string {
  const l = label.toLowerCase();
  if (/(fitur|layanan|keunggulan|kenapa|produk unggulan)/.test(l) && has(ctx, "features")) return "#features";
  if (/(harga|tiket|paket|bundle|bundling)/.test(l) && has(ctx, "pricing")) return "#pricing";
  if (/(karya|produk|stud|speaker|lineup|galeri|koleksi|belanja)/.test(l) && has(ctx, "showcase")) return "#showcase";
  if (/(testimoni|ulasan|kata|klien)/.test(l) && has(ctx, "testimonials")) return "#testimonials";
  if (/(faq|bantuan|pertanyaan)/.test(l) && has(ctx, "faq")) return "#faq";
  if (/(kontak|hubungi|brief|email|pesan)/.test(l)) return has(ctx, "cta") ? "#contact" : "#top";
  return "#top";
}

function Footer(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const { content, brand } = ctx;
  return h(
    "footer",
    { class: cx("relative", t.sectionLayer, t.footer) },
    h(
      "div",
      { class: "mx-auto max-w-6xl px-5 py-14 sm:px-8" },
      h(
        "div",
        { class: "grid gap-10 md:grid-cols-[1.2fr_2fr]" },
        h(
          "div",
          null,
          logo(ctx),
          h("p", { class: cx("mt-4 max-w-xs text-sm leading-relaxed", t.muted) }, content.footerTagline),
        ),
        h(
          "div",
          { class: "grid grid-cols-2 gap-8 sm:grid-cols-3" },
          content.footerCols.map((col) =>
            h(
              "div",
              null,
              h("p", { class: "font-display text-sm font-bold" }, col.title),
              h(
                "ul",
                { class: "mt-4 space-y-2.5" },
                col.links.map((l) =>
                  h("li", null, h("a", { href: footerHref(ctx, l), class: t.footerLink }, l)),
                ),
              ),
            ),
          ),
        ),
      ),
      h(
        "div",
        {
          class: cx(
            "mt-12 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center",
            t.softBorder,
            t.muted,
          ),
        },
        h("p", null, `© 2027 ${brand}. Hak cipta dilindungi.`),
        h("p", null, "Dibuat dengan DevInspo UI"),
      ),
    ),
  );
}

export function renderSections(ctx: RenderCtx): VNode[] {
  const map: Record<SectionId, (ctx: RenderCtx) => VNode> = {
    navbar: Navbar,
    hero: Hero,
    logos: Logos,
    features: Features,
    stats: Stats,
    showcase: Showcase,
    pricing: Pricing,
    testimonials: Testimonials,
    faq: Faq,
    cta: Cta,
    footer: Footer,
  };
  return ctx.spec.sections.map((s) => map[s](ctx));
}
