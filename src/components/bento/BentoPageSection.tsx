"use client";

/**
 * Plantilla página “bento” (training + collaborative-station).
 * `ICONS` tabla entre `BentoIconId` y Lucide; ampliar ambos lados al introducir icono nuevo.
 *
 * Modo enriquecido (`stickyProcessNav` + `heroHighlights`): progreso de scroll, anclas a
 * cada proceso y hero ampliado — usado en Collaborative Station.
 */

import { motion, useReducedMotion, useTransform } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Boxes,
  ChevronRight,
  Flame,
  Layers,
  LayoutGrid,
  MonitorPlay,
  Nut,
  PackageOpen,
  ScanLine,
  Tag,
  Users,
  Wrench,
} from "lucide-react";
import Link from "next/link";
import type { ComponentType, ReactNode } from "react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { useLanguage } from "@/contexts/language-context";
import { usePageScrollProgress } from "@/hooks/use-page-scroll-progress";
import type { Locale } from "@/data/navigation";
import type {
  BentoCell,
  BentoIconId,
} from "@/data/training-center-content";

const ICONS: Record<BentoIconId, ComponentType<{ className?: string }>> = {
  book: BookOpen,
  layers: Layers,
  wrench: Wrench,
  monitor: MonitorPlay,
  users: Users,
  arrowRight: ArrowRight,
  flame: Flame,
  scan: ScanLine,
  packageOpen: PackageOpen,
  nut: Nut,
  boxes: Boxes,
  tag: Tag,
};

const VARIANT_RING: Record<string, string> = {
  default: "border-onSurface/10 bg-graphite/50 hover:border-onSurface/16",
  accent:
    "border-accent/30 bg-accent/[0.06] hover:border-accent/45 hover:shadow-glow-bento",
  ember:
    "border-ember/30 bg-ember/[0.06] hover:border-ember/45 hover:shadow-[0_0_28px_rgba(251,146,60,0.12)]",
  violet:
    "border-rose-400/25 bg-orange-500/[0.06] hover:border-orange-400/35 hover:shadow-[0_0_28px_rgba(251,146,60,0.14)]",
};

const easOut = [0.22, 1, 0.36, 1] as const;

export type BentoStickyAnchor = {
  id: string;
  label: Record<Locale, string>;
};

function BentoCard({
  cell,
  locale,
  index,
  anchorId,
  scrollMarginClass,
  cardHeadingLevel,
}: {
  cell: BentoCell;
  locale: Locale;
  index: number;
  anchorId?: string;
  scrollMarginClass?: string;
  cardHeadingLevel: "h2" | "h3";
}) {
  const reduceMotion = useReducedMotion();
  const L = locale;
  const Icon = ICONS[cell.icon];
  const ring = VARIANT_RING[cell.variant] ?? VARIANT_RING.default;
  const CardHeading = cardHeadingLevel;

  const content = (
    <>
      <div className="flex items-start gap-4">
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-onSurface/10 bg-onSurface/5 ${cell.variant === "accent" ? "text-accent-glow" : ""} ${cell.variant === "ember" ? "text-ember" : ""} ${cell.variant === "violet" ? "text-orange-300" : ""} ${cell.variant === "default" ? "text-accent" : ""}`}
        >
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <CardHeading className="font-display text-lg font-semibold tracking-tight text-heading sm:text-xl">
            {cell.title[L]}
          </CardHeading>
          <p className="mt-2 text-sm leading-relaxed text-steel">
            {cell.description[L]}
          </p>
          {cell.bullets && (
            <ul className="mt-3 space-y-1.5 text-sm text-steel/95">
              {cell.bullets[L].map((b, bi) => (
                <li key={`${cell.id}-b-${bi}`} className="flex gap-2">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {cell.isCta && (
        <div className="mt-6 flex flex-wrap gap-3">
          <motion.div
            key="cta-primary"
            whileHover={reduceMotion ? undefined : { scale: 1.02 }}
            whileTap={reduceMotion ? undefined : { scale: 0.98 }}
            className="inline-flex"
          >
            <Link
              href="/contacto"
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
            >
              {L === "es" ? "Contactar" : "Contact us"}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
          {(cell.ctaLinks ?? []).map((link, li) => (
            <Link
              key={`${cell.id}-cta-${li}-${link.href}-${link.label.es}`}
              href={link.href}
              className="inline-flex items-center gap-2 rounded-full border border-onSurface/15 bg-onSurface/5 px-5 py-2.5 text-sm font-semibold text-frost transition hover:border-accent/35"
            >
              {link.label[L]}
            </Link>
          ))}
        </div>
      )}
    </>
  );

  return (
    <motion.div
      id={anchorId}
      initial={reduceMotion ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      whileHover={reduceMotion ? undefined : { y: -4 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{
        delay: index * 0.05,
        duration: 0.45,
        ease: easOut,
      }}
      className={`relative overflow-hidden rounded-2xl border p-4 shadow-glass backdrop-blur-xl transition-all duration-300 sm:p-6 ${ring} ${cell.gridClass} ${scrollMarginClass ?? ""}`}
    >
      <div className="pointer-events-none absolute right-0 top-0 h-32 w-32 -translate-y-1/2 translate-x-1/2 rounded-full bg-onSurface/4 blur-2xl" />
      <div className="relative flex h-full flex-col">{content}</div>
    </motion.div>
  );
}

type BentoPageSectionProps = {
  eyebrow: string | Record<Locale, string>;
  headline: Record<Locale, string>;
  subhead: Record<Locale, string>;
  intro: Record<Locale, string>;
  cells: BentoCell[];
  /** Tarjetas breves bajo el intro (p. ej. collaborative). */
  heroHighlights?: Record<Locale, string>[];
  /** Progreso + anclas a cada celda de proceso (excluye CTA). */
  stickyProcessNav?: boolean;
  /** Etiqueta sobre la rejilla cuando hay anclas. */
  processesSectionLabel?: Record<Locale, string>;
  /** Anclas antes de los procesos (p. ej. metodología). */
  preProcessAnchors?: BentoStickyAnchor[];
  /** Anclas después de la rejilla (p. ej. vitrina). */
  postProcessAnchors?: BentoStickyAnchor[];
  /** Contenido entre barra sticky y la rejilla de procesos. */
  betweenNavAndGrid?: ReactNode;
  /**
   * Contenido justo después del hero y antes de la barra de apartados
   * (p. ej. buscador rápido TME).
   */
  afterHeroBeforeNav?: ReactNode;
  /** Sustituye el copy/CTA/marquee del hero (p. ej. landing TME). */
  heroContentSlot?: ReactNode;
  /**
   * Extra al final del copy del hero (p. ej. CTA). Se oculta con
   * `revealHeroCopyOnScroll` cuando aplica.
   */
  heroTrailing?: ReactNode;
  /** Contenido tras la rejilla (antes del enlace a inicio). */
  afterBentoGrid?: ReactNode;
  /**
   * Sustituye la rejilla BentoCard. Las `cells` siguen alimentando anclas sticky.
   * Útil para journeys custom (p. ej. landing TME).
   */
  processGridSlot?: ReactNode;
  /** Cinta animada con el subtítulo (solo modo collaborative). */
  subheadMarquee?: boolean;
  /** Banner/vídeo decorativo en el hero (p. ej. AMR MiR a la derecha). */
  heroBanner?: ReactNode;
  /** Altura mínima del hero con banner (CSS, p. ej. `min(88dvh, 820px)`). */
  heroBannerMinHeight?: string;
  heroBannerMinHeightSm?: string;
  /** Sin borde inferior; el banner funde con la sección siguiente. */
  heroBannerSeamless?: boolean;
  /**
   * Oculta el copy del hero (intro, highlights, marquee) hasta el primer scroll,
   * dejando espacio visible para `afterHeroBeforeNav`.
   */
  revealHeroCopyOnScroll?: boolean;
  /** Oculta la barra de apartados sticky hasta el primer scroll. */
  revealStickyNavOnScroll?: boolean;
  /**
   * Accesorio a la derecha de las anclas sticky (p. ej. buscador TME al scrollear).
   */
  stickyNavAccessory?: ReactNode;
  /**
   * Solo barra de progreso (+ accesorio). Oculta los chips de sección
   * que aparecen al avanzar por la página.
   */
  stickyProgressOnly?: boolean;
  /** Muestra la barra sticky aunque aún no se haya superado el umbral de scroll. */
  forceStickyNav?: boolean;
};

export function BentoPageSection({
  eyebrow,
  headline,
  subhead,
  intro,
  cells,
  heroHighlights,
  stickyProcessNav = false,
  processesSectionLabel,
  preProcessAnchors = [],
  postProcessAnchors = [],
  betweenNavAndGrid,
  afterHeroBeforeNav,
  heroContentSlot,
  heroTrailing,
  afterBentoGrid,
  processGridSlot,
  subheadMarquee = false,
  heroBanner,
  heroBannerMinHeight,
  heroBannerMinHeightSm,
  heroBannerSeamless = false,
  revealHeroCopyOnScroll = false,
  revealStickyNavOnScroll = false,
  stickyNavAccessory,
  stickyProgressOnly = false,
  forceStickyNav = false,
}: BentoPageSectionProps) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const eyebrowLabel = typeof eyebrow === "string" ? eyebrow : eyebrow[L];
  const reduceMotion = useReducedMotion();
  const {
    ref: mainRef,
    progress: scrollYProgress,
    smoothProgress,
  } = usePageScrollProgress<HTMLDivElement>();

  const [pastHeroGate, setPastHeroGate] = useState(
    () => !(revealHeroCopyOnScroll || revealStickyNavOnScroll),
  );

  useEffect(() => {
    if (!revealHeroCopyOnScroll && !revealStickyNavOnScroll) {
      setPastHeroGate(true);
      return;
    }
    const threshold = 36;
    const sync = () => {
      setPastHeroGate(window.scrollY > threshold);
    };
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    return () => window.removeEventListener("scroll", sync);
  }, [revealHeroCopyOnScroll, revealStickyNavOnScroll]);

  const showHeroCopy = !revealHeroCopyOnScroll || pastHeroGate || !!reduceMotion;
  const showStickyNav =
    forceStickyNav ||
    !revealStickyNavOnScroll ||
    pastHeroGate ||
    !!reduceMotion;
  const heroBlurY = useTransform(
    scrollYProgress,
    [0, 0.12],
    reduceMotion ? [0, 0] : [0, -36],
  );
  const heroBlurOpacity = useTransform(
    scrollYProgress,
    [0, 0.1],
    reduceMotion ? [0.09, 0.09] : [0.09, 0.2],
  );

  const processCells = useMemo(
    () => cells.filter((c) => !c.isCta),
    [cells],
  );
  const processIds = useMemo(
    () => processCells.map((c) => c.id),
    [processCells],
  );

  const allNavIds = useMemo(
    () => [
      ...preProcessAnchors.map((a) => a.id),
      ...processIds,
      ...postProcessAnchors.map((a) => a.id),
    ],
    [preProcessAnchors, processIds, postProcessAnchors],
  );

  const showStickyAnchors = !stickyProgressOnly && allNavIds.length > 0;
  const showStickyBar =
    stickyProcessNav &&
    (showStickyAnchors || stickyProgressOnly || Boolean(stickyNavAccessory));

  const [activeNavId, setActiveNavId] = useState<string>(
    allNavIds[0] ?? "",
  );

  useEffect(() => {
    if (!stickyProcessNav || allNavIds.length === 0) return;

    const els = allNavIds
      .map((id) => document.getElementById(id))
      .filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) setActiveNavId(e.target.id);
        }
      },
      {
        rootMargin: "-38% 0px -38% 0px",
        threshold: [0, 0.25, 0.5, 0.75, 1],
      },
    );

    for (const el of els) obs.observe(el);
    return () => obs.disconnect();
  }, [stickyProcessNav, allNavIds]);

  const scrollToProcess = useCallback((id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, []);

  const navButtonClass = (active: boolean) =>
    `max-w-[100%] truncate rounded-full px-3 py-1.5 text-left text-xs font-semibold transition-all sm:max-w-none sm:text-sm ${
      active
        ? "bg-accent/20 text-accent-glow ring-1 ring-accent/40"
        : "bg-onSurface/4 text-steel hover:bg-onSurface/8 hover:text-frost"
    }`;

  const sectionLabel = processesSectionLabel ?? {
    es: "Procesos",
    en: "Processes",
  };
  const cardHeadingLevel: "h2" | "h3" = stickyProcessNav ? "h3" : "h2";

  const highlightContainer = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.08,
        delayChildren: reduceMotion ? 0 : 0.12,
      },
    },
  };

  const highlightItem = {
    hidden: { opacity: 0, y: 12, scale: 0.97 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.42, ease: easOut },
    },
  };

  const maxW = stickyProcessNav ? "max-w-6xl" : "max-w-7xl";

  const heroIntroBlock = (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: easOut }}
      className="max-w-4xl"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-accent-glow sm:text-xs sm:tracking-[0.26em]">
        {eyebrowLabel}
      </p>
      <h1
        className={`mt-4 font-display font-semibold tracking-tight text-heading ${stickyProcessNav ? "text-3xl sm:text-4xl md:text-5xl lg:text-6xl md:leading-[1.08]" : "mt-3 text-2xl sm:text-3xl md:text-4xl lg:text-5xl"}`}
      >
        {headline[L]}
      </h1>
      <p
        className={`break-words text-steel ${stickyProcessNav ? "mt-5 text-base sm:text-lg" : "mt-3 text-base sm:text-lg"}`}
      >
        {subhead[L]}
      </p>
      <p
        className={`leading-relaxed text-steel/95 ${stickyProcessNav ? "mt-6 max-w-3xl text-base sm:text-[1.05rem]" : "mt-6 max-w-3xl text-base"}`}
      >
        {intro[L]}
      </p>
    </motion.div>
  );

  const heroHighlightsBlock =
    heroHighlights && heroHighlights.length > 0 ? (
      <motion.ul
        className="mt-8 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:flex-wrap"
        variants={reduceMotion ? undefined : highlightContainer}
        initial={reduceMotion ? false : "hidden"}
        animate={reduceMotion ? undefined : "show"}
      >
        {heroHighlights.map((line, i) => (
          <motion.li
            key={`${line.es}|${line.en}|${i}`}
            variants={reduceMotion ? undefined : highlightItem}
            className="mir-amr-hero-highlight flex items-center gap-2 rounded-xl border border-onSurface/9 bg-graphite/55 px-4 py-3 text-sm text-frost/90 shadow-glass backdrop-blur-md sm:max-w-sm sm:text-[0.9375rem]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent-glow">
              <ChevronRight className="h-4 w-4" aria-hidden />
            </span>
            <span className="leading-snug">{line[L]}</span>
          </motion.li>
        ))}
      </motion.ul>
    ) : null;

  const heroMarqueeBlock =
    stickyProcessNav && subheadMarquee && !reduceMotion ? (
      <div
        className="mt-10 overflow-x-clip overflow-hidden border-y border-onSurface/7 py-3 sm:mt-12"
        aria-hidden
      >
        <div className="flex w-max animate-collab-marquee">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              className="flex shrink-0 items-center gap-10 px-6 sm:gap-14"
            >
              {Array.from({ length: 8 }).map((_, i) => (
                <span
                  key={`${dup}-${i}`}
                  className="inline-block h-1 w-14 rounded-full bg-steel/30 sm:w-20"
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    ) : null;

  return (
    <div ref={mainRef} className="relative flex-1">
      {!heroBanner &&
        (stickyProcessNav ? (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-1/2 top-0 h-[min(55vh,480px)] w-[min(94vw,760px)] -translate-x-1/2 rounded-full bg-gradient-to-b from-accent/18 via-accent/5 to-transparent blur-[110px]"
            style={{ y: heroBlurY, opacity: heroBlurOpacity }}
          />
        ) : (
          <div className="pointer-events-none absolute left-1/2 top-0 h-[min(50vh,380px)] w-[min(92vw,640px)] -translate-x-1/2 rounded-full bg-accent/[0.09] blur-[100px]" />
        ))}

      <div
        className={`pointer-events-none absolute inset-0 bg-grid-faint bg-grid ${heroBanner ? "opacity-[0.04]" : "opacity-[0.1]"}`}
      />

      {heroBanner ? (
        <section
          className={`relative z-[1] w-full overflow-hidden ${
            heroBannerSeamless ? "" : "border-b border-onSurface/8"
          }`}
        >
          <div className="absolute inset-0 bg-void" aria-hidden />
          {heroBanner}
          <div
            className={`mir-amr-hero-content relative z-10 mx-auto flex max-w-6xl flex-col px-3 pt-12 sm:px-4 sm:pt-16 lg:px-8 lg:pt-20 ${
              heroBannerSeamless ? "pb-16 sm:pb-20 lg:pb-24" : "pb-10 sm:pb-12"
            } ${
              heroBannerMinHeight
                ? ""
                : "min-h-[min(72dvh,680px)] sm:min-h-[min(68dvh,720px)]"
            }`}
            style={
              heroBannerMinHeight
                ? ({
                    "--hero-banner-min-h": heroBannerMinHeight,
                    "--hero-banner-min-h-sm": heroBannerMinHeightSm,
                  } as React.CSSProperties)
                : undefined
            }
            data-hero-banner-height={heroBannerMinHeight ? "" : undefined}
          >
            {heroContentSlot ? (
              <div className="relative z-10 w-full">
                {heroContentSlot}
              </div>
            ) : revealHeroCopyOnScroll ? (
              <>
                {afterHeroBeforeNav ? (
                  <div className="relative z-10">{afterHeroBeforeNav}</div>
                ) : null}
                <div
                  className="mt-8 grid transition-[grid-template-rows,opacity] duration-500 ease-out sm:mt-10"
                  style={{
                    gridTemplateRows: showHeroCopy ? "1fr" : "0fr",
                    opacity: showHeroCopy ? 1 : 0,
                  }}
                  aria-hidden={!showHeroCopy}
                >
                  <div className="min-h-0 overflow-hidden">
                    {heroIntroBlock}
                    {heroHighlightsBlock}
                    {heroMarqueeBlock}
                    {heroTrailing ? (
                      <div className="mt-8 sm:mt-10">{heroTrailing}</div>
                    ) : null}
                  </div>
                </div>
              </>
            ) : (
              <>
                {heroIntroBlock}
                {heroHighlightsBlock}
                {heroTrailing ? (
                  <div className="mt-8 sm:mt-10">{heroTrailing}</div>
                ) : null}
                {heroMarqueeBlock}
                {afterHeroBeforeNav ? (
                  <div className="relative z-10 mt-8 sm:mt-10">
                    {afterHeroBeforeNav}
                  </div>
                ) : null}
              </>
            )}
          </div>
        </section>
      ) : null}

      <div
        className={`relative z-[1] mx-auto ${maxW} px-3 pb-20 sm:px-4 sm:pb-24 lg:px-8 lg:pb-28 ${heroBanner ? "pt-0" : stickyProcessNav ? "pt-12 sm:pt-16 lg:pt-20" : "py-14 sm:py-20 lg:py-24"}`}
      >
        {!heroBanner &&
          (revealHeroCopyOnScroll ? (
            <>
              {afterHeroBeforeNav ? (
                <div className="relative z-10">{afterHeroBeforeNav}</div>
              ) : null}
              <div
                className="mt-8 grid transition-[grid-template-rows,opacity] duration-500 ease-out sm:mt-10"
                style={{
                  gridTemplateRows: showHeroCopy ? "1fr" : "0fr",
                  opacity: showHeroCopy ? 1 : 0,
                }}
                aria-hidden={!showHeroCopy}
              >
                <div className="min-h-0 overflow-hidden">
                  {heroIntroBlock}
                  {heroHighlightsBlock}
                  {heroMarqueeBlock}
                  {heroTrailing ? (
                    <div className="mt-8 sm:mt-10">{heroTrailing}</div>
                  ) : null}
                </div>
              </div>
            </>
          ) : (
            <>
              {heroIntroBlock}
              {heroHighlightsBlock}
              {heroTrailing ? (
                <div className="mt-8 sm:mt-10">{heroTrailing}</div>
              ) : null}
              {heroMarqueeBlock}
              {afterHeroBeforeNav ? (
                <div className="relative z-10 mt-8 sm:mt-10">
                  {afterHeroBeforeNav}
                </div>
              ) : null}
            </>
          ))}

        {showStickyBar && (
          <div
            className={`sticky top-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset))] z-40 mt-10 sm:mt-12 transition-[opacity,transform,margin] duration-400 ease-out ${
              showStickyNav
                ? "pointer-events-auto translate-y-0 opacity-100"
                : "pointer-events-none -translate-y-2 opacity-0 max-sm:mt-0 sm:mt-0"
            }`}
            aria-hidden={!showStickyNav}
          >
            <div
              className={`overflow-hidden transition-[max-height] duration-500 ease-out ${
                showStickyNav
                  ? stickyNavAccessory
                    ? "max-h-[360px]"
                    : "max-h-[280px]"
                  : "max-h-0"
              }`}
            >
              <div className="rounded-2xl border border-onSurface/8 bg-void/75 px-3 py-2 shadow-glass backdrop-blur-2xl sm:px-4 sm:py-3">
                <div
                  className="h-1 w-full overflow-hidden rounded-full bg-onSurface/10"
                  aria-hidden
                >
                  <motion.div
                    className="h-full w-full origin-left rounded-full bg-gradient-to-r from-accent via-accent-glow to-accent/50"
                    style={{ scaleX: smoothProgress }}
                  />
                </div>
                {(showStickyAnchors || stickyNavAccessory) && (
                <div className={`flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3 ${showStickyAnchors || stickyNavAccessory ? "mt-3" : ""}`}>
                  {showStickyAnchors ? (
                  <nav
                    className="hidden min-w-0 flex-1 flex-wrap items-center gap-2 sm:flex"
                    aria-label={
                      L === "es" ? "Secciones de la página" : "Page sections"
                    }
                  >
                    {preProcessAnchors.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => scrollToProcess(a.id)}
                        className={navButtonClass(activeNavId === a.id)}
                        title={a.label[L]}
                        tabIndex={showStickyNav ? undefined : -1}
                      >
                        {a.label[L]}
                      </button>
                    ))}
                    {preProcessAnchors.length > 0 && processCells.length > 0 ? (
                      <span
                        key="nav-divider-pre-process"
                        className="hidden h-5 w-px shrink-0 bg-onSurface/12 sm:block"
                        aria-hidden
                      />
                    ) : null}
                    {processCells.map((cell) => (
                      <button
                        key={cell.id}
                        type="button"
                        onClick={() => scrollToProcess(cell.id)}
                        className={navButtonClass(activeNavId === cell.id)}
                        title={cell.title[L]}
                        tabIndex={showStickyNav ? undefined : -1}
                      >
                        {cell.title[L]}
                      </button>
                    ))}
                    {postProcessAnchors.length > 0 &&
                    (preProcessAnchors.length > 0 || processCells.length > 0) ? (
                      <span
                        key="nav-divider-process-post"
                        className="hidden h-5 w-px shrink-0 bg-onSurface/12 sm:block"
                        aria-hidden
                      />
                    ) : null}
                    {postProcessAnchors.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => scrollToProcess(a.id)}
                        className={navButtonClass(activeNavId === a.id)}
                        title={a.label[L]}
                        tabIndex={showStickyNav ? undefined : -1}
                      >
                        {a.label[L]}
                      </button>
                    ))}
                  </nav>
                  ) : null}
                  {stickyNavAccessory ? (
                    <div
                      className={
                        showStickyAnchors
                          ? "min-w-0"
                          : "min-w-0 w-full sm:ml-auto sm:max-w-md"
                      }
                    >
                      {stickyNavAccessory}
                    </div>
                  ) : null}
                </div>
                )}
              </div>
            </div>
          </div>
        )}

        {betweenNavAndGrid}

        {!stickyProcessNav && (
          <motion.div
            initial={reduceMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="mt-4 inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-steel/70"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-accent" />
          </motion.div>
        )}

        {stickyProcessNav && cells.length > 0 && !processGridSlot && (
          <motion.h2
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, ease: easOut }}
            className="mt-12 font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-accent-glow sm:mt-14"
          >
            {sectionLabel[L]}
          </motion.h2>
        )}

        {processGridSlot
          ? processGridSlot
          : cells.length > 0 && (
              <div
                className={
                  stickyProcessNav
                    ? "mt-5 grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-4 md:auto-rows-[minmax(120px,auto)]"
                    : "mt-10 grid grid-cols-1 gap-3 sm:mt-12 sm:gap-4 md:grid-cols-4 md:auto-rows-[minmax(120px,auto)]"
                }
              >
                {cells.map((cell, i) => (
                  <BentoCard
                    key={cell.id}
                    cell={cell}
                    locale={L}
                    index={i}
                    cardHeadingLevel={cardHeadingLevel}
                    anchorId={
                      stickyProcessNav && !cell.isCta ? cell.id : undefined
                    }
                    scrollMarginClass={
                      stickyProcessNav && !cell.isCta
                        ? "scroll-mt-[var(--site-sticky-anchor-offset)]"
                        : undefined
                    }
                  />
                ))}
              </div>
            )}

        {afterBentoGrid}

        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.08 }}
          className="mt-14"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm font-medium text-steel transition hover:text-accent-glow"
          >
            ← {L === "es" ? "Inicio" : "Home"}
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
