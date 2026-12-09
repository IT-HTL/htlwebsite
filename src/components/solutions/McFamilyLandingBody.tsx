"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye } from "lucide-react";
import Link from "next/link";

import { ProductCatalogGrid } from "@/components/solutions/ProductCatalogGrid";
import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import {
  MC_FAMILY_LANDING,
  MC_FAMILY_LINEUP,
  mcQuoteHref,
} from "@/data/mc-landing-content";
import type { ShowcaseRobot } from "@/data/robots";
import { UR_E_SERIES_HTL_BLOCK } from "@/data/ur-e-series-content";
import { mirSolutionProductPath } from "@/lib/mir-solution-routes";

const ease = [0.16, 1, 0.3, 1] as const;
const WATERMARK_COUNT = 56;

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

function stagger(reduce: boolean | null, delay = 0.08) {
  return {
    hidden: {},
    show: { transition: { staggerChildren: reduce ? 0 : delay } },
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

type McFamilyLandingBodyProps = {
  catalogRobots: ShowcaseRobot[];
};

export function McFamilyLandingBody({ catalogRobots }: McFamilyLandingBodyProps) {
  const { locale } = useLanguage();
  const reduce = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const copy = UR_E_SERIES_HTL_BLOCK;
  const family = MC_FAMILY_LANDING;
  const quoteHref = mcQuoteHref(L);
  const itemFade = fadeUp(reduce);

  return (
    <motion.div
      className="bg-white text-[#1a1a1a]"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
    >
      <section
        id="mc-lineup"
        className="scroll-mt-36 bg-[#f7f7f7] px-4 py-12 sm:px-6 sm:py-14 lg:px-8 md:scroll-mt-40"
      >
        <div className="mx-auto max-w-6xl space-y-8">
          <SectionTitle>
            {L === "es" ? "Selección rápida de modelos" : "Quick model selection"}
          </SectionTitle>

          <motion.div
            className="overflow-x-auto rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease }}
          >
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-[#ececec] bg-[#fafafa] text-left text-xs uppercase tracking-wider text-[#777]">
                  <th className="px-4 py-3 font-semibold sm:px-5">
                    {L === "es" ? "Modelo" : "Model"}
                  </th>
                  <th className="px-4 py-3 font-semibold sm:px-5">
                    {L === "es" ? "No. de parte" : "Part number"}
                  </th>
                  <th className="px-4 py-3 font-semibold sm:px-5">
                    {L === "es" ? "Base móvil" : "Mobile base"}
                  </th>
                  <th className="px-4 py-3 font-semibold sm:px-5">
                    {L === "es" ? "Brazo" : "Arm"}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold sm:px-5">
                    {L === "es" ? "Carga nominal" : "Nominal payload"}
                  </th>
                  <th className="px-4 py-3 text-right font-semibold sm:px-5">
                    {L === "es" ? "Alcance" : "Reach"}
                  </th>
                  <th className="px-4 py-3 text-center font-semibold sm:px-5">
                    {L === "es" ? "Ver" : "View"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {MC_FAMILY_LINEUP.map((row) => {
                  const href = mirSolutionProductPath(row.slug, L);
                  return (
                    <tr
                      key={row.slug}
                      className="border-t border-[#ececec] transition-colors hover:bg-[#fff5f5]"
                    >
                      <th
                        scope="row"
                        className="px-4 py-3.5 text-left font-display font-semibold text-[#111] sm:px-5"
                      >
                        {row.name}
                      </th>
                      <td className="px-4 py-3.5 font-display font-semibold tabular-nums text-[#111] sm:px-5">
                        {row.partNumber}
                      </td>
                      <td className="px-4 py-3.5 text-[#555] sm:px-5">
                        {row.base}
                      </td>
                      <td className="px-4 py-3.5 text-[#555] sm:px-5">
                        {row.arm}
                      </td>
                      <td className="px-4 py-3.5 text-right font-display font-semibold tabular-nums text-[#111] sm:px-5">
                        {row.armPayload}
                      </td>
                      <td className="px-4 py-3.5 text-right font-display font-semibold tabular-nums text-[#111] sm:px-5">
                        {row.armReach}
                      </td>
                      <td className="px-4 py-3.5 text-center sm:px-5">
                        <Link
                          href={href}
                          aria-label={
                            L === "es"
                              ? `Ver landing de ${row.name}`
                              : `View ${row.name} landing`
                          }
                          title={
                            L === "es"
                              ? `Ver ficha de ${row.name}`
                              : `View ${row.name} page`
                          }
                          className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#e5e5e5] bg-[#f7f7f7] text-[#C41E24] transition hover:border-[#C41E24]/40 hover:bg-[#fff5f5]"
                        >
                          <Eye className="h-4 w-4" aria-hidden />
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            <p className="border-t border-[#ececec] bg-[#fafafa] px-5 py-3 text-[13px] leading-relaxed text-[#777]">
              {family.capacityNote[L]}
            </p>
          </motion.div>
        </div>
      </section>

      {catalogRobots.length > 0 ? (
        <section className="bg-white px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
          <div className="mx-auto max-w-6xl">
            <ProductCatalogGrid
              robots={catalogRobots}
              getProductPath={(slug, loc) =>
                mirSolutionProductPath(
                  slug as Parameters<typeof mirSolutionProductPath>[0],
                  loc,
                )
              }
              title={{
                es: "Modelos Mobile Cobot",
                en: "Mobile Cobot models",
              }}
              description={{
                es: "Seleccione un modelo para ver la ficha validada con P/N, base, brazo y especificaciones.",
                en: "Select a model to open the validated page with P/N, base, arm and specifications.",
              }}
            />
          </div>
        </section>
      ) : null}

      <section
        id="mc-integration"
        className="scroll-mt-36 bg-white px-4 py-12 sm:px-6 sm:py-14 lg:px-8 md:scroll-mt-40"
      >
        <div className="mx-auto max-w-6xl">
          <SectionTitle>
            {L === "es" ? "Respaldo e integración HTL" : "HTL support and integration"}
          </SectionTitle>

          <motion.div
            className="mt-9 grid gap-5 lg:grid-cols-2 lg:gap-6"
            initial={reduce ? false : "hidden"}
            whileInView="show"
            viewport={{ once: true, amount: 0.2 }}
            variants={stagger(reduce, 0.12)}
          >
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
                  {L === "es" ? "Integración HTL" : "HTL integration"}
                </h3>
                <p className="text-keep-white mt-1.5 text-sm leading-snug text-white/90">
                  Global System Integrator · Teradyne Robotics
                </p>
              </div>
              <p className="px-6 py-5 text-sm leading-relaxed text-[#2b2b2b]">
                {family.gsiNote[L]}
              </p>
            </motion.article>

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
                  {L === "es" ? "Respaldo local HTL" : "HTL local support"}
                </h3>
                <p className="text-keep-white mt-1.5 text-sm leading-snug text-white/90">
                  {L === "es"
                    ? "Suministro, ingeniería y continuidad operativa."
                    : "Supply, engineering and operational continuity."}
                </p>
              </div>
              <p className="px-6 py-5 text-sm leading-relaxed text-[#2b2b2b]">
                {copy.support[L]}
              </p>
            </motion.article>
          </motion.div>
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
              className="absolute inset-0 overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease }}
            >
              <RobotWatermarkField src={family.imageSrc} />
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
            {family.ctaLabel[L]}
          </h3>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:min-w-[240px]">
            <Link
              href={quoteHref}
              className="inline-flex min-h-12 w-full items-center justify-center rounded-[6px] bg-white px-7 py-3 text-sm font-bold text-[#1a1a1a] shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition duration-300 hover:bg-[#f3f3f3] hover:shadow-[0_10px_28px_rgba(0,0,0,0.22)] sm:w-auto"
            >
              {family.ctaLabel[L]} →
            </Link>
          </div>
        </motion.div>
      </section>
    </motion.div>
  );
}
