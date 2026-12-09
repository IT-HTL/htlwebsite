"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  Boxes,
  Flame,
  Layers,
  MonitorPlay,
  Nut,
  PackageOpen,
  ScanLine,
  Tag,
  Users,
  Wrench,
} from "lucide-react";
import type { ComponentType } from "react";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import type {
  PartnerExecutionBlock,
  PartnerValueBlock,
} from "@/data/partner-brand-pages";
import type { BentoIconId, BentoVariant } from "@/data/training-center-content";

const easOut = [0.22, 1, 0.36, 1] as const;

const ICONS: Record<BentoIconId, ComponentType<{ className?: string }>> = {
  book: BookOpen,
  layers: Layers,
  wrench: Wrench,
  monitor: MonitorPlay,
  users: Users,
  arrowRight: BookOpen,
  flame: Flame,
  scan: ScanLine,
  packageOpen: PackageOpen,
  nut: Nut,
  boxes: Boxes,
  tag: Tag,
};

const VARIANT_RING: Record<BentoVariant, string> = {
  default: "border-onSurface/10 bg-graphite/30 hover:border-onSurface/16",
  accent:
    "border-accent/25 bg-accent/[0.06] hover:border-accent/35 hover:shadow-[0_12px_40px_rgba(var(--accent-rgb)/0.08)]",
  ember:
    "border-ember/25 bg-ember/[0.06] hover:border-ember/40 hover:shadow-[0_12px_40px_rgba(251,146,60,0.1)]",
  violet:
    "border-orange-400/20 bg-orange-500/[0.06] hover:border-orange-400/35 hover:shadow-[0_12px_40px_rgba(251,146,60,0.1)]",
};

function FadeIn({
  children,
  className = "",
  delay = 0,
  y = 14,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
}) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, delay, ease: easOut }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function PartnerValuesSection({
  values,
}: {
  values: PartnerValueBlock[];
}) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const heading = L === "es" ? "Valores" : "Values";

  const container = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.1,
        delayChildren: reduceMotion ? 0 : 0.05,
      },
    },
  };

  const card = {
    hidden: { opacity: 0, y: 18, scale: 0.97 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.45, ease: easOut },
    },
  };

  return (
    <section
      id="partner-values"
      aria-labelledby="partner-values-heading"
      className="scroll-mt-[var(--site-sticky-anchor-offset)]"
    >
      <FadeIn>
        <h2
          id="partner-values-heading"
          className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent-glow sm:text-xs"
        >
          {heading}
        </h2>
      </FadeIn>

      <motion.div
        variants={container}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, margin: "-60px" }}
        className="mt-6 grid gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4"
      >
        {values.map((item) => {
          const Icon = ICONS[item.icon];
          const ring = VARIANT_RING[item.variant];
          return (
            <motion.article
              key={item.id}
              variants={card}
              whileHover={
                reduceMotion ? undefined : { y: -4, transition: { duration: 0.25 } }
              }
              className={`group relative min-h-[220px] overflow-hidden rounded-2xl border p-5 backdrop-blur-xl transition-[border-color,box-shadow] duration-300 sm:min-h-[240px] sm:p-6 ${ring}`}
            >
              <div
                className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-accent/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100"
                aria-hidden
              />
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-accent/20 bg-accent/[0.08] text-accent-glow transition-colors duration-300 group-hover:border-accent/35 group-hover:bg-accent/[0.14]">
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <h3 className="relative mt-4 text-sm font-semibold text-heading sm:text-base">
                {item.title[L]}
              </h3>
              <p className="relative mt-2 text-sm leading-relaxed text-steel">
                {item.body[L]}
              </p>
            </motion.article>
          );
        })}
      </motion.div>
    </section>
  );
}

function ExecutionBulletList({
  items,
  icons,
  locale,
  baseDelay = 0.2,
}: {
  items: Record<Locale, string[]>;
  icons: readonly ComponentType<{ className?: string }>[];
  locale: Locale;
  baseDelay?: number;
}) {
  const reduceMotion = useReducedMotion();
  const list = items[locale];

  return (
    <ul className="mt-5 space-y-2.5">
      {list.map((label, i) => {
        const Icon = icons[i] ?? icons[0];
        return (
          <motion.li
            key={label}
            initial={reduceMotion ? false : { opacity: 0, x: -10 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-20px" }}
            transition={{
              duration: 0.4,
              delay: reduceMotion ? 0 : 0.08 * i + baseDelay,
              ease: easOut,
            }}
            className="flex items-center gap-3 rounded-lg border border-transparent px-2 py-1.5 transition-colors duration-300 hover:border-accent/15 hover:bg-accent/[0.04]"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-accent/15 bg-accent/[0.06] text-accent-glow">
              <Icon className="h-4 w-4" aria-hidden />
            </span>
            <span className="text-sm font-medium text-heading/90">{label}</span>
          </motion.li>
        );
      })}
    </ul>
  );
}

export function PartnerExecutionsSection({
  executions,
}: {
  executions: PartnerExecutionBlock[];
}) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const heading = L === "es" ? "Ejecuciones" : "What we deliver";

  return (
    <section
      id="partner-executions"
      aria-labelledby="partner-executions-heading"
      className="mt-14 scroll-mt-[var(--site-sticky-anchor-offset)] sm:mt-16"
    >
      <FadeIn>
        <h2
          id="partner-executions-heading"
          className="font-mono text-[10px] uppercase tracking-[0.25em] text-accent-glow sm:text-xs"
        >
          {heading}
        </h2>
      </FadeIn>

      <div className="mt-6 grid gap-6 sm:mt-8 lg:grid-cols-2 lg:gap-8">
        {executions.map((block, index) => {
          const Icon = ICONS[block.icon];
          const bulletIcons = (block.bulletIcons ?? [block.icon]).map(
            (id) => ICONS[id],
          );

          return (
            <FadeIn key={block.id} delay={index * 0.12} className="h-full">
              <article className="flex h-full flex-col rounded-2xl border border-onSurface/10 bg-graphite/25 p-6 backdrop-blur-xl sm:min-h-[420px] sm:p-8">
                <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl border border-accent/20 bg-accent/[0.08] text-accent-glow">
                  <Icon className="h-5 w-5" aria-hidden />
                </div>
                <h3 className="text-lg font-semibold text-heading sm:text-xl">
                  {block.title[L]}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-steel sm:text-base">
                  {block.body[L]}
                </p>
                <ExecutionBulletList
                  items={block.bullets}
                  icons={bulletIcons}
                  locale={L}
                  baseDelay={0.15 + index * 0.1}
                />
              </article>
            </FadeIn>
          );
        })}
      </div>
    </section>
  );
}
