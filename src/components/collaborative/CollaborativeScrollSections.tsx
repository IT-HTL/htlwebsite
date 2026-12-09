"use client";

/**
 * Bloques extra de scroll para Collaborative Station: metodología, stack horizontal,
 * vitrina placeholder. IDs alineados con `collaborativePreAnchors` / `collaborativePostAnchors`.
 */

import { motion, useReducedMotion } from "framer-motion";
import { ImageIcon, Video } from "lucide-react";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import {
  collaborativeMethodology,
  collaborativeShowcasePlaceholders,
  collaborativeStackSection,
} from "@/data/collaborative-station-content";

const easOut = [0.22, 1, 0.36, 1] as const;

export function CollaborativeBeforeProcessGrid() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <div className="mt-14 space-y-16 sm:mt-16 sm:space-y-20">
      {/* Metodología */}
      <section
        id="colab-metodologia"
        className="scroll-mt-36 md:scroll-mt-40"
      >
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.5, ease: easOut }}
          className="max-w-3xl"
        >
          <h2 className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
            {collaborativeMethodology.title[L]}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">
            {collaborativeMethodology.intro[L]}
          </p>
        </motion.div>

        <div className="relative mt-10 md:mt-12">
          <div
            className="pointer-events-none absolute left-[1.15rem] top-2 bottom-8 w-px bg-gradient-to-b from-accent/50 via-onSurface/15 to-transparent md:left-5"
            aria-hidden
          />
          <ol className="space-y-10 sm:space-y-12 md:space-y-14">
            {collaborativeMethodology.steps.map((step, i) => (
              <motion.li
                key={step.title.es}
                initial={
                  reduceMotion
                    ? false
                    : { opacity: 0, x: i % 2 === 0 ? -24 : 24, y: 16 }
                }
                whileInView={
                  reduceMotion
                    ? undefined
                    : { opacity: 1, x: 0, y: 0 }
                }
                viewport={{ once: true, margin: "-50px" }}
                transition={{
                  duration: 0.55,
                  delay: i * 0.05,
                  ease: easOut,
                }}
                className="relative flex gap-5 pl-10 md:gap-8 md:pl-12"
              >
                <span className="absolute left-0 top-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-accent/45 bg-void text-xs font-bold text-accent-glow shadow-glow-dot md:left-0.5 md:top-0.5 md:h-10 md:w-10 md:text-sm">
                  {i + 1}
                </span>
                <div className="min-w-0 flex-1 rounded-2xl border border-onSurface/10 bg-graphite/35 p-5 shadow-glass backdrop-blur-xl sm:p-6 md:p-7">
                  <h3 className="font-display text-lg font-semibold text-heading sm:text-xl">
                    {step.title[L]}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-steel sm:text-base">
                    {step.body[L]}
                  </p>
                </div>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* Stack horizontal */}
      <section id="colab-stack" className="scroll-mt-36 md:scroll-mt-40">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.45, ease: easOut }}
          className="max-w-3xl"
        >
          <h2 className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
            {collaborativeStackSection.title[L]}
          </h2>
          <p className="mt-3 text-sm text-steel sm:text-base">
            {collaborativeStackSection.intro[L]}
          </p>
        </motion.div>

        <div className="relative mt-8 -mx-3 sm:-mx-4">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-void to-transparent sm:w-14" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-void to-transparent sm:w-14" />
          <motion.div
            className="flex gap-3 overflow-x-auto px-3 pb-2 pt-1 [scrollbar-width:thin] sm:gap-4 sm:px-4 [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-onSurface/20"
          >
            {collaborativeStackSection.tags.map((tag, i) => (
              <motion.span
                key={`${tag.en}-${i}`}
                initial={reduceMotion ? false : { opacity: 0, scale: 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: "-20px" }}
                transition={{ delay: i * 0.04, duration: 0.35, ease: easOut }}
                whileHover={
                  reduceMotion ? undefined : { y: -3, transition: { duration: 0.2 } }
                }
                className="shrink-0 rounded-2xl border border-onSurface/10 bg-onSurface/4 px-4 py-3 text-sm font-medium text-frost shadow-glass backdrop-blur-md sm:px-5 sm:text-[0.9375rem]"
              >
                {tag[L]}
              </motion.span>
            ))}
          </motion.div>
          <p className="mt-2 px-3 text-center text-[11px] uppercase tracking-wider text-steel/60 sm:px-4">
            {L === "es"
              ? "Desplázate horizontalmente en esta banda."
              : "Scroll this strip horizontally."}
          </p>
        </div>
      </section>
    </div>
  );
}

export function CollaborativeAfterProcessGrid() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <section
      id="colab-vitrina"
      className="mt-14 scroll-mt-36 sm:mt-16 md:scroll-mt-40"
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.5, ease: easOut }}
        className="max-w-3xl"
      >
        <h2 className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
          {collaborativeShowcasePlaceholders.title[L]}
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">
          {collaborativeShowcasePlaceholders.intro[L]}
        </p>
      </motion.div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {collaborativeShowcasePlaceholders.items.map((item, i) => (
          <motion.article
            key={item.id}
            initial={reduceMotion ? false : { opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{
              duration: 0.5,
              delay: i * 0.06,
              ease: easOut,
            }}
            className="group relative overflow-hidden rounded-2xl border border-dashed border-onSurface/14 bg-graphite/30 p-4 shadow-glass backdrop-blur-xl"
          >
            <div className="flex aspect-video items-center justify-center rounded-xl bg-night/80 ring-1 ring-onSurface/6">
              <div className="flex flex-col items-center gap-2 text-steel">
                {i % 2 === 0 ? (
                  <Video className="h-10 w-10 text-accent/60" aria-hidden />
                ) : (
                  <ImageIcon className="h-10 w-10 text-accent/60" aria-hidden />
                )}
              </div>
            </div>
            <h3 className="mt-4 font-display text-sm font-semibold text-frost sm:text-base">
              {item.label[L]}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-steel sm:text-sm">
              {item.hint[L]}
            </p>
            <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-t from-accent/[0.06] to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </motion.article>
        ))}
      </div>
    </section>
  );
}
