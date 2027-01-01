import type { SectionId } from "../types";
import { rgbaCompact } from "../colors";
import { CATEGORIES } from "../presets";
import { fill, type SectionIntro, type ShowcaseItem } from "./content";
import { NAV_CTA_LABEL, SECTION_ANCHOR, initialsOf, richText, tileLook, type RenderCtx } from "./helpers";
import { icon } from "./icons";
import type { Theme } from "./theme";
import { cx, h, type VNode } from "./vnode";
import { heroDeco, heroVisual, motifDeco } from "./visuals";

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

/* ------------------------------------------------------------------ */
/* Layout helpers                                                      */
/* ------------------------------------------------------------------ */

type Align = "left" | "center";

/** Styles built around an editorial grid use left-aligned section heads. */
function headAlign(ctx: RenderCtx): Align {
  if (ctx.spec.category === "event") return "center";
  return [
    "minimalist",
    "brutalism",
    "modern-dark",
    "retro",
    "editorial",
    "synthwave",
    "terminal",
    "riso",
    "blueprint",
  ].includes(ctx.theme.style)
    ? "left"
    : "center";
}

function pad2(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function sectionHead(
  ctx: RenderCtx,
  intro: SectionIntro,
  index: number,
  opts: { align?: Align; className?: string; highlightOverride?: string } = {},
): VNode {
  const t = ctx.theme;
  const align = opts.align ?? headAlign(ctx);
  const eyebrowText = fill(intro.eyebrow, ctx.brand);

  if (align === "center") {
    return h(
      "div",
      { class: cx("mx-auto max-w-2xl text-center", opts.className) },
      h("span", { class: t.eyebrow }, eyebrowText),
      h("h2", { class: cx(t.h2, "mt-4") }, ...richText(ctx, intro.title, opts.highlightOverride)),
      h("p", { class: cx(t.sub, "mt-4") }, fill(intro.sub, ctx.brand)),
    );
  }

  return h(
    "div",
    { class: cx("max-w-2xl", opts.className) },
    h(
      "div",
      { class: "flex items-center gap-3" },
      h("span", { class: cx(t.label, "shrink-0") }, pad2(index)),
      h("span", { class: cx("h-px w-8 shrink-0", t.rule) }),
      h("span", { class: t.label }, eyebrowText),
    ),
    h("h2", { class: cx(t.h2, "mt-5") }, ...richText(ctx, intro.title, opts.highlightOverride)),
    h("p", { class: cx(t.sub, "mt-4 max-w-xl") }, fill(intro.sub, ctx.brand)),
  );
}

function container(className?: string): string {
  return cx("mx-auto max-w-6xl px-5 sm:px-8", className);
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

type HeroLayout = "split" | "reverse" | "centered" | "stacked";

function Hero(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const { content, spec, brand } = ctx;
  const forcedCentered = spec.category === "event";
  const roll = ctx.variant(4, "hero");
  const layout: HeroLayout = forcedCentered
    ? "centered"
    : roll === 0
      ? "reverse"
      : roll === 2
        ? "centered"
        : roll === 3
          ? "stacked"
          : "split";
  const centered = layout === "centered";
  const headline = spec.headline?.trim() ? spec.headline : ctx.pick(content.headlines, 7);
  const eyebrow = ctx.pick(content.heroEyebrows, 3);
  const sub = ctx.pick(content.subs, 5);

  const eyebrowNode = centered
    ? h("span", { class: cx(t.eyebrow, "animate-rise") }, fill(eyebrow, brand))
    : h(
        "span",
        { class: cx(t.label, "flex animate-rise items-center gap-3") },
        h("span", { class: cx("inline-block h-px w-7", t.rule) }),
        fill(eyebrow, brand),
      );

  const copy = h(
    "div",
    {
      class: cx(
        "relative min-w-0",
        centered && "mx-auto max-w-3xl text-center",
        layout === "reverse" && "lg:order-2",
      ),
    },
    eyebrowNode,
    h(
      "h1",
      { class: cx(t.h1, "mt-6 animate-rise", centered && "mx-auto") },
      ...richText(ctx, headline),
    ),
    h(
      "p",
      { class: cx(t.lead, "mt-6", centered ? "mx-auto max-w-xl" : "max-w-lg") },
      fill(sub, brand),
    ),
    h(
      "div",
      { class: cx("mt-8 flex flex-col gap-3 sm:flex-row sm:items-center", centered && "justify-center") },
      btn(ctx, content.ctaPrimary, primaryHref(ctx), "primary"),
      btn(ctx, content.ctaSecondary, secondaryHref(ctx), "secondary"),
    ),
    h(
      "p",
      { class: cx(t.muted, "mt-5 flex items-center gap-2 text-sm", centered && "justify-center") },
      icon("check-circle", cx("h-4 w-4 shrink-0", t.check)),
      h("span", null, fill(content.heroNote, brand)),
    ),
  );

  const visual = h(
    "div",
    {
      class: cx(
        "relative min-w-0",
        layout === "reverse" && "lg:order-1",
        centered &&
          (spec.category === "event" ? "mx-auto mt-2 w-full" : "mx-auto mt-14 w-full max-w-3xl sm:mt-16"),
        layout === "stacked" && "mx-auto mt-14 w-full max-w-4xl sm:mt-16",
      ),
    },
    heroVisual(ctx),
  );

  let inner: VNode;
  if (centered || layout === "stacked") {
    inner = h("div", { class: container("relative") }, copy, visual);
  } else if (layout === "reverse") {
    inner = h(
      "div",
      { class: container("relative grid items-center gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12") },
      copy,
      visual,
    );
  } else {
    inner = h(
      "div",
      { class: container("relative grid items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12") },
      copy,
      visual,
    );
  }

  return h(
    "section",
    { id: "top", class: cx("relative scroll-mt-24 overflow-hidden", t.sectionLayer, t.heroPadding) },
    motifDeco(ctx),
    heroDeco(ctx),
    inner,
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

  // Running marquee strip for one of the three logo treatments.
  if (!chipStyle && content.logos.length >= 3 && ctx.variant(3, "logos") === 2) {
    const names = content.logos;
    const row = (hidden: boolean) =>
      h(
        "div",
        { class: "flex shrink-0 items-center gap-10 pr-10 sm:gap-14 sm:pr-14", ...(hidden ? { "aria-hidden": "true" } : {}) },
        names.map((name) =>
          h(
            "span",
            { class: "flex items-center gap-10 whitespace-nowrap font-display text-lg font-semibold tracking-tight opacity-50 sm:gap-14 sm:text-xl" },
            name,
            icon("sparkles", "h-3.5 w-3.5"),
          ),
        ),
      );
    return h(
      "section",
      { id: "trusted", class: cx("relative scroll-mt-24 overflow-hidden py-10 sm:py-12", t.sectionLayer) },
      h(
        "div",
        { class: container() },
        h(
          "p",
          { class: cx("text-center text-xs font-semibold uppercase tracking-[0.18em]", t.muted) },
          fill(content.logosTitle, ctx.brand),
        ),
      ),
      h(
        "div",
        { class: "marquee-wrap relative mt-6 overflow-hidden" },
        h("div", { class: "flex w-max animate-marquee items-center" }, row(false), row(true)),
      ),
    );
  }

  const logoNodes = content.logos.map((name) =>
    chipStyle
      ? h("span", { class: cx(t.chip, "font-semibold") }, name)
      : h("span", { class: "font-display text-lg font-semibold tracking-tight opacity-50 sm:text-xl" }, name),
  );

  // Editorial styles: label on the left, wordmarks beside it between hairlines.
  if (headAlign(ctx) === "left") {
    return h(
      "section",
      { id: "trusted", class: cx("relative scroll-mt-24 py-10 sm:py-12", t.sectionLayer) },
      h(
        "div",
        { class: container() },
        h(
          "div",
          { class: cx("flex flex-col gap-5 border-y py-8 sm:flex-row sm:items-center sm:justify-between sm:gap-10", t.softBorder) },
          h("p", { class: cx("max-w-[13rem] shrink-0 text-xs leading-relaxed", t.muted) }, fill(content.logosTitle, ctx.brand)),
          h("div", { class: cx("flex flex-wrap items-center gap-x-8 gap-y-3", chipStyle && "gap-x-3 gap-y-3") }, logoNodes),
        ),
      ),
    );
  }

  return h(
    "section",
    { id: "trusted", class: cx("relative scroll-mt-24 py-10 sm:py-12", t.sectionLayer) },
    h(
      "div",
      { class: container() },
      h(
        "p",
        { class: cx("text-center text-xs font-semibold uppercase tracking-[0.18em]", t.muted) },
        fill(content.logosTitle, ctx.brand),
      ),
      h(
        "div",
        { class: cx("mt-6 flex flex-wrap items-center justify-center gap-x-10 gap-y-4", chipStyle && "gap-x-3 gap-y-3") },
        logoNodes,
      ),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Features                                                            */
/* ------------------------------------------------------------------ */

function FeaturesEditorial(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return h(
    "section",
    { id: "features", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: container("grid gap-10 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16") },
      h(
        "div",
        { class: "lg:sticky lg:top-28 lg:self-start" },
        sectionHead(ctx, content.featuresIntro, index),
      ),
      h(
        "div",
        { class: cx("border-b", t.softBorder) },
        content.features.map((f, i) =>
          h(
            "article",
            { class: cx("grid grid-cols-[2.25rem_1fr_auto] items-start gap-4 border-t py-7 sm:gap-6", t.softBorder) },
            h("span", { class: cx("pt-1.5 font-mono text-[11px]", t.muted) }, pad2(i + 1)),
            h(
              "div",
              { class: "min-w-0" },
              h("h3", { class: "font-display text-2xl leading-tight tracking-tight" }, f.title),
              f.desc ? h("p", { class: cx("mt-2 max-w-xl text-[15px] leading-relaxed", t.muted) }, f.desc) : null,
            ),
            h("span", { class: cx("pt-1 text-zinc-400", t.check) }, icon(f.icon, "h-5 w-5")),
          ),
        ),
      ),
    ),
  );
}

function FeaturesBento(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return h(
    "section",
    { id: "features", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, content.featuresIntro, index),
      h(
        "div",
        { class: "mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5" },
        content.features.map((f, i) => {
          const big = i === 0;
          // First and last cards span two columns so the 6 features + CTA tile fill a 3-column bento grid.
          const wide = big || i === content.features.length - 1;
          return h(
            "article",
            {
              class: cx(
                t.card,
                t.cardHover,
                "relative flex flex-col overflow-hidden",
                wide && "md:col-span-2",
                big && "lg:p-9",
              ),
            },
            h(
              "span",
              {
                class: cx(
                  "pointer-events-none absolute right-6 top-5 select-none font-display text-5xl font-bold leading-none",
                  big ? "text-6xl lg:text-7xl" : "text-5xl",
                  "opacity-[0.07]",
                ),
                "aria-hidden": "true",
              },
              pad2(i + 1),
            ),
            h("span", { class: cx(t.iconWrap, "relative"), "aria-hidden": "true" }, icon(f.icon, "h-5 w-5")),
            h(
              "h3",
              { class: cx("relative mt-6 font-display font-semibold leading-snug", big ? "text-2xl sm:text-3xl" : "text-xl") },
              f.title,
            ),
            f.desc
              ? h("p", { class: cx("relative mt-3 max-w-md text-sm leading-relaxed sm:text-[15px]", t.muted) }, f.desc)
              : null,
          );
        }),
        h(
          "a",
          {
            href: linkIf(ctx, "cta", linkIf(ctx, "pricing", linkIf(ctx, "showcase", "#top"))),
            class: cx(
              t.card,
              t.cardHover,
              "group flex flex-col justify-between gap-8 md:col-span-2 lg:col-span-1",
            ),
          },
          h("span", { class: cx(t.iconWrap, "bg-brand-500", t.onBrand) }, icon("arrow-up-right", "h-5 w-5")),
          h(
            "div",
            null,
            h("p", { class: "font-display text-xl font-semibold" }, "Siap mulai?"),
            h("p", { class: cx("mt-1.5 text-sm", t.muted) }, "Lihat detail dan langkah berikutnya."),
          ),
        ),
      ),
    ),
  );
}

function FeaturesNumbered(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return h(
    "section",
    { id: "features", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, content.featuresIntro, index),
      h(
        "div",
        { class: "mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3" },
        content.features.map((f, i) =>
          h(
            "article",
            { class: cx(t.card, t.cardHover) },
            h(
              "div",
              { class: "flex items-start justify-between gap-4" },
              h("span", { class: t.iconWrap }, icon(f.icon, "h-5 w-5")),
              h("span", { class: cx("select-none leading-none", t.num) }, pad2(i + 1)),
            ),
            h("h3", { class: cx(t.h3, "mt-7") }, f.title),
            f.desc ? h("p", { class: cx("mt-3 text-sm leading-relaxed sm:text-[15px]", t.muted) }, f.desc) : null,
          ),
        ),
      ),
    ),
  );
}

function FeaturesCards(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return h(
    "section",
    { id: "features", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, content.featuresIntro, index),
      h(
        "div",
        { class: "mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3 lg:gap-6" },
        content.features.map((f) =>
          h(
            "article",
            { class: cx(t.card, t.cardHover) },
            h("span", { class: t.iconWrap }, icon(f.icon, "h-5 w-5")),
            h("h3", { class: cx(t.h3, "mt-6") }, f.title),
            f.desc ? h("p", { class: cx("mt-3 text-sm leading-relaxed sm:text-[15px]", t.muted) }, f.desc) : null,
          ),
        ),
      ),
    ),
  );
}

function Features(ctx: RenderCtx, index: number): VNode {
  const style = ctx.theme.style;
  switch (style) {
    case "minimalist":
      return FeaturesEditorial(ctx, index);
    case "glassmorphism":
    case "modern-dark":
    case "aurora":
    case "synthwave":
      return FeaturesBento(ctx, index);
    case "brutalism":
      return FeaturesNumbered(ctx, index);
    case "editorial":
    case "blueprint":
      return FeaturesEditorial(ctx, index);
    case "riso":
      return FeaturesBento(ctx, index);
    case "terminal":
      return FeaturesNumbered(ctx, index);
    case "solarpunk":
      return FeaturesCards(ctx, index);
    case "3d":
      return FeaturesBento(ctx, index);
    case "memphis":
    case "clay": {
      const variant = ctx.variant(3, "features");
      if (variant === 1) return FeaturesNumbered(ctx, index);
      if (variant === 2) return FeaturesEditorial(ctx, index);
      return FeaturesCards(ctx, index);
    }
    case "corporate": {
      const variant = ctx.variant(3, "features");
      if (variant === 1) return FeaturesNumbered(ctx, index);
      if (variant === 2) return FeaturesEditorial(ctx, index);
      return FeaturesCards(ctx, index);
    }
    default:
      return ctx.variant(3, "features") === 1 ? FeaturesNumbered(ctx, index) : FeaturesCards(ctx, index);
  }
}

/* ------------------------------------------------------------------ */
/* Process                                                             */
/* ------------------------------------------------------------------ */

function ProcessStepsList(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return h(
    "section",
    { id: "process", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: container("grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16") },
      h("div", { class: "lg:sticky lg:top-28 lg:self-start" }, sectionHead(ctx, content.processIntro, index)),
      h(
        "ol",
        { class: cx("border-b", t.softBorder) },
        content.process.map((step, i) =>
          h(
            "li",
            { class: cx("grid grid-cols-[3.25rem_1fr] gap-4 border-t py-7 sm:grid-cols-[4.5rem_1fr] sm:gap-6", t.softBorder) },
            h("span", { class: cx("select-none leading-none", t.num) }, pad2(i + 1)),
            h(
              "div",
              { class: "min-w-0" },
              h("h3", { class: "font-display text-2xl leading-tight tracking-tight" }, step.title),
              step.desc ? h("p", { class: cx("mt-2 max-w-xl text-[15px] leading-relaxed", t.muted) }, step.desc) : null,
            ),
          ),
        ),
      ),
    ),
  );
}

function ProcessCards(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  const grid =
    content.process.length === 3 ? "md:grid-cols-3" : content.process.length === 5 ? "md:grid-cols-2 lg:grid-cols-5" : "md:grid-cols-2 lg:grid-cols-4";
  return h(
    "section",
    { id: "process", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, content.processIntro, index),
      h(
        "ol",
        { class: cx("mt-12 grid gap-5", grid) },
        content.process.map((step, i) =>
          h(
            "li",
            { class: cx(t.card, t.cardHover, "relative flex flex-col overflow-hidden") },
            h(
              "div",
              { class: "flex items-center justify-between gap-4" },
              h("span", { class: cx("select-none leading-none", t.num) }, pad2(i + 1)),
              i < content.process.length - 1 ? h("span", { class: cx("hidden h-px flex-1 lg:block", t.rule) }) : null,
            ),
            h("h3", { class: cx(t.h3, "mt-6") }, step.title),
            step.desc ? h("p", { class: cx("mt-3 text-sm leading-relaxed sm:text-[15px]", t.muted) }, step.desc) : null,
          ),
        ),
      ),
    ),
  );
}

function Process(ctx: RenderCtx, index: number): VNode {
  const editorialStyles = ["minimalist", "modern-dark", "glassmorphism", "editorial", "synthwave", "terminal", "blueprint"];
  const preferList = editorialStyles.includes(ctx.theme.style) ? ctx.variant(4, "process") !== 0 : ctx.variant(4, "process") === 0;
  return preferList ? ProcessStepsList(ctx, index) : ProcessCards(ctx, index);
}

/* ------------------------------------------------------------------ */
/* Stats                                                               */
/* ------------------------------------------------------------------ */

function Stats(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  const style = t.style;

  const cells = content.stats.map((s) => {
    if (style === "brutalism") {
      return h(
        "div",
        { class: "border-[3px] border-black bg-white p-5 shadow-brutal sm:p-6" },
        h("dd", { class: "font-display text-4xl leading-none text-black sm:text-5xl" }, s.value),
        h("dt", { class: "mt-3 text-sm leading-snug text-black/70" }, s.label),
      );
    }
    if (style === "retro") {
      return h(
        "div",
        { class: "rounded-2xl border-2 border-[#2b1b12] bg-[#fffaf0] p-5 text-center shadow-retro-sm sm:p-6" },
        h("dd", { class: "font-display text-4xl font-bold leading-none sm:text-5xl" }, s.value),
        h("dt", { class: "mt-2.5 text-sm leading-snug text-[#2b1b12]/70" }, s.label),
      );
    }
    if (style === "glassmorphism") {
      return h(
        "div",
        { class: "glass rounded-2xl p-6 text-center" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 text-sm", t.muted) }, s.label),
      );
    }
    if (style === "corporate") {
      return h(
        "div",
        { class: "border-l-2 border-brand-500 pl-5 text-left" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 text-sm leading-snug", t.muted) }, s.label),
      );
    }
    if (style === "modern-dark") {
      return h(
        "div",
        { class: cx("border-t pt-5 text-left", t.softBorder) },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 font-mono text-xs leading-snug", t.muted) }, s.label),
      );
    }
    if (style === "aurora") {
      return h(
        "div",
        { class: "rounded-[1.5rem] border border-white/80 bg-white/70 p-5 text-center shadow-[0_20px_44px_-30px_rgba(79,70,229,0.45)] backdrop-blur sm:p-6" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 text-sm", t.muted) }, s.label),
      );
    }
    if (style === "editorial") {
      return h(
        "div",
        { class: "border-t border-[#1f1b16] pt-5 text-left" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: "mt-2.5 text-xs uppercase tracking-[0.16em] text-[#6b5f52]" }, s.label),
      );
    }
    if (style === "synthwave") {
      return h(
        "div",
        { class: "neon-border rounded-xl bg-white/[0.03] p-5 text-left" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 font-mono text-xs leading-snug", t.muted) }, s.label),
      );
    }
    if (style === "clay") {
      return h(
        "div",
        { class: "clay-soft rounded-[1.75rem] p-5 text-center sm:p-6" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 text-sm font-semibold", t.muted) }, s.label),
      );
    }
    if (style === "terminal") {
      return h(
        "div",
        { class: "term-border rounded-none bg-[#08100b] p-5 text-left" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 font-mono text-[11px] uppercase tracking-wider", t.muted) }, s.label),
      );
    }
    if (style === "riso") {
      return h(
        "div",
        { class: "riso-shadow rounded-none border-2 border-[#1b1917] bg-[#fbf7ee] p-5 text-left" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 font-mono text-[11px] font-bold uppercase tracking-wider", t.muted) }, s.label),
      );
    }
    if (style === "memphis") {
      return h(
        "div",
        { class: "memphis-shadow rounded-2xl border-[3px] border-[#111] bg-white p-5 text-center" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 text-sm font-bold", t.muted) }, s.label),
      );
    }
    if (style === "blueprint") {
      return h(
        "div",
        { class: "bp-frame rounded-none bg-[#0d3766]/70 p-5 text-left" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 font-mono text-[10px] uppercase tracking-wider", t.muted) }, s.label),
      );
    }
    if (style === "solarpunk") {
      return h(
        "div",
        { class: "sol-card sol-shadow border border-[#2f4a2b]/15 bg-[#fbfcf2] p-5 text-center" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 text-sm", t.muted) }, s.label),
      );
    }
    if (style === "3d") {
      return h(
        "div",
        { class: "d3-surface d3-tilt rounded-2xl p-5 text-center sm:p-6" },
        h("dd", { class: t.statValue }, s.value),
        h("dt", { class: cx("mt-2 text-sm", t.muted) }, s.label),
      );
    }
    // minimalist & fallback: oversized editorial numbers
    return h(
      "div",
      { class: "text-left" },
      h("dd", { class: cx(t.statValue, style === "minimalist" && "font-normal") }, s.value),
      h("dt", { class: cx("mt-2.5 text-xs uppercase tracking-[0.12em]", t.muted) }, s.label),
    );
  });

  const listClass =
    style === "glassmorphism"
      ? "mt-12 grid grid-cols-2 gap-4 lg:grid-cols-4"
      : style === "brutalism" || style === "retro"
        ? "mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
        : style === "aurora" ||
            style === "synthwave" ||
            style === "clay" ||
            style === "terminal" ||
            style === "riso" ||
            style === "memphis" ||
            style === "blueprint" ||
            style === "solarpunk" ||
            style === "3d"
          ? "mt-12 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
          : style === "minimalist"
            ? "mt-12 grid grid-cols-2 gap-x-8 gap-y-10 border-t border-zinc-900/10 pt-10 lg:grid-cols-4"
            : style === "editorial"
              ? "mt-12 grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4"
              : style === "corporate"
                ? "mt-12 grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4"
                : "mt-12 grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4";

  return h(
    "section",
    { id: "stats", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, content.statsIntro, index),
      h("dl", { class: listClass }, cells),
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
        item.desc ? h("p", { class: cx("mt-1.5 text-sm leading-relaxed", t.muted) }, item.desc) : null,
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
      item.desc ? h("p", { class: cx("mt-2 text-sm leading-relaxed", t.muted) }, item.desc) : null,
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
      item.desc ? h("p", { class: cx("mt-3 text-sm leading-relaxed", t.muted) }, item.desc) : null,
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
      item.desc ? h("p", { class: cx("text-sm leading-relaxed", t.muted) }, item.desc) : null,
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

function ShowcaseRows(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return h(
    "section",
    { id: "showcase", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, content.showcaseIntro, index),
      h(
        "div",
        { class: cx("mt-12 border-t", t.softBorder) },
        content.showcase.map((item, i) =>
          h(
            "article",
            {
              class: cx(
                "grid gap-4 border-b py-7 sm:grid-cols-[3.5rem_1fr_auto] sm:items-start sm:gap-8 sm:py-8",
                t.softBorder,
              ),
            },
            h("span", { class: cx("hidden select-none pt-1 leading-none sm:block", t.num) }, pad2(i + 1)),
            h(
              "div",
              { class: "min-w-0" },
              h("div", { class: "flex items-center gap-3 sm:hidden" },
                h("span", { class: cx("select-none leading-none", t.num) }, pad2(i + 1)),
                h("span", { class: t.tag }, item.tag),
              ),
              h("h3", { class: "font-display text-2xl leading-tight tracking-tight sm:text-3xl" }, item.title),
              item.desc
                ? h("p", { class: cx("mt-2.5 max-w-2xl text-sm leading-relaxed sm:text-[15px]", t.muted) }, item.desc)
                : null,
            ),
            h(
              "div",
              { class: "flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:justify-start sm:gap-2.5" },
              item.highlight
                ? h("span", { class: cx("font-display text-2xl font-bold leading-none", t.check) }, item.highlight)
                : null,
              h(
                "div",
                { class: "flex items-center gap-3" },
                item.meta ? h("span", { class: cx("font-mono text-xs", t.muted) }, item.meta) : null,
                h("span", { class: cx("hidden sm:inline-flex", t.tag) }, item.tag),
              ),
            ),
          ),
        ),
      ),
    ),
  );
}

function Showcase(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const category = ctx.spec.category;

  // Editorial index rows for content that reads well as a list; ecommerce stays a product grid.
  if (category !== "ecommerce" && ctx.variant(3, "showcase") === 0) return ShowcaseRows(ctx, index);

  const gridClass =
    category === "ecommerce" || category === "event"
      ? "grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
      : category === "saas"
        ? "grid gap-5 md:grid-cols-3 lg:gap-6"
        : "grid gap-5 md:grid-cols-2 lg:gap-6";

  return h(
    "section",
    { id: "showcase", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, ctx.content.showcaseIntro, index),
      h("div", { class: cx("mt-12", gridClass) }, ctx.content.showcase.map((item, i) => showcaseCard(ctx, item, i))),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Team                                                                */
/* ------------------------------------------------------------------ */

function TeamGrid(ctx: RenderCtx, variant: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return (
    h(
      "div",
      { class: cx("mt-12 grid gap-5 sm:grid-cols-2", content.team.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3", "lg:gap-6") },
      content.team.map((member, i) => {
        const look = tileLook(i, t);
        const shape = variant === 1 ? "rounded-2xl" : "rounded-full";
        return h(
          "article",
          { class: cx(t.card, t.cardHover, "flex flex-col") },
          h(
            "div",
            { class: "flex items-center gap-4" },
            h(
              "span",
              {
                class: cx(
                  "flex h-14 w-14 shrink-0 items-center justify-center font-display text-base font-bold tracking-wide",
                  shape,
                  look.bgClass,
                  look.fgClass,
                ),
                "aria-hidden": "true",
              },
              member.initials,
            ),
            h("span", { class: cx("font-mono text-[11px]", t.muted) }, pad2(i + 1)),
          ),
          h("h3", { class: cx(t.h3, "mt-6") }, member.name),
          h("p", { class: cx("mt-1.5 text-sm", t.muted) }, member.role),
        );
      }),
    )
  );
}

function TeamList(ctx: RenderCtx): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return h(
    "div",
    { class: cx("mt-12 grid border-t sm:grid-cols-2", t.softBorder) },
    content.team.map((member, i) =>
      h(
        "article",
        {
          class: cx(
            "flex items-center gap-5 border-b py-6 sm:px-6",
            t.softBorder,
            i % 2 === 1 && "sm:border-l",
            "first:sm:pl-0",
          ),
        },
        h("span", { class: cx("shrink-0 select-none leading-none", t.num) }, pad2(i + 1)),
        h(
          "div",
          { class: "min-w-0 flex-1" },
          h("h3", { class: "font-display text-xl leading-tight tracking-tight" }, member.name),
          h("p", { class: cx("mt-1 text-sm", t.muted) }, member.role),
        ),
        h("span", { class: cx("hidden shrink-0 font-mono text-xs sm:block", t.muted), "aria-hidden": "true" }, member.initials),
      ),
    ),
  );
}

function Team(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  const variant = ctx.variant(3, "team");
  const body =
    t.style === "minimalist" || t.style === "editorial" || t.style === "terminal" || (t.style === "brutalism" && variant === 0)
      ? TeamList(ctx)
      : TeamGrid(ctx, variant === 2 ? 1 : 0);
  return h(
    "section",
    { id: "team", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h("div", { class: container() }, sectionHead(ctx, content.teamIntro, index), body),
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
      return "relative rounded-2xl border border-brand-400/70 bg-white/[0.06] p-7";
    case "retro":
      return "relative rounded-3xl border-2 border-[#2b1b12] bg-[#fffaf0] p-7 shadow-retro-lg";
    case "aurora":
      return "relative rounded-[1.75rem] border-2 border-brand-300 bg-white/90 p-7 shadow-[0_28px_70px_-30px_rgba(99,102,241,0.55)] backdrop-blur";
    case "editorial":
      return "relative rounded-none border-2 border-[#1f1b16] bg-[#faf6ee] p-7";
    case "synthwave":
      return "neon-border relative rounded-xl bg-brand-500/10 p-7";
    case "clay":
      return "clay relative rounded-[2rem] p-7 ring-2 ring-brand-300";
    case "terminal":
      return "term-border relative rounded-none bg-[#08100b] p-6";
    case "riso":
      return "riso-shadow-accent relative rounded-none border-2 border-[#1b1917] bg-[#fbf7ee] p-7";
    case "memphis":
      return "memphis-shadow relative rounded-2xl border-[3px] border-[#111] bg-brand-50 p-7";
    case "blueprint":
      return "bp-frame relative rounded-none bg-[#114277]/80 p-7";
    case "solarpunk":
      return "sol-card sol-shadow relative border-2 border-brand-500 bg-[#fbfcf2] p-7";
    case "3d":
      return "d3-surface d3-tilt relative rounded-3xl p-7 ring-1 ring-brand-400/50";
    case "minimalist":
    default:
      return "relative rounded-2xl border-2 border-brand-500 bg-white p-7 shadow-[0_24px_60px_-30px_rgba(24,24,27,0.3)]";
  }
}

function ribbonClass(t: Theme): string {
  if (t.style === "glassmorphism") {
    return "inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-gradient-to-r from-brand-500 to-brand-400 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white shadow-lg";
  }
  return cx("whitespace-nowrap", t.badge);
}

function PricingStacked(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  return h(
    "section",
    { id: "pricing", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, content.pricingIntro, index),
      h(
        "div",
        { class: "mt-12 flex flex-col gap-5" },
        content.plans.map((plan) =>
          h(
            "div",
            {
              class: cx(
                "relative flex flex-col gap-6 lg:grid lg:grid-cols-[1.05fr_0.7fr_1.2fr_auto] lg:items-center lg:gap-8",
                plan.popular ? popularCardClass(t) : t.card,
              ),
            },
            h(
              "div",
              { class: "min-w-0" },
              h(
                "div",
                { class: "flex flex-wrap items-center gap-2" },
                h("h3", { class: "font-display text-xl font-bold" }, plan.name),
                plan.popular
                  ? h("span", { class: ribbonClass(t) }, icon("sparkles", "h-3 w-3"), "Paling populer")
                  : null,
              ),
              h("p", { class: cx("mt-2 text-sm leading-relaxed", t.muted) }, plan.desc),
            ),
            h(
              "div",
              { class: "flex items-end gap-1.5" },
              h("span", { class: "font-display text-4xl font-bold leading-none tracking-tight" }, plan.price),
              plan.period ? h("span", { class: cx("pb-1 text-sm", t.muted) }, plan.period) : null,
            ),
            h(
              "ul",
              { class: "grid gap-x-5 gap-y-2.5 sm:grid-cols-2" },
              plan.features.map((f) =>
                h(
                  "li",
                  { class: "flex items-start gap-2 text-sm" },
                  icon("check", cx("mt-0.5 h-4 w-4 shrink-0", t.check)),
                  h("span", null, f),
                ),
              ),
            ),
            h(
              "div",
              { class: "shrink-0 lg:w-40" },
              btn(ctx, plan.cta, "#contact", plan.popular ? "primary" : "secondary", { full: true }),
            ),
          ),
        ),
      ),
      h(
        "p",
        { class: cx("mt-8 text-sm", t.muted, headAlign(ctx) === "center" ? "text-center" : "text-left") },
        content.pricingFootnote,
      ),
    ),
  );
}

function Pricing(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;

  if (content.plans.length >= 2 && t.style !== "glassmorphism" && ctx.variant(3, "pricing") === 0) {
    return PricingStacked(ctx, index);
  }

  return h(
    "section",
    { id: "pricing", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, content.pricingIntro, index),
      h(
        "div",
        { class: "mt-12 grid items-stretch gap-6 pt-2 lg:grid-cols-3" },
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
      h("p", { class: cx("mt-8 text-sm", t.muted, headAlign(ctx) === "center" ? "text-center" : "text-left") }, content.pricingFootnote),
    ),
  );
}

/* ------------------------------------------------------------------ */
/* Testimonials                                                        */
/* ------------------------------------------------------------------ */

function TestimonialsMarquee(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;
  const serif = t.style === "retro" || t.style === "editorial" || t.style === "solarpunk";

  const card = (tm: (typeof content.testimonials)[number], hidden: boolean) =>
    h(
      "figure",
      {
        class: cx(t.card, "flex w-[21rem] shrink-0 flex-col sm:w-[26rem]"),
        ...(hidden ? { "aria-hidden": "true" } : {}),
      },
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
    );

  const group = (hidden: boolean) =>
    h(
      "div",
      { class: "flex shrink-0 gap-5 pr-5 lg:gap-6 lg:pr-6" },
      content.testimonials.map((tm) => card(tm, hidden)),
    );

  return h(
    "section",
    { id: "testimonials", class: cx("relative scroll-mt-24 overflow-hidden", t.sectionLayer, t.section) },
    h("div", { class: container() }, sectionHead(ctx, content.testimonialsIntro, index)),
    h(
      "div",
      { class: "marquee-wrap mt-12 overflow-hidden" },
      h("div", { class: "flex w-max animate-marquee items-stretch" }, group(false), group(true)),
    ),
  );
}

function Testimonials(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content } = ctx;

  if (
    t.style !== "minimalist" &&
    t.style !== "brutalism" &&
    t.style !== "retro" &&
    t.style !== "editorial" &&
    t.style !== "riso"
  ) {
    const roll = ctx.variant(4, "testimonials");
    if (roll === 1) return TestimonialsMarquee(ctx, index);
  }

  // Editorial quote wall: one pull-quote next to two compact notes.
  if (t.style === "minimalist" || t.style === "editorial" || t.style === "riso") {
    const [first, ...rest] = content.testimonials;
    return h(
      "section",
      { id: "testimonials", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
      h(
        "div",
        { class: container() },
        sectionHead(ctx, content.testimonialsIntro, index),
        h(
          "div",
          { class: "mt-12 grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16" },
          first
            ? h(
                "figure",
                null,
                h(
                  "blockquote",
                  { class: "font-display text-3xl leading-[1.18] tracking-tight text-zinc-900 sm:text-4xl" },
                  `“${fill(first.quote, ctx.brand)}”`,
                ),
                h(
                  "figcaption",
                  { class: "mt-8 flex items-center gap-3" },
                  h("span", { class: t.avatar }, first.initials),
                  h(
                    "div",
                    { class: "min-w-0" },
                    h("p", { class: "text-sm font-semibold" }, first.name),
                    h("p", { class: cx("text-xs", t.muted) }, first.role),
                  ),
                ),
              )
            : null,
          h(
            "div",
            { class: cx("flex flex-col border-t", t.softBorder) },
            rest.map((tm, i) =>
              h(
                "figure",
                { class: cx("flex flex-1 flex-col justify-center py-7", i > 0 && "border-t", t.softBorder) },
                h("blockquote", { class: "text-[15px] leading-relaxed text-zinc-700" }, `“${fill(tm.quote, ctx.brand)}”`),
                h(
                  "figcaption",
                  { class: "mt-5 flex items-center gap-3" },
                  h("span", { class: "flex h-9 w-9 items-center justify-center rounded-full bg-zinc-100 text-xs font-semibold text-zinc-700" }, tm.initials),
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
      ),
    );
  }

  const serif = t.style === "retro" || t.style === "solarpunk";

  if (["corporate", "modern-dark", "glassmorphism", "synthwave", "blueprint"].includes(t.style) && ctx.variant(4, "testimonials") === 0) {
    const [first, ...rest] = content.testimonials;
    const ink = t.dark ? "text-white" : "text-zinc-900";
    const softInk = t.dark ? "text-white/80" : "text-zinc-700";
    return h(
      "section",
      { id: "testimonials", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
      h(
        "div",
        { class: container() },
        sectionHead(ctx, content.testimonialsIntro, index),
        h(
          "div",
          { class: "mt-12 grid gap-10 lg:grid-cols-[1.25fr_0.75fr] lg:gap-16" },
          first
            ? h(
                "figure",
                { class: "flex flex-col justify-center" },
                h(
                  "blockquote",
                  { class: cx("font-display text-3xl leading-[1.18] tracking-tight sm:text-4xl", ink) },
                  `“${fill(first.quote, ctx.brand)}”`,
                ),
                h(
                  "figcaption",
                  { class: "mt-8 flex items-center gap-3" },
                  h("span", { class: t.avatar }, first.initials),
                  h(
                    "div",
                    { class: "min-w-0" },
                    h("p", { class: "text-sm font-semibold" }, first.name),
                    h("p", { class: cx("text-xs", t.muted) }, first.role),
                  ),
                ),
              )
            : null,
          h(
            "div",
            { class: cx("flex flex-col border-t", t.softBorder) },
            rest.map((tm, i) =>
              h(
                "figure",
                { class: cx("flex flex-1 flex-col justify-center py-7", i > 0 && "border-t", t.softBorder) },
                h("blockquote", { class: cx("text-[15px] leading-relaxed", softInk) }, `“${fill(tm.quote, ctx.brand)}”`),
                h(
                  "figcaption",
                  { class: "mt-5 flex items-center gap-3" },
                  h("span", { class: cx(t.avatar, "h-9 w-9 text-xs") }, tm.initials),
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
      ),
    );
  }

  return h(
    "section",
    { id: "testimonials", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, content.testimonialsIntro, index),
      h(
        "div",
        { class: "mt-12 grid gap-5 md:grid-cols-3 lg:gap-6" },
        content.testimonials.map((tm) =>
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

function Faq(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const split = headAlign(ctx) === "left";

  const items = ctx.content.faqs.map((f, i) =>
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
  );

  if (split) {
    return h(
      "section",
      { id: "faq", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
      h(
        "div",
        { class: container("grid gap-8 lg:grid-cols-[0.82fr_1.18fr] lg:gap-16") },
        h("div", { class: "lg:sticky lg:top-28 lg:self-start" }, sectionHead(ctx, ctx.content.faqIntro, index)),
        h("div", { class: cx("border-t", t.softBorder) }, items),
      ),
    );
  }

  if (ctx.content.faqs.length >= 3 && ctx.variant(2, "faq") === 1) {
    return h(
      "section",
      { id: "faq", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
      h(
        "div",
        { class: container() },
        sectionHead(ctx, ctx.content.faqIntro, index),
        h(
          "div",
          { class: "mt-12 grid items-start gap-4 md:grid-cols-2 lg:gap-5" },
          ctx.content.faqs.map((f, i) =>
            h(
              "details",
              { class: cx("group", t.card, t.cardHover), open: i === 0 ? true : undefined },
              h(
                "summary",
                { class: "flex cursor-pointer items-center justify-between gap-4" },
                h("span", { class: "text-left font-display text-lg font-semibold leading-snug" }, f.q),
                icon("chevron-down", cx("h-5 w-5 shrink-0 transition-transform group-open:rotate-180", t.muted)),
              ),
              h("p", { class: cx("mt-3 text-sm leading-relaxed sm:text-[15px]", t.muted) }, f.a),
            ),
          ),
        ),
      ),
    );
  }

  return h(
    "section",
    { id: "faq", class: cx("relative scroll-mt-24", t.sectionLayer, t.section, t.sectionAlt) },
    h(
      "div",
      { class: container() },
      sectionHead(ctx, ctx.content.faqIntro, index),
      h("div", { class: cx("mx-auto mt-12 max-w-3xl border-t", t.softBorder) }, items),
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
        deco: null,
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
        deco: h("div", { class: "bg-grid pointer-events-none absolute inset-0 opacity-30" }),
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
    case "aurora":
      return {
        panel:
          "relative overflow-hidden rounded-[2.5rem] border border-white/80 bg-gradient-to-br from-white/90 via-white/75 to-brand-50/80 px-6 py-16 text-center shadow-[0_30px_80px_-40px_rgba(79,70,229,0.55)] backdrop-blur sm:px-16 sm:py-20",
        deco: h(
          "div",
          { class: "pointer-events-none absolute inset-0" },
          h("div", { class: "aurora-a absolute -left-24 -top-28 h-80 w-80 rounded-full opacity-70 blur-[90px]" }),
          h("div", { class: "aurora-b absolute -bottom-32 -right-20 h-80 w-80 rounded-full opacity-60 blur-[90px]" }),
        ),
        heading: "font-display text-4xl font-bold leading-tight tracking-tight text-[#1d1738] sm:text-5xl lg:text-6xl",
        highlight: "bg-gradient-to-r from-brand-600 to-accent bg-clip-text text-transparent",
        sub: "text-base leading-relaxed text-[#4b4470] sm:text-lg",
        note: "text-[#625c86]",
      };
    case "editorial":
      return {
        panel:
          "relative overflow-hidden border-y-2 border-[#1f1b16] bg-[#efe8da] px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: null,
        heading: "font-display text-4xl font-semibold leading-[1.05] tracking-tight text-[#1f1b16] sm:text-5xl lg:text-6xl",
        highlight: "italic text-brand-700",
        sub: "text-base leading-relaxed text-[#4a4036] sm:text-lg",
        note: "text-[#6b5f52]",
      };
    case "synthwave":
      return {
        panel: "neon-border relative overflow-hidden rounded-2xl bg-[#120a2e] px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h(
          "div",
          { class: "pointer-events-none absolute inset-0" },
          h("div", { class: "sunset absolute inset-x-0 top-0 h-40 opacity-70" }),
          h("div", { class: "synth-grid absolute inset-0 opacity-40" }),
        ),
        heading: "neon-text font-display text-4xl font-extrabold uppercase leading-tight tracking-tight text-white sm:text-5xl",
        highlight: t.highlight,
        sub: "text-base leading-relaxed text-white/70 sm:text-lg",
        note: "text-white/45",
      };
    case "clay":
      return {
        panel: "clay relative overflow-hidden rounded-[2.5rem] px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h("div", { class: "pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-accent/25 blur-2xl" }),
        heading: "font-display text-4xl font-black leading-[1.05] tracking-tight text-[#2a2550] sm:text-5xl lg:text-6xl",
        highlight: "text-brand-600",
        sub: "text-base leading-relaxed text-[#565080] sm:text-lg",
        note: "text-[#6a648f]",
      };
    case "terminal":
      return {
        panel: "term-border relative overflow-hidden rounded-none bg-[#08100b] px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h(
          "div",
          { class: "pointer-events-none absolute inset-0" },
          h("div", { class: "crt-scan absolute inset-0 opacity-40" }),
          h("div", { class: "crt-vignette absolute inset-0" }),
        ),
        heading: "crt-glow font-display text-3xl font-bold uppercase leading-tight tracking-tight text-[#e6ffe9] sm:text-5xl",
        highlight: t.highlight,
        sub: "text-base leading-relaxed text-[#b7dcc0]/75 sm:text-lg",
        note: "font-mono text-xs text-[#9cc4a6]/70",
      };
    case "riso":
      return {
        panel: "riso-shadow relative overflow-hidden rounded-none border-2 border-[#1b1917] bg-[#fbf7ee] px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h("div", { class: "riso-halftone-accent pointer-events-none absolute inset-0 opacity-40" }),
        heading: "riso-ink font-display text-5xl uppercase leading-[0.9] tracking-tight text-[#1b1917] sm:text-7xl",
        highlight: "bg-accent px-2 text-[#1b1917] box-decoration-clone",
        sub: "text-base leading-relaxed text-[#3a3530] sm:text-lg",
        note: "font-mono text-xs font-bold uppercase tracking-wider text-[#5d554c]",
      };
    case "memphis":
      return {
        panel: "memphis-shadow relative overflow-hidden rounded-[2rem] border-[3px] border-[#111] bg-brand-100 px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h("div", { class: "memphis-confetti pointer-events-none absolute inset-0 opacity-40" }),
        heading: "font-display text-4xl font-extrabold leading-[1.02] tracking-tight text-[#141414] sm:text-6xl",
        highlight: t.highlight,
        sub: "text-base leading-relaxed text-[#3b3b3b] sm:text-lg",
        note: "text-sm font-semibold text-[#5c5c5c]",
      };
    case "blueprint":
      return {
        panel: "bp-frame relative overflow-hidden rounded-none bg-[#0c3561]/80 px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h("div", { class: "bp-grid pointer-events-none absolute inset-0 opacity-60" }),
        heading: "font-display text-4xl font-bold leading-tight tracking-tight text-white sm:text-5xl",
        highlight: t.highlight,
        sub: "text-base leading-relaxed text-sky-100/75 sm:text-lg",
        note: "font-mono text-xs text-sky-100/55",
      };
    case "3d":
      return {
        panel: "d3-surface relative overflow-hidden rounded-[2.5rem] px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h(
          "div",
          { class: "pointer-events-none absolute inset-0" },
          h("div", { class: "d3-orb d3-float-a absolute -left-20 -top-24 h-64 w-64 opacity-50" }),
          h("div", { class: "d3-orb d3-orb-accent d3-float-b absolute -bottom-28 -right-16 h-60 w-60 opacity-40" }),
          h("div", { class: "d3-ring d3-tumble-a absolute right-10 top-8 h-20 w-20 opacity-40" }),
        ),
        heading: "text-gradient3d font-display text-4xl font-extrabold leading-[1.03] tracking-tight sm:text-5xl lg:text-6xl",
        highlight: t.highlight,
        sub: "text-base leading-relaxed text-white/70 sm:text-lg",
        note: "text-white/50",
      };
    case "solarpunk":
      return {
        panel: "sol-card sol-shadow relative overflow-hidden border border-[#2f4a2b]/15 bg-[#fbfcf2] px-6 py-16 text-center sm:px-16 sm:py-20",
        deco: h(
          "div",
          { class: "pointer-events-none absolute inset-0" },
          h("div", { class: "sol-sun absolute -right-16 -top-16 h-64 w-64 rounded-full opacity-70 blur-3xl" }),
          h("div", { class: "sol-leaf absolute -bottom-20 -left-16 h-64 w-64 rounded-full opacity-60 blur-3xl" }),
        ),
        heading: "font-display text-4xl font-semibold leading-[1.04] tracking-tight text-[#1e2d1b] sm:text-6xl",
        highlight: "italic text-brand-700",
        sub: "text-base leading-relaxed text-[#3c5238] sm:text-lg",
        note: "text-sm text-[#5a6d55]",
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

  const primaryButton = h(
    "a",
    { href: ctaPrimaryHref(ctx), class: t.btnPrimary },
    spec.category === "portfolio" ? icon("mail", "h-4 w-4") : null,
    content.ctaPrimaryLabel,
    spec.category !== "portfolio" ? icon("arrow-right", "h-4 w-4") : null,
  );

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
        h("a", { href: ctaPrimaryHref(ctx), class: cx(t.btnPrimary, "shrink-0") }, content.ctaPrimaryLabel, icon("arrow-right", "h-4 w-4")),
      )
    : h("div", { class: "mt-8 flex justify-center" }, primaryButton);

  if (!isNewsletter && ctx.variant(2, "cta") === 1) {
    const leftPanel = s.panel.replace(/text-center/g, "text-left");
    return h(
      "section",
      { id: "contact", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
      h(
        "div",
        { class: container() },
        h(
          "div",
          { class: leftPanel },
          s.deco,
          h(
            "div",
            { class: "relative grid gap-8 lg:grid-cols-[1.2fr_auto] lg:items-center lg:gap-12" },
            h(
              "div",
              { class: "min-w-0" },
              h("h2", { class: cx(s.heading, "max-w-2xl") }, ...richText(ctx, content.ctaTitle, s.highlight)),
              h("p", { class: cx(s.sub, "mt-5 max-w-xl") }, fill(content.ctaSub, ctx.brand)),
              h("p", { class: cx(s.note, "mt-4 text-sm") }, content.ctaNote),
            ),
            h("div", { class: "flex shrink-0" }, primaryButton),
          ),
        ),
      ),
    );
  }

  return h(
    "section",
    { id: "contact", class: cx("relative scroll-mt-24", t.sectionLayer, t.section) },
    h(
      "div",
      { class: container() },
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

function Footer(ctx: RenderCtx, index: number): VNode {
  const t = ctx.theme;
  const { content, brand } = ctx;
  const showWordmark = [
    "minimalist",
    "brutalism",
    "modern-dark",
    "retro",
    "glassmorphism",
    "aurora",
    "editorial",
    "synthwave",
    "clay",
    "terminal",
    "riso",
    "memphis",
    "blueprint",
    "solarpunk",
    "3d",
  ].includes(t.style);

  return h(
    "footer",
    { class: cx("relative", t.sectionLayer, t.footer) },
    h(
      "div",
      { class: container("py-14") },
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
      showWordmark
        ? h(
            "p",
            {
              "aria-hidden": "true",
              class: cx(
                "pointer-events-none mt-12 select-none overflow-hidden whitespace-nowrap font-display font-bold leading-[0.85] tracking-tight opacity-[0.07]",
                t.style === "brutalism" && "uppercase",
                t.style === "minimalist" && "font-normal italic",
                t.style === "glassmorphism" && "opacity-[0.08]",
                t.style === "editorial" && "font-semibold",
                t.style === "synthwave" && "uppercase opacity-[0.09]",
                t.style === "clay" && "font-black",
                t.style === "terminal" && "uppercase opacity-[0.08]",
                t.style === "riso" && "uppercase",
                t.style === "blueprint" && "font-mono uppercase opacity-[0.09]",
                t.style === "3d" && "opacity-[0.08]",
              ),
            },
            brand,
          )
        : null,
      h(
        "div",
        {
          class: cx(
            "mt-10 flex flex-col items-start justify-between gap-3 border-t pt-6 text-xs sm:flex-row sm:items-center",
            t.softBorder,
            t.muted,
          ),
        },
        h("p", null, `© 2027 ${brand}. Hak cipta dilindungi.`),
        h("p", null, `Halaman ${pad2(index)} · Dibuat dengan DevInspo UI`),
      ),
    ),
  );
}

export function renderSections(ctx: RenderCtx): VNode[] {
  const map: Record<SectionId, (ctx: RenderCtx, index: number) => VNode> = {
    navbar: Navbar,
    hero: Hero,
    logos: Logos,
    features: Features,
    process: Process,
    stats: Stats,
    showcase: Showcase,
    team: Team,
    pricing: Pricing,
    testimonials: Testimonials,
    faq: Faq,
    cta: Cta,
    footer: Footer,
  };
  return ctx.spec.sections.map((s, i) => map[s](ctx, i + 1));
}
