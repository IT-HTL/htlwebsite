"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  ClipboardList,
  Gauge,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import type { RobotBarMetric, RobotSpecSection, ShowcaseRobot } from "@/data/robots";

const easOut = [0.22, 1, 0.36, 1] as const;

function formatMetricValue(m: RobotBarMetric, locale: string) {
  const d = m.decimals ?? (Number.isInteger(m.value) ? 0 : 1);
  return m.value.toLocaleString(locale === "en" ? "en-US" : "es-MX", {
    maximumFractionDigits: d,
    minimumFractionDigits: d,
  });
}

function MetricBar({
  metric,
  locale,
  index,
}: {
  metric: RobotBarMetric;
  locale: Locale;
  index: number;
}) {
  const reduceMotion = useReducedMotion();
  const pct = Math.min(100, Math.max(0, (metric.value / metric.max) * 100));
  const L = locale;

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="min-w-0 flex-1 font-medium text-steel">{metric.label[L]}</span>
        <span className="font-mono text-frost/95 tabular-nums">
          {formatMetricValue(metric, locale)}
          {metric.unit}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full border border-onSurface/6 bg-onSurface/6">
        <motion.div
          className="h-full rounded-full bg-gradient-to-r from-accent-dim via-accent to-accent-glow shadow-glow-bar"
          initial={reduceMotion ? { width: `${pct}%` } : { width: 0 }}
          whileInView={reduceMotion ? undefined : { width: `${pct}%` }}
          viewport={{ once: true, margin: "-20px" }}
          transition={{
            duration: 0.85,
            delay: 0.08 * index,
            ease: easOut,
          }}
        />
      </div>
    </div>
  );
}

function SpecAccordion({
  sections,
  locale,
}: {
  sections: RobotSpecSection[];
  locale: Locale;
}) {
  const reduceMotion = useReducedMotion();
  const L = locale;

  return (
    <div className="space-y-3">
      {sections.map((section, i) => (
        <motion.details
          key={`${section.title.es}-${i}`}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-30px" }}
          transition={{ delay: i * 0.04, duration: 0.35 }}
          className="group rounded-xl border border-onSurface/8 bg-onSurface/2 open:border-accent/20 open:bg-accent/[0.04]"
          open={i === 0}
        >
          <summary className="cursor-pointer list-none px-4 py-3 font-display text-sm font-semibold text-frost marker:hidden sm:px-5 sm:py-3.5 sm:text-base [&::-webkit-details-marker]:hidden">
            <span className="inline-flex w-full min-w-0 items-center justify-between gap-2">
              <span className="min-w-0 break-words pr-1">{section.title[L]}</span>
              <span className="text-xs font-normal text-accent-glow transition-transform group-open:rotate-180">
                ▾
              </span>
            </span>
          </summary>
          <ul className="space-y-2 border-t border-onSurface/6 px-4 py-3 sm:px-5 sm:py-4">
            {section.items[L].map((item, j) => (
              <li
                key={`${section.title.es}-item-${j}`}
                className="flex gap-2 text-sm leading-relaxed text-steel"
              >
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-accent" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.details>
      ))}
    </div>
  );
}

export type ProductFeatureCard = {
  icon: LucideIcon;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
};

export type ProductCtaCopy = {
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  href?: Record<Locale, string>;
};

type ProductHeroPanelProps = {
  robot: ShowcaseRobot;
  heroAnchorId?: string;
  featureCards: ProductFeatureCard[];
  /** Enlace al PDF de ficha técnica (p. ej. UR DataSheet). */
  datasheetHref?: string | null;
};

export function ProductHeroPanel({
  robot,
  heroAnchorId = "product-hero",
  featureCards,
  datasheetHref,
}: ProductHeroPanelProps) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <section id={heroAnchorId} className="scroll-mt-36 md:scroll-mt-40">
      <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-2 lg:gap-12">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, x: -24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: easOut }}
          className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/40 shadow-glass backdrop-blur-xl"
        >
          {robot.imageSrc ? (
            <Image
              src={robot.imageSrc}
              alt={robot.name}
              fill
              className="object-contain p-6 sm:p-8"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          ) : (
            <div className="flex h-full items-center justify-center text-steel/50">
              {robot.name}
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/40 via-transparent to-transparent" />
          {(robot.badges[L].length > 0 || datasheetHref) && (
            <div className="pointer-events-auto absolute bottom-4 left-4 z-10 flex flex-wrap gap-2">
              {robot.badges[L].slice(0, 3).map((badge) => (
                <span
                  key={badge}
                  className="rounded-full border border-accent/30 bg-void/70 px-3 py-1 text-xs font-semibold text-accent-glow backdrop-blur-md"
                >
                  {badge}
                </span>
              ))}
              {datasheetHref && (
                <a
                  href={datasheetHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={
                    L === "es"
                      ? `Abrir DataSheet de ${robot.name}`
                      : `Open ${robot.name} DataSheet`
                  }
                  className="rounded-full border border-frost/30 bg-void/80 px-3 py-1 text-xs font-semibold text-frost backdrop-blur-md transition hover:border-accent/45 hover:bg-void/90 hover:text-accent-glow"
                >
                  DataSheet
                </a>
              )}
            </div>
          )}
        </motion.div>

        <motion.div
          initial={reduceMotion ? false : { opacity: 0, x: 24 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, delay: 0.08, ease: easOut }}
          className="space-y-6"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
              <Gauge className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="font-display text-xl font-semibold text-heading sm:text-2xl">
              {L === "es" ? "Capacidades clave" : "Key capabilities"}
            </h2>
          </div>

          {robot.bars.length > 0 && (
            <div className="space-y-4 rounded-2xl border border-onSurface/10 bg-graphite/35 p-5 shadow-glass backdrop-blur-xl sm:p-6">
              {robot.bars.map((bar, i) => (
                <MetricBar key={bar.id} metric={bar} locale={L} index={i} />
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {featureCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title.es}
                  className="flex items-start gap-3 rounded-xl border border-onSurface/8 bg-onSurface/3 p-4"
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0 text-accent-glow" aria-hidden />
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-steel/80">
                      {card.title[L]}
                    </p>
                    <p className="mt-1 text-sm text-frost/90">{card.description[L]}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}

type ProductSpecsSectionProps = {
  robot: ShowcaseRobot;
  specsAnchorId?: string;
  cta: ProductCtaCopy;
  leadingContent?: React.ReactNode;
};

export function ProductSpecsSection({
  robot,
  specsAnchorId = "product-specs",
  cta,
  leadingContent,
}: ProductSpecsSectionProps) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const contactHref =
    cta.href?.[L] ?? (L === "es" ? "/contacto" : "/en/contact");

  const sections = robot.specSections ?? [];
  const compliance = robot.compliance;

  return (
    <section
      id={specsAnchorId}
      className="scroll-mt-36 space-y-10 md:scroll-mt-40 md:space-y-12"
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.45, ease: easOut }}
        className="max-w-3xl"
      >
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
            <ClipboardList className="h-5 w-5" aria-hidden />
          </span>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
            {L === "es" ? "Especificaciones técnicas" : "Technical specifications"}
          </h2>
        </div>
        {leadingContent ? null : (
          <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">
            {L === "es"
              ? "Datos orientativos según fabricante. En HTL validamos modelo, layout, seguridad y normativa para su aplicación específica."
              : "Indicative OEM data. At HTL we validate model choice, layout, safety and standards for your specific application."}
          </p>
        )}
      </motion.div>

      {leadingContent}

      {sections.length > 0 && <SpecAccordion sections={sections} locale={L} />}

      {compliance && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.4, ease: easOut }}
          className="rounded-2xl border border-ember/25 bg-ember/[0.04] p-5 sm:p-6"
        >
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-5 w-5 text-ember" aria-hidden />
            <h3 className="font-display text-lg font-semibold text-heading">
              {compliance.heading[L]}
            </h3>
          </div>
          <ul className="mt-4 space-y-2">
            {compliance.items[L].map((item, i) => (
              <li
                key={`compliance-${i}`}
                className="flex gap-2 text-sm leading-relaxed text-steel"
              >
                <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ember" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </motion.div>
      )}

      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-40px" }}
        transition={{ duration: 0.45, ease: easOut }}
        className="rounded-2xl border border-accent/25 bg-accent/[0.06] p-6 text-center sm:p-8"
      >
        <h3 className="font-display text-xl font-semibold text-heading sm:text-2xl">
          {cta.title[L]}
        </h3>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-steel sm:text-base">
          {cta.description[L]}
        </p>
        <motion.div
          whileHover={reduceMotion ? undefined : { scale: 1.02 }}
          whileTap={reduceMotion ? undefined : { scale: 0.98 }}
          className="mt-6 inline-flex"
        >
          <Link
            href={contactHref}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
          >
            {L === "es" ? "Solicitar cotización" : "Request a quote"}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </motion.div>
      </motion.div>
    </section>
  );
}
