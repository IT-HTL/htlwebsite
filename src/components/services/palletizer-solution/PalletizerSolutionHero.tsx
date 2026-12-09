"use client";

/**
 * Hero cinematográfico — `/soluciones/paletizadores`.
 */

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowUpRight,
  Clock3,
  LayoutGrid,
  Scale,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import { useRef } from "react";

import { HeroBackgroundVideo } from "@/components/home/HeroBackgroundVideo";
import {
  ghostBtnClass,
  gridLinesClass,
  primaryBtnClass,
} from "@/components/services/palletizer-solution/ui";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";
import {
  PALLETIZER_CONFIGURATOR_HREF,
  palletizerSolution,
} from "@/data/palletizer-solution-content";
import {
  PALLETIZER_EVALUATION_HREF,
  scrollToPalletizerConfigurator,
  scrollToPalletizerEvaluation,
} from "@/lib/palletizer-scroll";

const STAT_ICONS: Record<string, LucideIcon> = {
  grid: LayoutGrid,
  scale: Scale,
  clock: Clock3,
};

export function PalletizerSolutionHero() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const L = locale === "es" ? "es" : "en";
  const t = palletizerSolution.hero;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const contentOpacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const mediaY = useTransform(scrollYProgress, [0, 1], [0, 48]);

  return (
    <section
      ref={sectionRef}
      className={`relative overflow-hidden border-b border-[rgb(var(--on-surface-rgb)/0.08)] bg-void pt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+1.25rem)] pb-16 sm:pb-20 ${gridLinesClass}`}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        aria-hidden
      >
        <HeroBackgroundVideo containerRef={sectionRef} variant="fill" />
        <div className="absolute inset-0 bg-gradient-to-r from-void via-void/92 to-void/55" />
        <div className="absolute inset-0 bg-gradient-to-t from-void via-transparent to-void/60" />
      </div>

      <motion.div
        className="pointer-events-none absolute -left-10 top-24 h-px w-40 bg-gradient-to-r from-accent to-transparent sm:w-56"
        initial={reduceMotion ? false : { scaleX: 0, originX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.8, delay: 0.2 }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute right-[18%] top-0 size-[28rem] rounded-full bg-accent/10 blur-3xl"
        aria-hidden
      />

      <motion.div
        style={{ opacity: reduceMotion ? 1 : contentOpacity }}
        className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      >
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-7 lg:col-span-6 xl:col-span-7">
            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="inline-flex items-center gap-2 rounded-md border border-accent/25 bg-accent/10 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-accent"
            >
              <span className="size-1.5 animate-pulse rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" />
              {t.kicker[L]}
            </motion.div>

            <motion.h1
              initial={reduceMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.06 }}
              className="max-w-2xl font-display text-[clamp(2rem,5vw,3.35rem)] font-extrabold leading-[1.08] tracking-tight text-heading"
            >
              {t.title[L]}
            </motion.h1>

            <motion.p
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.12 }}
              className="max-w-xl text-[0.95rem] leading-relaxed text-muted sm:text-base"
            >
              {t.subtitle[L]}
            </motion.p>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="flex flex-col gap-3 sm:flex-row sm:flex-wrap"
            >
              <a
                href={PALLETIZER_CONFIGURATOR_HREF}
                onClick={scrollToPalletizerConfigurator}
                className={primaryBtnClass}
              >
                {t.ctaPrimary[L]}
                <ArrowUpRight className="size-3.5" />
              </a>
              <a
                href={PALLETIZER_EVALUATION_HREF}
                onClick={scrollToPalletizerEvaluation}
                className={ghostBtnClass}
              >
                {t.ctaSecondary[L]}
                <ArrowUpRight className="size-3.5" />
              </a>
            </motion.div>

            <motion.div
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.26 }}
              className="grid grid-cols-1 gap-4 border-t border-[rgb(var(--on-surface-rgb)/0.12)] pt-7 sm:grid-cols-3"
            >
              {t.stats.map((stat, i) => {
                const Icon = STAT_ICONS[stat.icon] ?? LayoutGrid;
                return (
                  <motion.div
                    key={stat.id}
                    initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 + i * 0.06 }}
                    className="flex items-center gap-3"
                  >
                    <div className="flex size-11 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent">
                      <Icon className="size-5" strokeWidth={1.75} />
                    </div>
                    <div>
                      <p className="text-base font-bold leading-tight text-heading">
                        {stat.value[L]}
                      </p>
                      <p className="text-[11px] leading-tight text-muted">
                        {stat.label[L]}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          </div>

          <motion.div
            style={{ y: reduceMotion ? 0 : mediaY }}
            initial={reduceMotion ? false : { opacity: 0, x: 28 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="relative lg:col-span-6 xl:col-span-5"
          >
            <div className="absolute -inset-4 rounded-[1.5rem] bg-accent/10 blur-2xl" aria-hidden />
            <div className="group relative overflow-hidden rounded-2xl border border-[rgb(var(--on-surface-rgb)/0.12)] bg-gradient-to-b from-[rgb(var(--on-surface-rgb)/0.1)] to-void/80 p-4 shadow-[0_24px_80px_rgb(0_0_0/0.35)] sm:p-5">
              <div className="mb-3 flex items-center justify-between border-b border-[rgb(var(--on-surface-rgb)/0.1)] pb-3">
                <div className="flex items-center gap-2">
                  <span className="size-2 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" />
                  <span className="text-xs font-bold uppercase tracking-wider text-heading">
                    {t.visualBadge[L]}
                  </span>
                </div>
                <span className="rounded-full border border-accent/30 bg-accent/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-accent">
                  {t.visualLabel[L]}
                </span>
              </div>
              <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[rgb(var(--on-surface-rgb)/0.1)] bg-void">
                <Image
                  src={palletizerLanding.media.system}
                  alt={t.visualBadge[L]}
                  fill
                  priority
                  className="object-contain object-center p-3 transition duration-700 group-hover:scale-[1.04]"
                  sizes="(max-width: 1024px) 100vw, 42vw"
                />
                <div className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-accent/15" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-void/50 to-transparent" />
              </div>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </section>
  );
}
