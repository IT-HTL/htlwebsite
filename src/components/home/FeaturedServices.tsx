"use client";

/**
 * Grilla servicios: columna `navigation` con id `recursos`, iconos asignados por orden fijo.
 */

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  BookOpen,
  Calculator,
  Cpu,
  FileText,
  Globe2,
  GraduationCap,
  Radar,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";
import { homeCopy } from "@/data/home-content";
import { navigation, ROI_CALCULATOR_HREF } from "@/data/navigation";

const iconByHref: Record<string, LucideIcon> = {
  [ROI_CALCULATOR_HREF]: Calculator,
};

const serviceIcons = [
  Cpu,
  Radar,
  BookOpen,
  GraduationCap,
  Globe2,
  FileText,
] as const;

const container = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const item = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function FeaturedServices() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L = locale === "es" ? "es" : "en";
  const servicesCol =
    navigation.find((c) => c.id === "recursos") ?? navigation[0];
  const services = servicesCol.items;

  const t = homeCopy.services;

  return (
    <section className="relative border-t border-onSurface/6 bg-night/80 py-14 sm:py-20 md:py-28 [content-visibility:auto] [contain-intrinsic-size:auto_720px]">
      <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-[length:48px_48px] opacity-20" />

      <div className="relative mx-auto max-w-7xl px-3 sm:px-4 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.5 }}
          className="max-w-2xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent-glow">
            {servicesCol.label[L]}
          </p>
          <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl md:text-4xl">
            {t.title[L]}
          </h2>
          <p className="mt-4 text-base text-steel sm:text-lg">{t.subtitle[L]}</p>
        </motion.div>

        <motion.ul
          variants={
            reduceMotion
              ? {
                  hidden: {},
                  show: { transition: { staggerChildren: 0 } },
                }
              : container
          }
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-60px" }}
          className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4"
        >
          {services.map((svc, idx) => {
            const Icon = iconByHref[svc.href] ?? serviceIcons[idx] ?? Cpu;
            return (
              <motion.li
                key={svc.href}
                variants={
                  reduceMotion
                    ? {
                        hidden: { opacity: 1, y: 0 },
                        show: { opacity: 1, y: 0 },
                      }
                    : item
                }
                className="group relative"
              >
                <Link
                  href={svc.href}
                  className="flex h-full min-w-0 flex-col rounded-2xl border border-onSurface/9 bg-graphite/55 p-5 shadow-glass backdrop-blur-xl transition-colors duration-300 hover:border-accent/30 hover:bg-graphite/75 sm:p-6"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-onSurface/10 bg-onSurface/4 text-accent transition-colors group-hover:border-accent/35 group-hover:shadow-glow-icon">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    {svc.badge && (
                      <span className="shrink-0 rounded-full border border-ember/35 bg-ember/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ember">
                        {svc.badge[L]}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-4 break-words font-display text-base font-semibold text-frost group-hover:text-frost sm:mt-5 sm:text-lg">
                    {svc.label[L]}
                  </h3>
                  {svc.description && (
                    <p className="mt-2 flex-1 text-sm leading-relaxed text-steel">
                      {svc.description[L]}
                    </p>
                  )}
                  <span className="mt-6 inline-flex items-center gap-1 text-sm font-medium text-accent-glow">
                    {L === "es" ? "Explorar" : "Explore"}
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </Link>
              </motion.li>
            );
          })}
        </motion.ul>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-12 flex justify-center"
        >
          <Link
            href="/servicios/htl-expert-services"
            className="text-sm font-semibold text-steel underline-offset-4 transition hover:text-accent-glow hover:underline"
          >
            {t.cta[L]}
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
