"use client";

/**
 * Hero: video full-bleed (mismo HERO_VIDEO).
 * `text-keep-white` evita que el tema claro fuerce el H1 a color oscuro.
 */

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";

import { HeroBackgroundVideo } from "@/components/home/HeroBackgroundVideo";
import { HeroPartnersInsignia } from "@/components/home/HeroPartnersInsignia";
import { IconHeroHint } from "@/components/home/palletizer/icons";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";
import {
  PALLETIZER_EVALUATION_HREF,
  scrollToPalletizerEvaluation,
} from "@/lib/palletizer-scroll";

export function HeroSection() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const contentOpacity = useTransform(scrollYProgress, [0, 0.55], [1, 0]);

  const t = palletizerLanding.hero;
  const L = locale === "es" ? "es" : "en";

  return (
    <section
      ref={sectionRef}
      className="palletizer-hero relative flex min-h-[min(92dvh,860px)] flex-col justify-end overflow-hidden pb-10 pt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+0.75rem)] sm:min-h-[min(100dvh,100svh,920px)] sm:pb-20 sm:pt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+1.25rem)]"
    >
      <div className="pointer-events-none absolute inset-0 bg-[#0a0a0a]" aria-hidden />

      <HeroBackgroundVideo containerRef={sectionRef} variant="fill" />

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent lg:via-[#0a0a0a]/60" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/95 via-transparent to-[#0a0a0a]/40" />

      <div className="pointer-events-none absolute inset-x-0 z-20 flex justify-center px-4 md:hidden bottom-[clamp(21rem,54vh,30rem)]">
        <HeroPartnersInsignia variant="mobile" />
      </div>

      <motion.div
        style={{ opacity: reduceMotion ? 1 : contentOpacity }}
        className="relative z-10 mx-auto w-full min-w-0 max-w-[1440px] px-4 sm:px-6 lg:px-8"
      >
        <div className="min-w-0">
          <p className="text-[12px] font-bold uppercase tracking-[0.12em] text-[#F04A50] sm:text-[14px] md:text-[15px] sm:tracking-[0.14em] [text-shadow:0_0_20px_rgba(240,74,80,0.4),0_1px_3px_rgba(0,0,0,0.45)]">
            {t.kicker[L]}
          </p>

          <div className="mt-3 flex flex-col gap-4 sm:mt-5 md:flex-row md:items-center md:justify-between md:gap-6 lg:gap-10 xl:gap-12">
            <h1 className="text-keep-white min-w-0 max-w-2xl flex-1 font-display text-[clamp(1.75rem,5.5vw,3.75rem)] font-bold leading-[1.1] tracking-tight text-white sm:leading-[1.08] lg:max-w-[36rem]">
              {t.title[L]}
            </h1>
            <HeroPartnersInsignia variant="desktop" />
          </div>

          <div className="min-w-0 max-w-2xl lg:max-w-[36rem]">
          <p className="text-keep-white mt-5 max-w-lg text-[0.95rem] leading-relaxed text-white/85 sm:mt-6 sm:text-[15px]">
            {t.subtitle[L]}
          </p>

          <div className="mt-7 flex w-full flex-col gap-3 sm:mt-9 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <a
              href={PALLETIZER_EVALUATION_HREF}
              onClick={scrollToPalletizerEvaluation}
              className="text-keep-white inline-flex min-h-[48px] w-full touch-manipulation items-center justify-center rounded-[6px] bg-[#C41E24] px-6 text-sm font-bold text-white transition hover:bg-[#a8191e] sm:w-auto"
            >
              {t.ctaPrimary[L]} →
            </a>
            <a
              href={PALLETIZER_EVALUATION_HREF}
              onClick={scrollToPalletizerEvaluation}
              className="text-keep-white inline-flex min-h-[48px] w-full touch-manipulation items-center justify-center rounded-[6px] border border-white/80 bg-transparent px-6 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
            >
              {t.ctaSecondary[L]} →
            </a>
          </div>

          <p className="text-keep-white mt-5 flex items-start gap-2.5 text-xs leading-relaxed text-white/70 sm:items-center sm:text-[13px]">
            <IconHeroHint size={22} color="#ffffff" className="mt-0.5 shrink-0 sm:mt-0" />
            {t.microcopy[L]}
          </p>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
