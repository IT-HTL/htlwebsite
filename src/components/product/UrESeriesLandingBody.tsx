"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import type { ComponentType } from "react";

import {
  IconBoxes,
  IconCalendar,
  IconCheckFilled,
  IconHeight,
  IconWeight,
} from "@/components/home/palletizer/icons";
import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import { PARTNER_UR_HREF } from "@/data/navigation";
import {
  UR_E_SERIES_HTL_BLOCK,
  type CollaborativeLandingVariant,
  type UrSpecRow,
} from "@/data/ur-e-series-content";

const RED = "#C41E24";
const ease = [0.16, 1, 0.3, 1] as const;

type StatIcon = ComponentType<{ size?: number; color?: string; className?: string }>;

type StatItem = {
  id: string;
  value: string;
  label: Record<Locale, string>;
  Icon: StatIcon;
};

function findSpec(
  variant: CollaborativeLandingVariant,
  ...labels: string[]
): UrSpecRow | undefined {
  return variant.specs.find((row) => labels.includes(row.label.es));
}

const STAT_ICONS: StatIcon[] = [IconWeight, IconHeight, IconCalendar, IconBoxes];

function variantStats(variant: CollaborativeLandingVariant): StatItem[] {
  const candidates: Omit<StatItem, "Icon">[] = [];
  const push = (id: string, row?: UrSpecRow) => {
    if (!row) return;
    candidates.push({ id, value: row.value.es, label: row.label });
  };

  push(
    "payload",
    findSpec(
      variant,
      "Carga útil máxima",
      "Carga útil",
      "Carga nominal",
      "Carga remolcada",
    ),
  );
  push("speed", findSpec(variant, "Velocidad máxima"));
  push("reach", findSpec(variant, "Alcance"));
  push("dims", findSpec(variant, "Dimensiones"));
  push("runtime", findSpec(variant, "Tiempo activo"));
  push("repeatability", findSpec(variant, "Repetibilidad"));
  push("tcp", findSpec(variant, "Velocidad TCP máxima"));
  push("weight", findSpec(variant, "Peso del brazo", "Peso"));
  push("protection", findSpec(variant, "Protección"));
  push("surface", findSpec(variant, "Superficie de carga"));
  push("footprint", findSpec(variant, "Huella"));

  return candidates.slice(0, 4).map((item, index) => ({
    ...item,
    Icon: STAT_ICONS[index] ?? IconBoxes,
  }));
}

function applicationChips(text: string): string[] {
  return text
    .split(/,\s*|\s+y\s+|\s+and\s+/i)
    .map((part) => part.replace(/\.$/, "").trim())
    .filter(Boolean);
}

function fadeUp(reduce: boolean | null) {
  return {
    hidden: { opacity: 0, y: reduce ? 0 : 42, scale: reduce ? 1 : 0.92 },
    show: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: { duration: 0.82, ease },
    },
  };
}

function stagger(reduce: boolean | null, delay = 0.09) {
  return {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduce ? 0 : delay,
        delayChildren: reduce ? 0 : 0.05,
      },
    },
  };
}

function SectionTitle({ children }: { children: string }) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className="flex items-center justify-center gap-3 sm:gap-5"
      initial={reduce ? false : { opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.65 }}
      transition={{ duration: 0.7, ease }}
    >
      <motion.span
        className="h-px max-w-[60px] flex-1 origin-right bg-[#C41E24] sm:max-w-[180px]"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.65 }}
        transition={{ duration: 0.75, ease, delay: 0.06 }}
      />
      <h2 className="max-w-[min(100%,22rem)] text-balance text-center font-display text-base font-bold uppercase tracking-[0.04em] text-[#111] sm:max-w-none sm:text-xl lg:text-2xl">
        {children}
      </h2>
      <motion.span
        className="h-px max-w-[60px] flex-1 origin-left bg-[#C41E24] sm:max-w-[180px]"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.65 }}
        transition={{ duration: 0.75, ease, delay: 0.06 }}
      />
    </motion.div>
  );
}

const WATERMARK_COUNT = 56;

function RobotWatermarkField({ src }: { src: string }) {
  return (
    <div className="absolute inset-0 grid grid-cols-6 justify-items-center gap-x-6 gap-y-5 px-4 py-3 sm:grid-cols-8 sm:gap-x-7 sm:gap-y-6 lg:grid-cols-10 lg:gap-x-8 lg:gap-y-7">
      {Array.from({ length: WATERMARK_COUNT }, (_, index) => (
        <img
          key={index}
          src={src}
          alt=""
          className="h-11 w-auto object-contain opacity-[0.55] brightness-[0.24] contrast-125 sm:h-12"
        />
      ))}
    </div>
  );
}

type LandingBodyProps = {
  variant: CollaborativeLandingVariant;
  quoteHref: string;
  datasheetHref?: string | null;
  catalogHref?: string;
  catalogLabel?: Record<Locale, string>;
};

export function UrESeriesLandingBody({
  variant,
  quoteHref,
  datasheetHref,
  catalogHref = PARTNER_UR_HREF,
  catalogLabel,
}: LandingBodyProps) {
  const { locale } = useLanguage();
  const reduce = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const copy = UR_E_SERIES_HTL_BLOCK;
  const stats = variantStats(variant);
  const chips = applicationChips(variant.applications[L]);
  const hasSelect = variant.whenToSelect[L].length > 0;
  const hasSpecs = variant.specs.length > 0;
  const hasParts = variant.joints.length > 0;
  const partsTitle =
    variant.partsTitle?.[L] ??
    (L === "es"
      ? "Joints de reemplazo principales"
      : "Principal replacement joints");
  const partsCol1 =
    variant.partsCol1?.[L] ?? (L === "es" ? "Posición" : "Position");
  const partsDisclaimer =
    variant.partsDisclaimer?.[L] ?? copy.jointsDisclaimer[L];
  const resolvedCatalogLabel =
    catalogLabel?.[L] ??
    (L === "es"
      ? "Catálogo Universal Robots →"
      : "Universal Robots catalog →");
  const gridCols =
    stats.length >= 4
      ? "lg:grid-cols-4"
      : stats.length === 3
        ? "lg:grid-cols-3"
        : "lg:grid-cols-2";
  const itemFade = fadeUp(reduce);

  return (
    <motion.div
      key={variant.id}
      className="bg-white text-[#1a1a1a]"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
    >
      {stats.length > 0 || variant.standardConfig[L] ? (
        <section className="bg-[#f7f7f7] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
          <div className="mx-auto max-w-6xl">
            {stats.length > 0 ? (
              <motion.div
                className={`grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 ${gridCols}`}
                initial={reduce ? false : "hidden"}
                whileInView="show"
                viewport={{ once: true, amount: 0.35 }}
                variants={stagger(reduce, 0.08)}
              >
                {stats.map((item) => {
                  const Icon = item.Icon;
                  return (
                    <motion.article
                      key={`${variant.id}-${item.id}`}
                      variants={itemFade}
                      className="flex items-center gap-3.5 rounded-[12px] border border-[#e8e8e8] bg-white px-4 py-4 shadow-[0_1px_10px_rgba(0,0,0,0.04)] transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(0,0,0,0.07)] sm:gap-5 sm:px-5 sm:py-5"
                    >
                      <Icon
                        size={40}
                        color={RED}
                        className="shrink-0 sm:hidden"
                      />
                      <Icon
                        size={48}
                        color={RED}
                        className="hidden shrink-0 sm:block"
                      />
                      <div className="min-w-0">
                        <p
                          className="font-display text-[1.35rem] font-bold leading-none sm:text-[1.7rem]"
                          style={{ color: RED }}
                        >
                          {item.value}
                        </p>
                        <p className="mt-1.5 text-[13px] font-medium text-[#555]">
                          {item.label[L]}
                        </p>
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            ) : null}
            <motion.p
              className={`${stats.length > 0 ? "mt-5" : ""} px-1 text-center text-[13px] leading-relaxed text-[#777]`}
              initial={reduce ? false : { opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: 0.2 }}
            >
              {variant.standardConfig[L]}
            </motion.p>
          </div>
        </section>
      ) : null}

      {hasSelect || chips.length > 0 ? (
        <section
          id="product-select"
          className="scroll-mt-36 bg-white px-4 py-12 sm:px-6 sm:py-14 lg:px-8 md:scroll-mt-40"
        >
          <div className="mx-auto max-w-6xl">
            <SectionTitle>
              {L === "es" ? "Cuándo seleccionarlo" : "When to select it"}
            </SectionTitle>

            <motion.div
              className={`mt-9 grid gap-5 lg:gap-6 ${hasSelect && chips.length > 0 ? "lg:grid-cols-2" : ""}`}
              initial={reduce ? false : "hidden"}
              whileInView="show"
              viewport={{ once: true, amount: 0.2 }}
              variants={stagger(reduce, 0.12)}
            >
              {hasSelect ? (
                <motion.article
                  variants={{
                    hidden: { opacity: 0, x: reduce ? 0 : -20 },
                    show: {
                      opacity: 1,
                      x: 0,
                      transition: { duration: 0.5, ease },
                    },
                  }}
                  className="overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
                >
                  <div className="bg-[#C41E24] px-5 py-5 sm:px-6">
                    <h3 className="text-keep-white font-display text-lg font-bold text-white sm:text-xl">
                      {variant.name}
                    </h3>
                    <p className="text-keep-white mt-1.5 text-sm leading-snug text-white/90">
                      {L === "es"
                        ? "Criterios sujetos a validación de herramienta, carga y layout."
                        : "Criteria subject to tool, payload and layout validation."}
                    </p>
                  </div>
                  <motion.ul
                    className="space-y-3.5 px-6 py-5"
                    initial={reduce ? false : "hidden"}
                    whileInView="show"
                    viewport={{ once: true, amount: 0.3 }}
                    variants={stagger(reduce, 0.07)}
                  >
                    {variant.whenToSelect[L].map((item) => (
                      <motion.li
                        key={item}
                        variants={itemFade}
                        className="flex items-start gap-2.5 text-sm text-[#2b2b2b]"
                      >
                        <IconCheckFilled
                          size={20}
                          tone="red"
                          className="mt-0.5 shrink-0"
                        />
                        <span>{item}</span>
                      </motion.li>
                    ))}
                  </motion.ul>
                </motion.article>
              ) : null}

              {chips.length > 0 ? (
                <motion.article
                  variants={{
                    hidden: { opacity: 0, x: reduce ? 0 : 20 },
                    show: {
                      opacity: 1,
                      x: 0,
                      transition: { duration: 0.5, ease },
                    },
                  }}
                  className="overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
                >
                  <div className="bg-[#2B2B2B] px-5 py-5 sm:px-6">
                    <h3 className="text-keep-white font-display text-lg font-bold text-white sm:text-xl">
                      {L === "es" ? "Aplicaciones" : "Applications"}
                    </h3>
                    <p className="text-keep-white mt-1.5 text-sm leading-snug text-white/90">
                      {L === "es"
                        ? "Procesos típicos para esta plataforma, según validación HTL."
                        : "Typical processes for this platform, subject to HTL validation."}
                    </p>
                  </div>
                  <motion.div
                    className="flex flex-wrap gap-2 px-6 py-5"
                    initial={reduce ? false : "hidden"}
                    whileInView="show"
                    viewport={{ once: true, amount: 0.35 }}
                    variants={stagger(reduce, 0.05)}
                  >
                    {chips.map((chip) => (
                      <motion.span
                        key={chip}
                        variants={itemFade}
                        className="rounded-full border border-[#e5e5e5] bg-[#f7f7f7] px-3 py-1.5 text-[13px] font-medium text-[#2b2b2b] transition-colors duration-200 hover:border-[#C41E24]/35 hover:bg-[#fff5f5]"
                      >
                        {chip}
                      </motion.span>
                    ))}
                  </motion.div>
                </motion.article>
              ) : null}
            </motion.div>

            {variant.selectionCriteria ? (
              <p className="mx-auto mt-7 max-w-3xl text-center text-sm leading-relaxed text-[#555] sm:text-base">
                {variant.selectionCriteria[L]}
              </p>
            ) : null}
            {variant.availabilityNote ? (
              <motion.p
                className="mx-auto mt-3 max-w-3xl text-center text-sm text-[#777]"
                initial={reduce ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.15 }}
              >
                {variant.availabilityNote[L]}
              </motion.p>
            ) : null}
            {variant.relatedSolutions ? (
              <motion.p
                className="mx-auto mt-3 max-w-3xl text-center text-sm leading-relaxed text-[#555]"
                initial={reduce ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: 0.2 }}
              >
                {variant.relatedSolutions[L]}
              </motion.p>
            ) : null}
          </div>
        </section>
      ) : variant.selectionCriteria || variant.availabilityNote ? (
        <section className="bg-white px-4 py-10 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            {variant.selectionCriteria ? (
              <p className="text-sm leading-relaxed text-[#555] sm:text-base">
                {variant.selectionCriteria[L]}
              </p>
            ) : null}
            {variant.availabilityNote ? (
              <p className="mt-3 text-sm text-[#777]">{variant.availabilityNote[L]}</p>
            ) : null}
          </div>
        </section>
      ) : null}

      {hasSpecs || hasParts ? (
        <section
          id="product-specs"
          className="scroll-mt-36 bg-[#f7f7f7] px-4 py-12 sm:px-6 sm:py-14 lg:px-8 md:scroll-mt-40"
        >
          <div className="mx-auto max-w-6xl space-y-8">
            <SectionTitle>
              {L === "es"
                ? "Especificaciones técnicas"
                : "Technical specifications"}
            </SectionTitle>

            {hasSpecs ? (
              <motion.div
                className="overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, ease }}
              >
                <table className="w-full text-sm">
                  <tbody>
                    {variant.specs.map((row, index) => (
                      <tr
                        key={`${variant.id}-spec-${index}-${row.label.es}`}
                        className="border-t border-[#ececec] first:border-t-0"
                      >
                        <th
                          scope="row"
                          className="w-[48%] px-5 py-3.5 text-left font-medium text-[#555]"
                        >
                          {row.label[L]}
                        </th>
                        <td className="px-5 py-3.5 text-right font-display text-base font-semibold tabular-nums text-[#111]">
                          {row.value[L]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="border-t border-[#ececec] bg-[#fafafa] px-5 py-3 text-[13px] leading-relaxed text-[#777]">
                  {copy.specLegend[L]}
                </p>
              </motion.div>
            ) : null}

            {hasParts ? (
              <motion.div
                className="overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
                initial={reduce ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, ease, delay: reduce ? 0 : 0.08 }}
              >
                <div className="border-b border-[#ececec] px-5 py-4">
                  <h3 className="font-display text-base font-bold text-[#111] sm:text-lg">
                    {partsTitle}
                  </h3>
                </div>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#ececec] bg-[#fafafa] text-left text-xs uppercase tracking-wider text-[#777]">
                      <th className="px-5 py-2.5 font-semibold">{partsCol1}</th>
                      <th className="px-5 py-2.5 text-right font-semibold">
                        {L === "es" ? "No. de parte" : "Part number"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {variant.joints.map((row) => (
                      <tr
                        key={`${variant.id}-${row.position.es}-${row.partNumber}`}
                        className="border-t border-[#ececec]"
                      >
                        <th
                          scope="row"
                          className="px-5 py-3 text-left font-medium text-[#555]"
                        >
                          {row.position[L]}
                        </th>
                        <td className="px-5 py-3 text-right font-display font-semibold tabular-nums text-[#111]">
                          {row.partNumber}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <p className="border-t border-[#ececec] bg-[#fafafa] px-5 py-3 text-[13px] leading-relaxed text-[#777]">
                  {partsDisclaimer}
                </p>
              </motion.div>
            ) : null}
          </div>
        </section>
      ) : null}

      <section className="bg-white px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <SectionTitle>
            {L === "es" ? "Respaldo local HTL" : "HTL local support"}
          </SectionTitle>
          <motion.p
            className="mx-auto mt-6 max-w-3xl text-center text-sm leading-relaxed text-[#555] sm:text-base"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.5, ease }}
          >
            {variant.htlIntegration[L]}
          </motion.p>
        </div>
      </section>

      <section className="border-y border-[#e0e0e0] bg-[#f2f2f2] px-4 py-5 sm:px-6 lg:px-8">
        <motion.ul
          className="mx-auto grid max-w-6xl grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.4 }}
          variants={stagger(reduce, 0.06)}
        >
          {copy.credentials[L].map((item) => (
            <motion.li
              key={item}
              variants={itemFade}
              className="flex items-center justify-center rounded-[8px] border border-[#e0e0e0] bg-white/70 px-3 py-3 text-center text-xs font-semibold leading-snug text-[#222] sm:border-0 sm:bg-transparent"
            >
              {item}
            </motion.li>
          ))}
        </motion.ul>
      </section>

      <section className="bg-white px-4 py-8 sm:px-6 lg:px-8">
        <motion.p
          className="mx-auto max-w-3xl text-center text-[13px] leading-relaxed text-[#777]"
          initial={reduce ? false : { opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
        >
          {copy.confidentiality[L]}
        </motion.p>
      </section>

      <section className="relative overflow-hidden px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-[4.5rem]">
        <div className="pointer-events-none absolute inset-0" aria-hidden>
          <div className="absolute inset-0 bg-gradient-to-r from-[#3a0a0d] via-[#C41E24] to-[#3a0a0d]" />
          <AnimatePresence mode="sync" initial={false}>
            <motion.div
              key={variant.id}
              className="absolute inset-0 overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease }}
            >
              <RobotWatermarkField src={variant.imageSrc} />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-[#160406]/18" />
          <div className="absolute inset-y-0 left-0 w-[42%] bg-gradient-to-r from-[#3a0a0d]/70 via-[#3a0a0d]/22 to-transparent sm:w-[28%]" />
          <div className="absolute inset-y-0 right-0 w-[26%] bg-gradient-to-l from-[#3a0a0d]/62 via-[#3a0a0d]/16 to-transparent sm:w-[18%]" />
          <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#2a080a]/40 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#2a080a]/45 to-transparent" />
        </div>

        <motion.div
          className="relative mx-auto flex min-w-0 max-w-6xl flex-col items-start gap-6 sm:gap-8 lg:flex-row lg:items-center lg:justify-between"
          initial={reduce ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.45 }}
          transition={{ duration: 0.5, ease }}
        >
          <h3 className="text-keep-white max-w-xl font-display text-[clamp(1.45rem,2.6vw,2.2rem)] font-bold leading-[1.15] text-white drop-shadow-[0_2px_16px_rgba(0,0,0,0.45)]">
            {variant.ctaLabel[L]}
          </h3>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-[240px]">
            <Link
              href={quoteHref}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-[6px] bg-white px-7 py-3 text-sm font-bold text-[#1a1a1a] shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition duration-300 hover:bg-[#f3f3f3] hover:shadow-[0_10px_28px_rgba(0,0,0,0.22)] sm:w-auto"
            >
              {variant.ctaLabel[L]} →
            </Link>
            {datasheetHref ? (
              <a
                href={datasheetHref}
                target="_blank"
                rel="noopener noreferrer"
                className="text-keep-white inline-flex min-h-12 w-full items-center justify-center rounded-[6px] border border-white/90 bg-black/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-[2px] transition duration-300 hover:bg-white/12 sm:w-auto"
              >
                DataSheet →
              </a>
            ) : (
              <Link
                href={catalogHref}
                className="text-keep-white inline-flex min-h-12 w-full items-center justify-center rounded-[6px] border border-white/90 bg-black/10 px-7 py-3 text-sm font-semibold text-white backdrop-blur-[2px] transition duration-300 hover:bg-white/12 sm:w-auto"
              >
                {resolvedCatalogLabel}
              </Link>
            )}
          </div>
        </motion.div>
      </section>
    </motion.div>
  );
}
