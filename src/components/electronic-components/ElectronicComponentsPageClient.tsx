"use client";

import Link from "next/link";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { CheckCircle2, Package, Truck } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { ElectronicProcessTimeline } from "@/components/electronic-components/ElectronicProcessTimeline";
import { EcHeroVisual } from "@/components/electronic-components/EcHeroVisual";
import { LogoMarqueeStrip } from "@/components/electronic-components/LogoMarqueeStrip";
import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import {
  ecCtas,
  ecCustomerFiles,
  ecFocusBrandFiles,
  ecMarqueeTitles,
  ecPageChallenges,
  ecPageClosingCta,
  ecPageHero,
  ecPageHighlights,
  ecPagePaths,
  ecProcessSection,
  ecThirdPartyFiles,
} from "@/data/electronic-components-page-content";

/** Curva UX suavizada para entrada al scroll — coherente con línea del tiempo EC. */
const easScroll = [0.16, 1, 0.3, 1] as const;

const viewportSection = {
  once: false,
  margin: "-14% 0px -22% 0px",
  amount: 0.22,
} as const;

const EC_PAGE_ANCHOR_IDS = [
  "ec-beneficios",
  "ec-retos",
  "ec-proceso",
  "ec-marcas",
  "ec-contacto",
] as const;

type EcPageAnchorId = (typeof EC_PAGE_ANCHOR_IDS)[number];

const EC_ANCHOR_LABELS: Record<
  EcPageAnchorId,
  Record<Locale, string>
> = {
  "ec-beneficios": {
    es: "Qué obtienes",
    en: "What you receive",
  },
  "ec-retos": {
    es: "Retos frecuentes",
    en: "Common hurdles",
  },
  "ec-proceso": {
    es: "Proceso",
    en: "Our process",
  },
  "ec-marcas": {
    es: "Marcas y socios",
    en: "Brands & partners",
  },
  "ec-contacto": {
    es: "Contacto",
    en: "Contact",
  },
};

const heroIcons = [Package, Truck, CheckCircle2] as const;

export function ElectronicComponentsPageClient() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const mainRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: mainRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: reduceMotion ? 400 : 80,
    damping: reduceMotion ? 100 : 28,
    restDelta: 0.001,
  });

  const [activeAnchor, setActiveAnchor] = useState<EcPageAnchorId>(
    EC_PAGE_ANCHOR_IDS[0],
  );

  useEffect(() => {
    const els = EC_PAGE_ANCHOR_IDS.map((id) =>
      document.getElementById(id),
    ).filter(Boolean) as HTMLElement[];
    if (els.length === 0) return;

    const obs = new IntersectionObserver(
      (entries) => {
        const intersecting = entries.filter((e) => e.isIntersecting);
        intersecting.sort(
          (a, b) => b.intersectionRatio - a.intersectionRatio,
        );
        const best = intersecting[0];
        const id = best?.target?.id as EcPageAnchorId | "";
        const allowed = new Set<string>(EC_PAGE_ANCHOR_IDS);
        if (id && allowed.has(id)) setActiveAnchor(id as EcPageAnchorId);
      },
      {
        rootMargin: "-42% 0px -42% 0px",
        threshold: [0, 0.2, 0.45, 0.65, 1],
      },
    );

    for (const el of els) obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const scrollToId = useCallback(
    (id: string) => {
      document.getElementById(id)?.scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "start",
      });
    },
    [reduceMotion],
  );

  return (
    <div ref={mainRef} className="relative min-w-0 flex-1">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -right-40 top-24 h-[22rem] w-[22rem] rounded-full bg-accent/[0.08] blur-[100px]" />
        <div className="absolute -left-36 top-[min(520px,75vh)] h-64 w-64 rounded-full bg-accent/[0.05] blur-[90px]" />
      </div>

      <div className="relative mx-auto min-w-0 max-w-6xl px-3 py-14 pb-16 sm:px-4 sm:py-20 sm:pb-20 md:py-24 md:pb-24 lg:pb-28">
        <motion.header
          initial={reduceMotion ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.58, ease: easScroll }}
          className="grid items-center gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-12"
        >
          <div className="max-w-3xl">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-glow sm:text-xs">
              {ecPageHero.eyebrow[L]}
            </p>
            <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl md:text-4xl lg:text-5xl">
              {ecPageHero.title[L]}
            </h1>
            <p className="mt-5 text-sm leading-relaxed text-steel sm:text-base md:text-[1.05rem] md:leading-relaxed">
              {ecPageHero.lead[L]}
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="inline-flex rounded-full border border-accent/35 bg-accent/[0.1] px-4 py-1.5 font-mono text-[10px] font-medium uppercase tracking-wider text-accent-glow backdrop-blur-sm sm:text-[11px] sm:tracking-[0.14em]">
                {ecPageHighlights.tagline[L]}
              </span>
            </div>
            <div className="mt-10 flex w-full max-w-xl flex-col gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-4">
              <Link
                href="/contacto"
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow sm:w-auto"
              >
                {ecCtas.contact[L]}
              </Link>
              <Link
                href={ecPagePaths.shopPlaceholder}
                className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-onSurface/15 bg-onSurface/5 px-6 py-3 text-sm font-semibold text-frost shadow-glass backdrop-blur-md transition-colors hover:border-accent/40 hover:bg-accent/10 hover:text-frost sm:w-auto"
              >
                {ecCtas.shop[L]}
              </Link>
            </div>
          </div>
          <EcHeroVisual className="justify-self-center lg:justify-self-end" />
        </motion.header>

        <div className="sticky top-[calc(env(safe-area-inset-top)+3.5rem)] z-30 mt-11 sm:top-16 sm:mt-12">
          <div className="rounded-2xl border border-onSurface/8 bg-void/75 px-3 py-3 shadow-glass backdrop-blur-2xl sm:px-4">
            <motion.div
              className="h-0.5 w-full origin-left rounded-full bg-gradient-to-r from-accent via-accent-glow to-accent/50"
              style={{ scaleX: smoothProgress }}
              aria-hidden
            />
            <nav
              className="mt-3 flex flex-wrap gap-2"
              aria-label={
                L === "es" ? "Secciones — componentes electrónicos" : "Sections — electronics"
              }
            >
              {EC_PAGE_ANCHOR_IDS.map((id) => {
                const active = activeAnchor === id;
                const label = EC_ANCHOR_LABELS[id][L];
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => scrollToId(id)}
                    className={`max-w-full truncate rounded-full px-3 py-1.5 text-xs font-semibold transition-all sm:max-w-none sm:text-sm ${
                      active
                        ? "bg-accent/20 text-accent-glow ring-1 ring-accent/40"
                        : "bg-onSurface/4 text-steel hover:bg-onSurface/8 hover:text-frost"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        <section
          id="ec-beneficios"
          className="mt-14 scroll-mt-36 sm:mt-16 md:scroll-mt-40"
          aria-labelledby="ec-beneficios-heading"
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportSection}
            transition={{ duration: 0.52, ease: easScroll }}
            className="max-w-3xl"
          >
            <h2
              id="ec-beneficios-heading"
              className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl"
            >
              {ecPageHighlights.buyTitle[L]}
            </h2>
          </motion.div>

          <ul className="mt-10 grid gap-4 md:grid-cols-3">
            {ecPageHighlights.benefits.map((b, i) => {
              const Icon = heroIcons[i % heroIcons.length];
              return (
                <motion.li
                  key={b[L]}
                  initial={reduceMotion ? false : { opacity: 0, y: 22 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={viewportSection}
                  transition={{
                    duration: 0.46,
                    delay: i * 0.065,
                    ease: easScroll,
                  }}
                  className="flex gap-4 rounded-2xl border border-onSurface/10 bg-graphite/40 p-5 shadow-glass backdrop-blur-xl sm:p-6"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/[0.08] text-accent-glow">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <p className="min-w-0 text-sm leading-relaxed text-frost sm:text-[0.9375rem]">
                    {b[L]}
                  </p>
                </motion.li>
              );
            })}
          </ul>
        </section>

        <section
          id="ec-retos"
          className="mt-16 scroll-mt-36 sm:mt-20 md:scroll-mt-40"
          aria-labelledby="ec-retos-heading"
        >
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportSection}
            transition={{ duration: 0.52, ease: easScroll }}
            className="max-w-3xl"
          >
            <h2
              id="ec-retos-heading"
              className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl"
            >
              {ecPageChallenges.title[L]}
            </h2>
          </motion.div>

          <div className="mt-10 grid gap-5 md:grid-cols-2">
            {ecPageChallenges.items.map((item, i) => (
              <motion.article
                key={item.q[L]}
                initial={reduceMotion ? false : { opacity: 0, y: 26 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={viewportSection}
                transition={{
                  duration: 0.5,
                  delay: i * 0.058,
                  ease: easScroll,
                }}
                className="rounded-2xl border border-onSurface/10 bg-graphite/35 p-6 shadow-glass backdrop-blur-xl sm:p-7"
              >
                <p className="font-display text-base font-semibold leading-snug text-heading sm:text-lg">
                  {item.q[L]}
                </p>
                <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">
                  {item.a[L]}
                </p>
              </motion.article>
            ))}
          </div>

          <motion.p
            initial={reduceMotion ? false : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={viewportSection}
            transition={{ duration: 0.46, delay: 0.08, ease: easScroll }}
            className="mt-10 max-w-3xl rounded-2xl border border-dashed border-accent/25 bg-accent/[0.06] px-5 py-4 text-sm leading-relaxed text-frost sm:px-6 sm:py-5 sm:text-base"
          >
            {ecPageChallenges.ctaLine[L]}
          </motion.p>
        </section>

        <div className="mt-20 space-y-20 sm:mt-24 sm:space-y-24">
          <ElectronicProcessTimeline
            locale={L}
            title={ecProcessSection.title}
            intro={ecProcessSection.intro}
            steps={ecProcessSection.steps}
          />

          <div
            id="ec-marcas"
            className="scroll-mt-[calc(env(safe-area-inset-bottom)+7.75rem)] space-y-14 sm:space-y-16 md:scroll-mt-40"
          >
            <h2 className="sr-only">
              {L === "es" ? "Marcas y socios" : "Brands & partners"}
            </h2>
            <LogoMarqueeStrip
              locale={L}
              title={ecMarqueeTitles.focus}
              basePath={ecPagePaths.focusBrands}
              items={ecFocusBrandFiles}
              speed="slow"
            />
            <LogoMarqueeStrip
              locale={L}
              title={ecMarqueeTitles.thirdParty}
              basePath={ecPagePaths.thirdParty}
              items={ecThirdPartyFiles}
              speed="mid"
            />
            <LogoMarqueeStrip
              locale={L}
              title={ecMarqueeTitles.customers}
              basePath={ecPagePaths.customers}
              items={ecCustomerFiles}
              speed="fast"
            />
          </div>
        </div>

        <motion.section
          id="ec-contacto"
          aria-labelledby="ec-contacto-heading"
          className="relative mt-20 scroll-mt-36 overflow-hidden rounded-2xl border border-accent/30 bg-gradient-to-br from-accent/[0.12] via-graphite/50 to-void/80 p-5 shadow-glass backdrop-blur-xl sm:mt-24 sm:p-8 md:scroll-mt-40 md:p-10"
          initial={reduceMotion ? false : { opacity: 0, y: 28, scale: 0.97 }}
          whileInView={
            reduceMotion ? undefined : { opacity: 1, y: 0, scale: 1 }
          }
          viewport={viewportSection}
          transition={{ duration: 0.62, ease: easScroll }}
        >
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-accent/20 blur-3xl" />
          <div className="relative">
            <h2
              id="ec-contacto-heading"
              className="font-display text-xl font-semibold text-heading sm:text-2xl"
            >
              {ecPageClosingCta.title[L]}
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-steel sm:text-base">
              {ecPageClosingCta.body[L]}
            </p>
            <div className="mt-8 flex flex-wrap gap-3 sm:gap-4">
              <Link
                href="/contacto"
                className="inline-flex rounded-full bg-accent px-7 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
              >
                {ecCtas.contact[L]}
              </Link>
              <Link
                href={ecPagePaths.shopPlaceholder}
                className="inline-flex items-center rounded-full border border-onSurface/15 bg-onSurface/8 px-7 py-3 text-sm font-semibold text-frost backdrop-blur-sm transition-colors hover:border-accent/40 hover:text-frost"
              >
                {ecCtas.shop[L]}
              </Link>
            </div>
          </div>
        </motion.section>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.08 }}
          className="mt-12 sm:mt-14"
        >
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-sm font-medium text-steel transition hover:text-accent-glow"
          >
            {ecCtas.home[L]}
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
