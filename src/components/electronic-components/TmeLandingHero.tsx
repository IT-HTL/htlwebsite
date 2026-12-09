"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import { tmeLandingCopy, tmeLandingPaths } from "@/data/tme-landing-content";

const easOut = [0.22, 1, 0.36, 1] as const;

function MobileAllianceLockup({ locale }: { locale: Locale }) {
  return (
    <div
      className="flex items-center gap-3 lg:hidden"
      role="img"
      aria-label={tmeLandingCopy.bannerAllianceLabel[locale]}
    >
      <div className="relative h-9 w-[5.25rem]">
        <Image
          src={tmeLandingPaths.htlAllianceLogo}
          alt="HTL Electronics"
          width={220}
          height={233}
          priority
          unoptimized
          className="h-full w-auto max-w-full object-contain"
        />
      </div>
      <span className="font-display text-sm font-semibold tracking-[0.18em] text-white/50">
        ×
      </span>
      <div className="h-9 w-[5.25rem]">
        <Image
          src={tmeLandingPaths.heroImage}
          alt="TME"
          width={640}
          height={320}
          priority
          unoptimized
          className="h-full w-auto max-w-full object-contain"
        />
      </div>
    </div>
  );
}

export function TmeLandingHero() {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: easOut }}
      className="tme-landing-hero relative z-10 w-full max-w-xl lg:max-w-[34rem]"
    >
      <MobileAllianceLockup locale={L} />

      <p className="mt-5 font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8ec4ff] sm:text-[11px] lg:mt-0">
        {tmeLandingCopy.eyebrow[L]}
      </p>
      <h1 className="text-keep-white mt-3 font-display text-[1.85rem] font-semibold leading-[1.12] tracking-tight text-white sm:text-4xl md:text-[2.65rem] md:leading-[1.1]">
        {tmeLandingCopy.headline[L]}
      </h1>
      <p className="text-keep-white mt-4 max-w-md text-[15px] leading-relaxed text-white/72 sm:text-base">
        {tmeLandingCopy.subhead[L]}
      </p>

      <div className="mt-7 sm:mt-8">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#8ec4ff] sm:text-xs">
          {tmeLandingCopy.heroValueEyebrow[L]}
        </p>
        <h2 className="text-keep-white mt-2.5 font-display text-xl font-semibold leading-snug tracking-tight text-white sm:text-2xl">
          {tmeLandingCopy.heroValueTitle[L]}
        </h2>
        <p className="text-keep-white mt-3 max-w-md text-[14px] leading-relaxed text-white/65 sm:text-[15px]">
          {tmeLandingCopy.heroValueBody[L]}
        </p>
      </div>

      <ul className="mt-5 flex flex-wrap gap-2">
        {tmeLandingCopy.highlights.map((line) => (
          <li
            key={line.es}
            className="text-keep-white inline-flex items-center rounded-full border border-white/14 bg-white/[0.07] px-3 py-1.5 text-[11px] font-medium uppercase tracking-[0.06em] text-white/80 backdrop-blur-sm sm:text-xs"
          >
            {line[L]}
          </li>
        ))}
      </ul>

      <Link
        href={`${tmeLandingPaths.page}#tme-vision`}
        className="group mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-accent/40 bg-accent px-5 py-3 text-center text-sm font-bold text-void shadow-accent-glow transition duration-300 hover:-translate-y-0.5 hover:bg-accent-glow sm:w-auto sm:min-w-[240px]"
      >
        {tmeLandingCopy.heroCatalogLink[L]}
        <ArrowRight
          className="h-4 w-4 transition group-hover:translate-x-0.5"
          aria-hidden
        />
      </Link>
    </motion.div>
  );
}
