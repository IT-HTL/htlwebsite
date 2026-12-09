"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import { mirFleet } from "@/data/robots";

const easOut = [0.22, 1, 0.36, 1] as const;

type SolutionFeaturedProductProps = {
  id?: string;
  slug: string;
  getHref: (locale: Locale) => string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
};

export function SolutionFeaturedProduct({
  id = "solucion-featured",
  slug,
  getHref,
  title,
  description,
}: SolutionFeaturedProductProps) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const robot = mirFleet.find((r) => r.slug === slug);

  return (
    <section id={id} className="scroll-mt-36 md:scroll-mt-40">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.45, ease: easOut }}
        className="overflow-hidden rounded-2xl border border-accent/25 bg-accent/[0.04] shadow-glass backdrop-blur-xl"
      >
        <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-8">
          <div className="relative aspect-[4/3] bg-onSurface/4 lg:aspect-auto lg:min-h-[280px]">
            {robot?.imageSrc ? (
              <Image
                src={robot.imageSrc}
                alt={title[L]}
                fill
                className="object-contain p-6"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            ) : null}
          </div>
          <div className="p-6 sm:p-8 lg:py-10">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-glow">
              {L === "es" ? "Solución destacada" : "Featured solution"}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-heading sm:text-3xl">
              {title[L]}
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">
              {description[L]}
            </p>
            {robot && robot.bars.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {robot.bars.map((bar) => (
                  <span
                    key={bar.id}
                    className="rounded-full border border-onSurface/10 bg-onSurface/4 px-3 py-1 text-xs font-medium text-frost/90"
                  >
                    {bar.label[L]}: {bar.value}
                    {bar.unit}
                  </span>
                ))}
              </div>
            )}
            <Link
              href={getHref(L)}
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
            >
              {L === "es" ? "Conocer más sobre el MiR1200" : "Learn more about MiR1200"}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
