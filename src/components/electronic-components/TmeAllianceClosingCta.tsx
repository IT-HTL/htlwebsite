/**
 * CTA de cierre compartido (landing TME + ficha de producto).
 */

"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import { tmeLandingCopy, tmeLandingPaths } from "@/data/tme-landing-content";
import { SITE_LOGO_HIRES_SRC } from "@/lib/constants";

const easOut = [0.22, 1, 0.36, 1] as const;

function TmeAllianceWatermarkField() {
  const marks = [SITE_LOGO_HIRES_SRC, tmeLandingPaths.brandLogo];
  return (
    <div className="absolute inset-0 grid grid-cols-4 justify-items-center gap-x-8 gap-y-6 px-6 py-5 opacity-[0.55] sm:grid-cols-6 sm:gap-x-10 sm:gap-y-7 lg:grid-cols-8">
      {Array.from({ length: 32 }, (_, index) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={index}
          src={marks[index % 2]!}
          alt=""
          className="h-9 w-auto object-contain brightness-[0.22] contrast-125 sm:h-11"
        />
      ))}
    </div>
  );
}

type Props = {
  /** Destino del CTA primario (por defecto: búsqueda del landing). */
  primaryHref?: string;
  className?: string;
};

export function TmeAllianceClosingCta({
  primaryHref = `${tmeLandingPaths.page}#tme-busqueda-rapida`,
  className = "",
}: Props) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <motion.section
      id="tme-catalogo"
      aria-labelledby="tme-closing-heading"
      initial={reduceMotion ? false : { opacity: 0, y: 18 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.55, ease: easOut }}
      className={`relative left-1/2 mt-14 w-screen max-w-[100vw] -translate-x-1/2 scroll-mt-28 sm:mt-16 ${className}`}
    >
      <div className="relative overflow-hidden px-4 py-12 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute inset-0 bg-gradient-to-r from-[#00102a] via-[#003a86] to-[#00102a]" />
          <TmeAllianceWatermarkField />
          <div className="absolute inset-0 bg-[#000814]/20" />
          <div className="absolute inset-y-0 left-0 w-[42%] bg-gradient-to-r from-[#00102a]/85 via-[#00102a]/30 to-transparent sm:w-[30%]" />
          <div className="absolute inset-y-0 right-0 w-[28%] bg-gradient-to-l from-[#00102a]/75 via-[#00102a]/22 to-transparent sm:w-[20%]" />
        </div>

        <motion.div
          className="relative mx-auto flex min-w-0 max-w-6xl flex-col items-start gap-6 sm:gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16"
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45, ease: easOut }}
        >
          <div className="max-w-xl">
            <h2
              id="tme-closing-heading"
              className="text-keep-white font-display text-[clamp(1.45rem,2.6vw,2.2rem)] font-bold leading-[1.15] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]"
            >
              {tmeLandingCopy.closingTitle[L]}
            </h2>
            <p className="text-keep-white mt-3 text-sm leading-relaxed text-white/85 sm:text-[15px]">
              {tmeLandingCopy.closingBody[L]}
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-[260px]">
            <Link
              href={primaryHref}
              className="inline-flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-[6px] bg-white px-7 py-3 text-sm font-bold text-[#1a1a1a] shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition duration-300 hover:bg-[#f3f3f3] sm:w-auto"
            >
              {tmeLandingCopy.processCtaSearch[L]}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
            <Link
              href={tmeLandingPaths.catalog}
              className="text-keep-white inline-flex min-h-12 w-full touch-manipulation items-center justify-center gap-2 rounded-[6px] border border-white/90 bg-black/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-[2px] transition duration-300 hover:bg-white/12 sm:w-auto"
            >
              {tmeLandingCopy.ctaPrimary[L]}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
