"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Eye } from "lucide-react";
import Link from "next/link";

import { ProductCatalogGrid } from "@/components/solutions/ProductCatalogGrid";
import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import {
  ROBOTIQ_FAMILY_LANDING,
  ROBOTIQ_FAMILY_LINEUP,
  getRobotiqFamilyCatalogRobots,
  robotiqQuoteHref,
} from "@/data/robotiq-landing-content";
import { UR_E_SERIES_HTL_BLOCK } from "@/data/ur-e-series-content";
import {
  robotiqProductPath,
  type RobotiqProductSlug,
} from "@/lib/robotiq-product-routes";

const ease = [0.22, 1, 0.36, 1] as const;
const WATERMARK_COUNT = 56;

function fadeUp(reduce: boolean | null) {
  return {
    hidden: { opacity: 0, y: reduce ? 0 : 18 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease },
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
      initial={reduce ? false : { opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.65 }}
      transition={{ duration: 0.45, ease }}
    >
      <motion.span
        className="h-px max-w-[60px] flex-1 origin-right bg-[#C41E24] sm:max-w-[180px]"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.65 }}
        transition={{ duration: 0.55, ease, delay: 0.08 }}
      />
      <h2 className="max-w-[min(100%,22rem)] text-balance text-center font-display text-base font-bold uppercase tracking-[0.04em] text-[#111] sm:max-w-none sm:text-xl lg:text-2xl">
        {children}
      </h2>
      <motion.span
        className="h-px max-w-[60px] flex-1 origin-left bg-[#C41E24] sm:max-w-[180px]"
        initial={reduce ? false : { scaleX: 0 }}
        whileInView={{ scaleX: 1 }}
        viewport={{ once: true, amount: 0.65 }}
        transition={{ duration: 0.55, ease, delay: 0.08 }}
      />
    </motion.div>
  );
}

function ProductWatermarkField({ src }: { src: string }) {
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

export function RobotiqFamilyLandingBody() {
  const { locale } = useLanguage();
  const reduce = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const copy = UR_E_SERIES_HTL_BLOCK;
  const family = ROBOTIQ_FAMILY_LANDING;
  const quoteHref = robotiqQuoteHref(L);
  const catalogRobots = getRobotiqFamilyCatalogRobots();
  const itemFade = fadeUp(reduce);
  const watermarkSrc = catalogRobots[0]?.imageSrc ?? family.imageSrc;

  return (
    <motion.div
      className="bg-white text-[#1a1a1a]"
      initial={reduce ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
    >
      <section
        id="robotiq-lineup"
        className="scroll-mt-36 bg-[#f7f7f7] px-4 py-12 sm:px-6 sm:py-14 lg:px-8 md:scroll-mt-40"
      >
        <div className="mx-auto max-w-6xl space-y-8">
          <SectionTitle>
            {L === "es"
              ? "Selección rápida de productos"
              : "Quick product selection"}
          </SectionTitle>

          <motion.p
            className="mx-auto max-w-3xl text-center text-sm leading-relaxed text-[#555]"
            initial={reduce ? false : { opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.45, ease }}
          >
            {family.familiesNote[L]}
          </motion.p>

          <motion.div
            className="overflow-x-auto rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
            initial={reduce ? false : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease }}
          >
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b border-[#ececec] bg-[#fafafa] text-left text-xs uppercase tracking-wider text-[#777]">
                  <th className="px-4 py-3 font-semibold sm:px-5">
                    {L === "es" ? "Producto" : "Product"}
                  </th>
                  <th className="px-4 py-3 font-semibold sm:px-5">
                    {L === "es" ? "Familia" : "Family"}
                  </th>
                  <th className="px-4 py-3 font-semibold sm:px-5">
                    {L === "es" ? "No. de parte" : "Part number"}
                  </th>
                  <th className="px-4 py-3 text-center font-semibold sm:px-5">
                    {L === "es" ? "Ver" : "View"}
                  </th>
                </tr>
              </thead>
              <tbody>
                {ROBOTIQ_FAMILY_LINEUP.map((row) => {
                  const href = robotiqProductPath(row.slug, L);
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
                      <td className="px-4 py-3.5 text-[#555] sm:px-5">
                        {row.family[L]}
                      </td>
                      <td className="px-4 py-3.5 font-display font-semibold tabular-nums text-[#111] sm:px-5">
                        {row.partNumber}
                      </td>
                      <td className="px-4 py-3.5 text-center sm:px-5">
                        <Link
                          href={href}
                          aria-label={
                            L === "es"
                              ? `Ver landing de ${row.name}`
                              : `View ${row.name} landing`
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
          </motion.div>
        </div>
      </section>

      <section className="bg-white px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <ProductCatalogGrid
            id="partner-families"
            robots={catalogRobots}
            getProductPath={(slug, loc) =>
              robotiqProductPath(slug as RobotiqProductSlug, loc)
            }
            title={{
              es: "Familias",
              en: "Families",
            }}
            description={{
              es: "Seleccione un producto principal para ver imagen, información previa y la landing validada con P/N, ficha técnica y CTA.",
              en: "Select a principal product to see image, preview info and the validated landing with P/N, datasheet and CTA.",
            }}
          />
        </div>
      </section>

      <section
        id="robotiq-integration"
        className="scroll-mt-36 bg-white px-4 py-12 sm:px-6 sm:py-14 lg:px-8 md:scroll-mt-40"
      >
        <div className="mx-auto max-w-6xl">
          <SectionTitle>
            {L === "es"
              ? "Respaldo e integración HTL"
              : "HTL support and integration"}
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
                  Robotiq Expert Partner 2026
                </p>
              </div>
              <p className="px-6 py-5 text-sm leading-relaxed text-[#2b2b2b]">
                {family.expertNote[L]}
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
              <ProductWatermarkField src={watermarkSrc} />
            </motion.div>
          </AnimatePresence>
          <div className="absolute inset-0 bg-[#160406]/18" />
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
              className="inline-flex min-h-12 w-full items-center justify-center rounded-[6px] bg-white px-7 py-3 text-sm font-bold text-[#1a1a1a] shadow-[0_8px_24px_rgba(0,0,0,0.18)] transition duration-300 hover:bg-[#f3f3f3] sm:w-auto"
            >
              {family.ctaLabel[L]} →
            </Link>
          </div>
        </motion.div>
      </section>
    </motion.div>
  );
}
