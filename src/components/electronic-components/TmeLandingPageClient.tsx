"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ClipboardCheck,
  Clock3,
  FileCheck2,
  FileText,
  Package,
  Plane,
  ShoppingCart,
  Truck,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

import { BentoPageSection } from "@/components/bento/BentoPageSection";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { TmeAllianceClosingCta } from "@/components/electronic-components/TmeAllianceClosingCta";
import { TmeManufacturerLinecard } from "@/components/electronic-components/TmeManufacturerLinecard";
import { TmeHeroVisual } from "@/components/electronic-components/TmeHeroVisual";
import { TmeLandingHero } from "@/components/electronic-components/TmeLandingHero";
import {
  TmeLandingQuickSearchResults,
  TmeLandingSearchProvider,
  TmeLandingStickySearch,
  useTmeLandingSearch,
} from "@/components/electronic-components/TmeLandingQuickSearch";
import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import { useRememberShopBrowse } from "@/hooks/use-remember-shop-browse";
import {
  tmeLandingCells,
  tmeLandingCopy,
  tmeLandingPaths,
} from "@/data/tme-landing-content";

const easOut = [0.22, 1, 0.36, 1] as const;

const sectionShell =
  "relative overflow-hidden rounded-3xl border border-onSurface/10 bg-gradient-to-br from-graphite/75 via-void/55 to-accent/[0.06] shadow-glass backdrop-blur-xl";

const sectionPad = "relative px-5 py-8 sm:px-8 sm:py-10 lg:px-10 lg:py-12";

const eyebrowPill =
  "inline-flex items-center gap-2 rounded-full border border-accent/30 bg-accent/10 px-3 py-1";

const DDP_STEP_ICONS: LucideIcon[] = [
  FileText,
  ShoppingCart,
  ClipboardCheck,
  Plane,
  Package,
  Truck,
  FileCheck2,
];


function SectionAtmosphere() {
  return (
    <>
      <div
        className="pointer-events-none absolute -left-20 top-0 h-64 w-64 rounded-full bg-accent/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-16 bottom-0 h-56 w-56 rounded-full bg-accent/[0.07] blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-accent/45 to-transparent"
        aria-hidden
      />
    </>
  );
}

function TmeLandingProcess() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const steps = tmeLandingCells;

  return (
    <motion.section
      aria-labelledby="tme-proceso-heading"
      initial={reduceMotion ? false : { opacity: 0, y: 24 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: easOut }}
      className="relative mt-14 scroll-mt-28 sm:mt-16"
    >
      <div className={sectionShell}>
        <SectionAtmosphere />
        <div className={sectionPad}>
          <div className="mx-auto max-w-3xl text-center">
            <div className={`${eyebrowPill} mx-auto`}>
              <Clock3 className="h-3.5 w-3.5 text-accent-glow" aria-hidden />
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-glow">
                {tmeLandingCopy.processEyebrow[L]}
              </p>
            </div>
            <h2
              id="tme-proceso-heading"
              className="mt-4 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl lg:text-[2.15rem] lg:leading-[1.15]"
            >
              {tmeLandingCopy.processTitle[L]}
            </h2>
            <p className="mt-2 font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-glow/90 sm:text-[11px]">
              {tmeLandingCopy.processSolutionLabel[L]}
            </p>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-steel sm:text-base">
              {tmeLandingCopy.processIntro[L]}
            </p>
          </div>

          {/* Stepper DDP: scroll horizontal en móvil, fila completa en desktop */}
          <div className="relative mt-10 sm:mt-12">
            <ol className="flex snap-x snap-mandatory gap-0 overflow-x-auto pb-3 [-ms-overflow-style:none] [scrollbar-width:none] lg:grid lg:grid-cols-7 lg:gap-0 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden">
              {steps.map((step, i) => {
                const Icon = DDP_STEP_ICONS[i] ?? FileText;
                const isLast = i === steps.length - 1;
                return (
                  <motion.li
                    key={step.id}
                    id={step.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 16 }}
                    whileInView={
                      reduceMotion ? undefined : { opacity: 1, y: 0 }
                    }
                    viewport={{ once: true, margin: "-40px" }}
                    transition={{
                      duration: 0.45,
                      ease: easOut,
                      delay: i * 0.05,
                    }}
                    className="relative flex w-[42%] min-w-[9.5rem] shrink-0 snap-center flex-col items-center px-2 text-center sm:w-[30%] sm:min-w-[10.5rem] lg:w-auto lg:min-w-0 lg:px-1.5"
                  >
                    {/* Dot superior (como el diagrama oficial) */}
                    <span
                      className="mb-3 h-2 w-2 rounded-full bg-accent shadow-glow-dot"
                      aria-hidden
                    />

                    {/* Icono circular + conector punteado */}
                    <div className="relative flex w-full items-center justify-center">
                      {!isLast ? (
                        <span
                          className="pointer-events-none absolute left-[calc(50%+1.75rem)] right-[-50%] top-1/2 hidden h-px -translate-y-1/2 border-t border-dashed border-accent/45 lg:block"
                          aria-hidden
                        />
                      ) : null}
                      {!isLast ? (
                        <span
                          className="pointer-events-none absolute left-[calc(50%+1.6rem)] top-1/2 h-px w-[calc(100%-1.6rem)] -translate-y-1/2 border-t border-dashed border-accent/40 lg:hidden"
                          aria-hidden
                        />
                      ) : null}

                      <span className="relative z-[1] flex h-14 w-14 items-center justify-center rounded-full border-2 border-accent/45 bg-gradient-to-br from-accent/20 via-void to-graphite text-accent-glow shadow-[0_0_24px_rgb(var(--accent-rgb)/0.2)] sm:h-16 sm:w-16">
                        <Icon
                          className="h-6 w-6 sm:h-7 sm:w-7"
                          strokeWidth={1.75}
                          aria-hidden
                        />
                      </span>
                    </div>

                    <p className="mt-3 font-mono text-[9px] font-semibold uppercase tracking-[0.14em] text-accent-glow">
                      {String(i + 1).padStart(2, "0")}
                    </p>
                    <h3 className="mt-1.5 max-w-[11rem] font-display text-[13px] font-semibold leading-snug text-heading sm:text-sm">
                      {step.title[L]}
                    </h3>
                    <p className="mt-2 hidden max-w-[12rem] text-[11px] leading-relaxed text-steel lg:block">
                      {step.description[L]}
                    </p>
                  </motion.li>
                );
              })}
            </ol>

            <p className="mt-3 text-center font-mono text-[10px] text-steel/80 lg:hidden">
              {L === "es"
                ? "Desliza para ver las 7 etapas →"
                : "Swipe to see all 7 stages →"}
            </p>
          </div>
        </div>
      </div>
    </motion.section>
  );
}

const BANNER_FACT_ICONS: LucideIcon[] = [FileText, ClipboardCheck, Plane];

function TmeLandingBanner() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <motion.section
      id="tme-vision"
      aria-labelledby="tme-vision-heading"
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: easOut }}
      className="relative mt-14 scroll-mt-28 sm:mt-16"
    >
      <div className="relative overflow-hidden rounded-3xl border border-onSurface/10 bg-graphite shadow-glass">
        <div className={sectionPad}>
          <div className="mx-auto max-w-3xl text-center">
            <div className={`${eyebrowPill} mx-auto`}>
              <ClipboardCheck className="h-3.5 w-3.5 text-accent-glow" aria-hidden />
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-glow">
                HTL × TME
              </p>
            </div>
            <h2
              id="tme-vision-heading"
              className="mt-4 text-balance font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl lg:text-[2.15rem] lg:leading-[1.15]"
            >
              {tmeLandingCopy.bannerHeadline[L]}
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-steel sm:text-base">
              {tmeLandingCopy.bannerBody[L]}
            </p>
          </div>

          <div
            className="mx-auto mt-8 flex max-w-lg items-center justify-center sm:mt-10"
            role="img"
            aria-label={tmeLandingCopy.bannerAllianceLabel[L]}
          >
            <div className="flex h-16 w-[7.25rem] items-center justify-center rounded-2xl border border-onSurface/10 bg-white px-3 shadow-[0_10px_28px_rgba(15,21,32,0.06)] sm:h-[4.5rem] sm:w-36">
              <BrandLogo className="h-9 w-auto max-w-full object-contain sm:h-10" />
            </div>
            <div className="flex w-12 items-center sm:w-16" aria-hidden>
              <span className="h-px flex-1 border-t border-dashed border-onSurface/30" />
              <span className="px-1.5 font-display text-sm font-semibold tracking-[0.14em] text-steel/55">
                ×
              </span>
              <span className="h-px flex-1 border-t border-dashed border-onSurface/30" />
            </div>
            <div className="flex h-16 w-[7.25rem] items-center justify-center rounded-2xl border border-onSurface/10 bg-white px-3 shadow-[0_10px_28px_rgba(15,21,32,0.06)] sm:h-[4.5rem] sm:w-36">
              <Image
                src={tmeLandingPaths.brandLogo}
                alt="TME"
                width={220}
                height={80}
                unoptimized
                className="h-8 w-auto max-w-full object-contain sm:h-9"
              />
            </div>
          </div>
          <p className="mt-3 text-center text-xs font-medium tracking-wide text-steel sm:text-[13px]">
            HTL Electronics · TME
          </p>

          <ul className="mt-8 grid grid-cols-1 gap-3 sm:mt-10 md:grid-cols-3 md:gap-4">
            {tmeLandingCopy.bannerFacts.map((fact, index) => {
              const Icon = BANNER_FACT_ICONS[index] ?? FileText;
              return (
                <li
                  key={fact.index}
                  className="flex min-w-0 items-start gap-3.5 rounded-2xl border border-onSurface/10 bg-white p-4 shadow-[0_10px_28px_rgba(15,21,32,0.05)] sm:p-5 md:flex-col md:gap-4"
                >
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent text-void">
                    <Icon className="h-5 w-5" strokeWidth={1.75} aria-hidden />
                  </span>
                  <div className="min-w-0">
                    <p className="font-display text-base font-semibold tracking-tight text-heading sm:text-lg">
                      {fact.title[L]}
                    </p>
                    <p className="mt-1.5 text-sm leading-relaxed text-steel">
                      {fact.detail[L]}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="mt-12 sm:mt-14">
        <TmeManufacturerLinecard />
      </div>
    </motion.section>
  );
}

const TME_HERO_MIN_HEIGHT = "min(72dvh, 640px)";
const TME_HERO_MIN_HEIGHT_SM = "min(68dvh, 700px)";

export function TmeLandingPageClient() {
  useRememberShopBrowse({
    href: "/electronic-components/tme",
    kind: "tme-landing",
    labelEs: "landing TME",
    labelEn: "TME landing",
  });

  return (
    <div className="tme-accent-scope min-w-0 flex-1">
      <TmeLandingSearchProvider>
        <TmeLandingBody />
      </TmeLandingSearchProvider>
    </div>
  );
}

function TmeLandingBody() {
  const { searchPinned } = useTmeLandingSearch();

  return (
    <BentoPageSection
      heroBanner={<TmeHeroVisual variant="landing" />}
      heroBannerMinHeight={TME_HERO_MIN_HEIGHT}
      heroBannerMinHeightSm={TME_HERO_MIN_HEIGHT_SM}
      heroBannerSeamless
      eyebrow={tmeLandingCopy.eyebrow}
      headline={tmeLandingCopy.headline}
      subhead={tmeLandingCopy.subhead}
      intro={tmeLandingCopy.intro}
      cells={[]}
      stickyProcessNav
      stickyProgressOnly
      forceStickyNav={searchPinned}
      processesSectionLabel={tmeLandingCopy.processTitle}
      revealStickyNavOnScroll
      heroContentSlot={<TmeLandingHero />}
      stickyNavAccessory={
        searchPinned ? <TmeLandingStickySearch /> : undefined
      }
      betweenNavAndGrid={
        <div className="space-y-12 sm:space-y-14">
          <TmeLandingQuickSearchResults />
          <TmeLandingProcess />
        </div>
      }
      afterBentoGrid={
        <>
          <TmeLandingBanner />
          <TmeAllianceClosingCta primaryHref={tmeLandingPaths.catalog} />
        </>
      }
    />
  );
}
