"use client";

/**
 * Catálogo partner (MiR/UR): tarjetas con métricas, specs colapsables, vídeo opcional.
 * - `article id = robot.slug` → deep links / navbar / search.
 * - Hash scroll en `useEffect` al montar y en `hashchange`.
 * - `RobotShowcaseVideo`: marco fijo alto; playback respeta `useReducedMotion`.
 */

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { BookOpen, Gauge, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";
import {
  ecShopCopy,
  ecShopMirSubFilters,
  ecShopUrSeriesLabels,
} from "@/data/ec-shop-content";
import type { EcMirProductKind, EcUrSeriesId } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import { isUrPageSlug, urProductPath } from "@/lib/ur-product-routes";
import type {
  PartnerRobotCatalog,
  RobotBarMetric,
  RobotSpecSection,
  ShowcaseRobot,
} from "@/data/robots";
import { useRememberShopBrowse } from "@/hooks/use-remember-shop-browse";
import {
  countMirShowcaseFilters,
  countUrShowcaseFilters,
  defaultMirShowcaseFilters,
  defaultUrShowcaseFilters,
  filterMirShowcaseRobots,
  filterUrShowcaseRobots,
  type MirShowcaseFilters,
  type UrShowcaseFilters,
} from "@/lib/showcase-filters";

const MIR_SUB_IDS = Object.keys(ecShopMirSubFilters) as (keyof typeof ecShopMirSubFilters)[];
const UR_SERIES_IDS = Object.keys(ecShopUrSeriesLabels) as EcUrSeriesId[];

/** Contenedor scrolleable para paneles expandidos dentro de tarjetas. */
const SCROLL_PANEL_CLASS =
  "max-h-44 overflow-y-auto overscroll-contain pr-1 sm:max-h-52";

function FilterChip({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        active
          ? "border-accent/45 bg-accent/15 text-accent-glow"
          : "border-onSurface/12 bg-onSurface/4 text-steel hover:border-onSurface/20 hover:text-frost"
      }`}
    >
      {label}
    </button>
  );
}

// --- Barras comparativas ---

function formatValue(m: RobotBarMetric) {
  const d = m.decimals ?? (Number.isInteger(m.value) ? 0 : 1);
  return m.value.toLocaleString(undefined, {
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
        <span className="shrink-0 whitespace-nowrap font-mono text-frost/95 tabular-nums">
          {formatValue(metric)}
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
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </div>
    </div>
  );
}

// --- Especificaciones UR (acordeón) ---

function SpecSectionBlock({
  section,
  locale,
  index,
}: {
  section: RobotSpecSection;
  locale: Locale;
  index: number;
}) {
  const L = locale;
  const reduceMotion = useReducedMotion();

  return (
    <motion.details
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      transition={{ delay: index * 0.04, duration: 0.35 }}
      className="group rounded-xl border border-onSurface/8 bg-onSurface/2 open:border-accent/20 open:bg-accent/[0.04]"
    >
      <summary className="cursor-pointer list-none px-3 py-2.5 font-display text-sm font-semibold text-frost marker:hidden sm:px-4 sm:py-3 [&::-webkit-details-marker]:hidden">
        <span className="inline-flex w-full min-w-0 items-center justify-between gap-2">
          <span className="min-w-0 break-words pr-1">{section.title[L]}</span>
          <span className="text-xs font-normal text-accent-glow group-open:rotate-180 transition-transform">
            ▾
          </span>
        </span>
      </summary>
      <ul
        className={`space-y-2 border-t border-onSurface/6 px-3 pb-3 pt-2 text-xs leading-relaxed text-steel sm:px-4 sm:pb-4 sm:pt-3 ${SCROLL_PANEL_CLASS}`}
      >
        {section.items[L].map((line) => (
          <li key={line} className="flex gap-2">
            <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-accent" />
            <span className="min-w-0 break-words">{line}</span>
          </li>
        ))}
      </ul>
    </motion.details>
  );
}

function ComplianceBlock({
  robot,
  locale,
}: {
  robot: ShowcaseRobot;
  locale: Locale;
}) {
  const L = locale;
  const reduceMotion = useReducedMotion();
  if (!robot.compliance) return null;

  return (
    <motion.details
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-30px" }}
      className="group relative mt-5 rounded-xl border border-onSurface/8 bg-onSurface/3 open:border-accent/20 open:bg-accent/[0.04]"
    >
      <summary className="cursor-pointer list-none px-3 py-2.5 sm:px-4 sm:py-3 [&::-webkit-details-marker]:hidden">
        <span className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-accent-glow">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
            {robot.compliance.heading[L]}
          </span>
          <span className="text-xs font-normal text-accent-glow group-open:rotate-180 transition-transform">
            ▾
          </span>
        </span>
      </summary>
      <ul
        className={`space-y-2.5 border-t border-onSurface/6 px-3 pb-3 pt-2 text-xs leading-relaxed text-steel sm:px-4 sm:pb-4 sm:pt-3 ${SCROLL_PANEL_CLASS}`}
      >
        {robot.compliance.items[L].map((line) => (
          <li key={line} className="flex gap-2.5">
            <span className="mt-0.5 shrink-0 text-accent" aria-hidden>
              ✓
            </span>
            <span className="min-w-0 break-words">{line}</span>
          </li>
        ))}
      </ul>
    </motion.details>
  );
}

// --- Imagen producto (misma fuente que la tienda) ---

function RobotShowcaseImage({
  robot,
  locale,
}: {
  robot: ShowcaseRobot;
  locale: Locale;
}) {
  const L = locale;
  const [esdVariant, setEsdVariant] = useState(false);
  const showEsdToggle = Boolean(robot.imageEsdSrc);
  const src =
    esdVariant && robot.imageEsdSrc ? robot.imageEsdSrc : robot.imageSrc;

  if (!src) return null;

  return (
    <div className="relative mt-4">
      {showEsdToggle && (
        <div
          className="mb-3 inline-flex rounded-full border border-onSurface/12 bg-onSurface/4 p-0.5"
          role="group"
          aria-label={L === "es" ? "Variante del producto" : "Product variant"}
        >
          <button
            type="button"
            onClick={() => setEsdVariant(false)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              !esdVariant
                ? "bg-accent/20 text-accent-glow"
                : "text-steel hover:text-frost"
            }`}
          >
            {L === "es" ? "Estándar" : "Standard"}
          </button>
          <button
            type="button"
            onClick={() => setEsdVariant(true)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              esdVariant
                ? "bg-accent/20 text-accent-glow"
                : "text-steel hover:text-frost"
            }`}
          >
            ESD
          </button>
        </div>
      )}
      <div className="relative aspect-[5/4] w-full overflow-hidden rounded-xl border border-onSurface/10 bg-gradient-to-b from-night/80 to-void/40">
        <Image
          src={src}
          alt={robot.tagline[L]}
          fill
          className="object-contain p-4"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      </div>
    </div>
  );
}

function RobotShowcaseVideo({
  src,
  label,
  locale,
}: {
  src: string;
  label: Record<Locale, string>;
  locale: Locale;
}) {
  const L = locale;
  const reduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || reduceMotion) return;
    const tryPlay = () => {
      void el.play().catch(() => {});
    };
    tryPlay();
    el.addEventListener("loadeddata", tryPlay);
    return () => el.removeEventListener("loadeddata", tryPlay);
  }, [src, reduceMotion]);

  return (
    <div
      className={[
        "relative mt-4 w-full overflow-hidden rounded-xl",
        "border border-onSurface/10 bg-graphite/40",
        "shadow-[0_6px_20px_rgb(0_0_0/0.2),inset_0_1px_0_0_rgb(255_255_255/0.07)]",
      ].join(" ")}
    >
      <div
        className={[
          "flex h-[220px] w-full items-center justify-center",
          "px-3 py-4 sm:h-[248px] sm:px-4 sm:py-5",
          "bg-[linear-gradient(180deg,rgb(255_255_255/0.04)_0%,transparent_42%,transparent_58%,rgb(0_0_0/0.12)_100%)]",
        ].join(" ")}
      >
        <video
          ref={videoRef}
          className="max-h-full max-w-full object-contain [filter:drop-shadow(0_6px_18px_rgb(0_0_0/0.22))]"
          autoPlay={!reduceMotion}
          muted
          playsInline
          loop
          preload="auto"
          aria-label={label[L]}
          title={label[L]}
        >
          <source src={src} type="video/mp4" />
        </video>
      </div>
    </div>
  );
}

// --- Tarjeta robot (ancla `id={slug}`) ---

function RobotCard({
  robot,
  locale,
  cardIndex,
}: {
  robot: ShowcaseRobot;
  locale: Locale;
  cardIndex: number;
}) {
  const reduceMotion = useReducedMotion();
  const L = locale;

  return (
    <motion.article
      id={robot.slug}
      initial={reduceMotion ? false : { opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{
        duration: 0.5,
        delay: cardIndex * 0.06,
        ease: [0.22, 1, 0.36, 1],
      }}
      className="scroll-mt-24 sm:scroll-mt-28 group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/50 p-4 shadow-glass backdrop-blur-2xl transition-colors duration-300 hover:border-accent/30 hover:bg-graphite/65 sm:p-6"
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full bg-accent/10 blur-3xl transition-opacity group-hover:opacity-100" />

      <div className="relative flex items-start justify-between gap-4">
        <div className="min-w-0 flex-1">
          <h3 className="font-display text-lg font-semibold tracking-tight text-heading sm:text-xl">
            {robot.name}
          </h3>
          <p className="mt-1.5 text-sm font-medium text-accent-glow/90">
            {robot.tagline[L]}
          </p>
        </div>
      </div>

      {robot.imageSrc ? (
        <RobotShowcaseImage robot={robot} locale={L} />
      ) : (
        robot.showcaseVideo && (
          <RobotShowcaseVideo
            src={robot.showcaseVideo.src}
            label={robot.showcaseVideo.label}
            locale={L}
          />
        )
      )}

      <p className="relative mt-4 text-sm leading-relaxed text-steel break-words">
        {robot.overview[L]}
      </p>
      {robot.extraOverview && (
        <p className="relative mt-3 text-sm leading-relaxed text-steel/95 break-words">
          {robot.extraOverview[L]}
        </p>
      )}

      <div className="relative mt-4 flex flex-wrap gap-2">
        {robot.badges[L].map((b) => (
          <span
            key={b}
            className="rounded-full border border-onSurface/8 bg-onSurface/4 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-frost/90"
          >
            {b}
          </span>
        ))}
      </div>

      {robot.compliance && <ComplianceBlock robot={robot} locale={L} />}

      {isUrPageSlug(robot.slug) && (
        <Link
          href={urProductPath(robot.slug, L)}
          className="relative mt-5 inline-flex min-h-11 w-full items-center justify-center rounded-md border border-accent/35 px-4 text-center text-sm font-semibold text-accent-glow transition hover:bg-accent/10"
        >
          {L === "es" ? "Abrir ficha del modelo" : "Open model page"}
        </Link>
      )}

      {robot.bars.length > 0 && (
        <div className="relative mt-6 space-y-4 border-t border-onSurface/8 pt-5">
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-accent-glow">
            <Gauge className="h-3.5 w-3.5" />
            {L === "es" ? "Capacidades relativas (línea)" : "Relative capabilities (lineup)"}
          </p>
          {robot.bars.map((bar, i) => (
            <MetricBar key={bar.id} metric={bar} locale={L} index={i} />
          ))}
        </div>
      )}

      {robot.specSections && robot.specSections.length > 0 && (
        <div className="relative mt-6 space-y-2 border-t border-onSurface/8 pt-5">
          <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-accent-glow">
            <BookOpen className="h-3.5 w-3.5" />
            {L === "es" ? "Especificaciones técnicas" : "Technical specifications"}
          </p>
          <div className="space-y-2">
            {robot.specSections.map((sec, i) => (
              <SpecSectionBlock
                key={`${robot.slug}-${sec.title.es}-${i}`}
                section={sec}
                locale={L}
                index={i}
              />
            ))}
          </div>
        </div>
      )}

      {robot.note && (
        <p className="relative mt-4 text-xs leading-relaxed text-steel/85">
          {robot.note[L]}
        </p>
      )}
    </motion.article>
  );
}

// --- Filtros de catálogo ---

function MirShowcaseFilters({
  filters,
  onChange,
  locale,
  resultCount,
}: {
  filters: MirShowcaseFilters;
  onChange: (next: MirShowcaseFilters) => void;
  locale: Locale;
  resultCount: number;
}) {
  const L = locale;
  const activeCount = countMirShowcaseFilters(filters);

  return (
    <div className="relative rounded-2xl border border-onSurface/10 bg-graphite/45 p-4 shadow-glass backdrop-blur-xl sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
          {ecShopCopy.filtersPanel[L]}
        </p>
        <span className="font-mono text-xs text-steel">
          {resultCount} {ecShopCopy.results[L]}
          {activeCount > 0 && (
            <span className="ml-2 text-accent-glow">
              · {activeCount} {ecShopCopy.activeFilters[L]}
            </span>
          )}
        </span>
      </div>

      <div className="space-y-4">
        <div>
          <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-steel">
            {ecShopCopy.mirSubline[L]}
          </p>
          <div className="flex flex-wrap gap-2">
            {MIR_SUB_IDS.map((id) => (
              <FilterChip
                key={id}
                active={filters.mirSub === id}
                label={ecShopMirSubFilters[id][L]}
                onClick={() =>
                  onChange({
                    mirSub: id as EcMirProductKind | "all",
                    mirMcCategory: "all",
                  })
                }
              />
            ))}
          </div>
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => onChange(defaultMirShowcaseFilters)}
            className="text-xs font-semibold text-accent-glow hover:underline"
          >
            {L === "es" ? "Limpiar filtros" : "Clear filters"}
          </button>
        )}
      </div>
    </div>
  );
}

function UrShowcaseFilters({
  filters,
  onChange,
  locale,
  resultCount,
}: {
  filters: UrShowcaseFilters;
  onChange: (next: UrShowcaseFilters) => void;
  locale: Locale;
  resultCount: number;
}) {
  const L = locale;
  const activeCount = countUrShowcaseFilters(filters);

  return (
    <div className="relative rounded-2xl border border-onSurface/10 bg-graphite/45 p-4 shadow-glass backdrop-blur-xl sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
          {ecShopCopy.filtersPanel[L]}
        </p>
        <span className="font-mono text-xs text-steel">
          {resultCount} {ecShopCopy.results[L]}
          {activeCount > 0 && (
            <span className="ml-2 text-accent-glow">
              · {activeCount} {ecShopCopy.activeFilters[L]}
            </span>
          )}
        </span>
      </div>

      <div className="space-y-3">
        <div>
          <p className="mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-steel">
            {ecShopCopy.filterLine[L]}
          </p>
          <div className="flex flex-wrap gap-2">
            <FilterChip
              active={filters.urSeries === "all"}
              label={ecShopCopy.all[L]}
              onClick={() => onChange({ urSeries: "all" })}
            />
            {UR_SERIES_IDS.map((id) => (
              <FilterChip
                key={id}
                active={filters.urSeries === id}
                label={ecShopUrSeriesLabels[id][L]}
                onClick={() => onChange({ urSeries: id })}
              />
            ))}
          </div>
        </div>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={() => onChange(defaultUrShowcaseFilters)}
            className="text-xs font-semibold text-accent-glow hover:underline"
          >
            {L === "es" ? "Limpiar filtros" : "Clear filters"}
          </button>
        )}
      </div>
    </div>
  );
}

// --- Sección completa (intro + grid tarjetas) ---

export function RobotShowcase({ catalog }: { catalog: PartnerRobotCatalog }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const isMir = catalog.partnerSlug === "mir";
  const isUr = catalog.partnerSlug === "universal-robots";

  useRememberShopBrowse(
    isMir
      ? {
          href: "/partners/mir",
          kind: "mir",
          labelEs: "catálogo MiR",
          labelEn: "MiR catalog",
        }
      : isUr
        ? {
            href: "/partners/universal-robots",
            kind: "ur",
            labelEs: "catálogo Universal Robots",
            labelEn: "Universal Robots catalog",
          }
        : {
            href: "/partners/mir",
            kind: "mir",
            labelEs: "catálogo MiR",
            labelEn: "MiR catalog",
            enabled: false,
          },
  );

  const [mirFilters, setMirFilters] = useState(defaultMirShowcaseFilters);
  const [urFilters, setUrFilters] = useState(defaultUrShowcaseFilters);

  useEffect(() => {
    if (!isUr) return;
    const serie = new URLSearchParams(window.location.search).get("serie");
    if (serie === "e-series" || serie === "ur-series" || serie === "g-series") {
      setUrFilters({ urSeries: serie });
    }
    function onPop() {
      const next = new URLSearchParams(window.location.search).get("serie");
      setUrFilters({
        urSeries:
          next === "e-series" || next === "ur-series" || next === "g-series"
            ? next
            : "all",
      });
    }
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [isUr]);

  function changeUrFilters(next: UrShowcaseFilters) {
    setUrFilters(next);
    const url = new URL(window.location.href);
    if (next.urSeries === "all") url.searchParams.delete("serie");
    else url.searchParams.set("serie", next.urSeries);
    window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
  }

  const visibleRobots = useMemo(() => {
    if (isMir) return filterMirShowcaseRobots(catalog.robots, mirFilters);
    if (isUr) return filterUrShowcaseRobots(catalog.robots, urFilters);
    return catalog.robots;
  }, [catalog.robots, isMir, isUr, mirFilters, urFilters]);

  useEffect(() => {
    function scrollToHash() {
      const hash = window.location.hash.slice(1);
      if (!hash) return;
      window.setTimeout(() => {
        document.getElementById(hash)?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 100);
    }
    scrollToHash();
    window.addEventListener("hashchange", scrollToHash);
    return () => window.removeEventListener("hashchange", scrollToHash);
  }, [visibleRobots.length]);

  return (
    <section className="relative">
      <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-grid opacity-[0.12]" />

      {catalog.brandStory && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mb-6 rounded-2xl border border-accent/20 bg-accent/[0.06] p-4 shadow-glass backdrop-blur-xl sm:mb-8 sm:p-8"
        >
          <p className="text-sm font-medium leading-relaxed text-frost sm:text-base">
            {catalog.brandStory[L]}
          </p>
        </motion.div>
      )}

      <motion.p
        initial={{ opacity: 0, y: 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="relative max-w-3xl text-sm leading-relaxed text-steel sm:text-base"
      >
        {catalog.intro[L]}
      </motion.p>

      {(isMir || isUr) && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative mt-8 sm:mt-10"
        >
          {isMir ? (
            <MirShowcaseFilters
              filters={mirFilters}
              onChange={setMirFilters}
              locale={L}
              resultCount={visibleRobots.length}
            />
          ) : (
            <UrShowcaseFilters
              filters={urFilters}
              onChange={changeUrFilters}
              locale={L}
              resultCount={visibleRobots.length}
            />
          )}
        </motion.div>
      )}

      {visibleRobots.length === 0 ? (
        <p className="relative mt-10 text-sm text-steel sm:mt-12">
          {ecShopCopy.noResults[L]}
        </p>
      ) : (
        <div className="relative mt-10 grid gap-4 sm:mt-12 sm:gap-6 md:grid-cols-2">
          {visibleRobots.map((robot, idx) => (
            <RobotCard
              key={robot.slug}
              robot={robot}
              locale={L}
              cardIndex={idx}
            />
          ))}
        </div>
      )}
    </section>
  );
}
