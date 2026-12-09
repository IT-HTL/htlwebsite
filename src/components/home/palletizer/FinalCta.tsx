"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";
import {
  PALLETIZER_EVALUATION_HREF,
  scrollToPalletizerEvaluation,
} from "@/lib/palletizer-scroll";

export function FinalCta() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = palletizerLanding.finalCta;
  const contactHref = L === "es" ? "/contacto" : "/en/contact";

  const titleLines =
    L === "es"
      ? ["Envíenos una caja.", "Nosotros diseñamos el resto del final de línea."]
      : ["Send us one box.", "We will design the rest of the end-of-line."];

  return (
    <section className="relative overflow-hidden px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-0 bg-gradient-to-r from-[#4a0d10] via-[#C41E24] to-[#4a0d10]" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="relative h-full w-full max-w-[1100px]">
            <Image
              src={palletizerLanding.media.system}
              alt=""
              fill
              className="object-contain object-center opacity-[0.62] mix-blend-soft-light contrast-[1.06] brightness-[0.95]"
              sizes="(max-width: 640px) 100vw, (max-width: 1280px) 80vw, 1100px"
              priority={false}
            />
          </div>
        </div>
        <div className="absolute inset-y-0 left-0 w-[55%] bg-gradient-to-r from-[#4a0d10]/95 via-[#4a0d10]/50 to-transparent sm:w-[38%] sm:from-[#4a0d10]/90 sm:via-[#4a0d10]/35" />
        <div className="absolute inset-y-0 right-0 w-[30%] bg-gradient-to-l from-[#4a0d10]/85 via-[#4a0d10]/30 to-transparent sm:w-[24%] sm:from-[#4a0d10]/80 sm:via-[#4a0d10]/25" />
      </div>

      <motion.div
        className="relative mx-auto flex min-w-0 max-w-[1440px] flex-col items-start gap-6 sm:gap-8 lg:flex-row lg:items-center lg:justify-between lg:gap-16"
        initial={reduce ? false : { opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.45 }}
      >
        <h2 className="text-keep-white max-w-xl font-display text-[clamp(1.55rem,2.8vw,2.55rem)] font-bold leading-[1.15] text-white">
          {titleLines.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h2>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-[260px]">
          <a
            href={PALLETIZER_EVALUATION_HREF}
            onClick={scrollToPalletizerEvaluation}
            className="inline-flex min-h-12 w-full touch-manipulation items-center justify-center rounded-[6px] bg-white px-7 py-3 text-sm font-bold text-[#1a1a1a] transition hover:bg-[#f3f3f3] sm:w-auto"
          >
            {t.primary[L]} →
          </a>
          <Link
            href={contactHref}
            className="text-keep-white inline-flex min-h-12 w-full touch-manipulation items-center justify-center rounded-[6px] border border-white bg-transparent px-7 py-3 text-sm font-semibold text-white transition hover:bg-white/10 sm:w-auto"
          >
            {t.secondary[L]} →
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
