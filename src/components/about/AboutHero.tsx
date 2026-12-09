"use client";

import { motion, useReducedMotion } from "framer-motion";

import { aboutEase } from "@/components/about/about-ui";
import { useLanguage } from "@/contexts/language-context";
import { aboutCopy } from "@/data/about-content";

export function AboutHero() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = aboutCopy.hero;

  return (
    <section className="relative flex min-h-[min(72dvh,640px)] flex-col justify-end overflow-hidden pb-12 pt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+1.25rem)] sm:min-h-[min(80dvh,720px)] sm:pb-16 sm:pt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+1.75rem)]">
      <div className="pointer-events-none absolute inset-0 bg-[#0a0a0a]" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent lg:via-[#0a0a0a]/55"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0a0a0a]/95 via-transparent to-[#0a0a0a]/35"
        aria-hidden
      />

      <motion.div
        className="relative z-10 mx-auto grid w-full min-w-0 max-w-[1440px] items-end gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-12 lg:px-8"
        initial={reduce ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: aboutEase }}
      >
        <div className="min-w-0 max-w-2xl lg:max-w-none">
          <p className="text-[13px] font-bold uppercase tracking-[0.14em] text-[#F04A50] sm:text-[14px] [text-shadow:0_0_20px_rgba(240,74,80,0.4),0_1px_3px_rgba(0,0,0,0.45)]">
            {t.kicker[L]}
          </p>

          <h1 className="text-keep-white mt-4 font-display text-[clamp(2rem,4.5vw,3.5rem)] font-bold leading-[1.1] tracking-tight text-white">
            {t.title[L]}
          </h1>

          <p className="text-keep-white mt-5 text-[0.95rem] leading-relaxed text-white/85 sm:text-[15px]">
            {t.intro[L]}
          </p>

          <p className="text-keep-white mt-6 border-l-2 border-[#C41E24] pl-4 text-sm leading-relaxed text-white/75 sm:text-[15px]">
            {t.tagline[L]}
          </p>
        </div>

        {/* Slot para visual (sin texto placeholder) */}
        <div
          className="hidden min-h-[280px] rounded-[8px] lg:block xl:min-h-[320px]"
          aria-hidden
        />
      </motion.div>
    </section>
  );
}
