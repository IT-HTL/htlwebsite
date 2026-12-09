"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import {
  getAllTmeManufacturerPages,
  tmeManufacturerHref,
} from "@/data/tme-manufacturers";
import { tmeLandingCopy } from "@/data/tme-landing-content";

const easOut = [0.22, 1, 0.36, 1] as const;

export function TmeManufacturerLinecard() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const pages = getAllTmeManufacturerPages();
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mx-auto max-w-2xl text-center">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-glow sm:text-xs">
          {tmeLandingCopy.linecardEyebrow[L]}
        </p>
        <p className="mt-3 font-display text-lg font-semibold tracking-tight text-heading sm:text-xl">
          {tmeLandingCopy.linecardTitle[L]}
        </p>
        <p className="mt-3 text-sm leading-relaxed text-steel sm:text-base">
          {tmeLandingCopy.linecardBody[L]}
        </p>
        <p className="mx-auto mt-5 w-fit max-w-[20rem] rounded-full border border-onSurface/12 bg-white px-4 py-2 text-center text-[13px] font-medium leading-snug text-steel shadow-[0_8px_22px_rgba(15,21,32,0.05)] sm:max-w-xl sm:px-5 sm:py-2.5 sm:text-sm">
          {tmeLandingCopy.linecardCount[L]}
        </p>
      </div>

      <ul
        className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-3.5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
        onMouseLeave={() => setActive(null)}
      >
        {pages.map((page, index) => {
          const accent = page.heroAccent ?? "#22d3ee";
          const selected = active === page.slug;
          const dimmed = active !== null && !selected;

          return (
            <motion.li
              key={page.slug}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-24px" }}
              transition={{
                duration: 0.45,
                delay: reduceMotion ? 0 : Math.min(index * 0.018, 0.42),
                ease: easOut,
              }}
              className="min-w-0"
            >
              <Link
                href={tmeManufacturerHref(page.slug)}
                aria-label={tmeLandingCopy.linecardOpen[L](page.displayName)}
                onMouseEnter={() => setActive(page.slug)}
                onFocus={() => setActive(page.slug)}
                onBlur={() => setActive(null)}
                style={{ ["--mfr" as string]: accent }}
                className={`group flex h-full min-h-[7.25rem] flex-col rounded-xl border bg-white p-3 shadow-[0_10px_28px_rgba(15,21,32,0.06)] outline-none transition duration-300 ease-out focus-visible:ring-2 focus-visible:ring-[var(--mfr)] focus-visible:ring-offset-2 focus-visible:ring-offset-void sm:min-h-[7.75rem] sm:p-3.5 ${
                  selected
                    ? "-translate-y-1 border-[var(--mfr)] shadow-[0_16px_36px_color-mix(in_srgb,var(--mfr)_32%,transparent)]"
                    : "border-black/[0.08] hover:-translate-y-1 hover:border-[var(--mfr)] hover:shadow-[0_16px_36px_color-mix(in_srgb,var(--mfr)_28%,transparent)]"
                } ${dimmed ? "scale-[0.985] opacity-45" : "opacity-100"}`}
              >
                <span
                  className={`mb-2 block h-0.5 origin-left rounded-full bg-[var(--mfr)] transition-all duration-300 ${
                    selected ? "w-full" : "w-8 group-hover:w-full"
                  }`}
                  aria-hidden
                />
                <span className="flex min-h-12 flex-1 items-center justify-center px-1">
                  <Image
                    src={page.logoSrc}
                    alt=""
                    width={220}
                    height={88}
                    unoptimized
                    className={`h-10 w-full object-contain transition duration-300 sm:h-11 ${
                      selected ? "scale-[1.04]" : "group-hover:scale-[1.04]"
                    }`}
                  />
                </span>
                <span
                  className={`mt-2 line-clamp-2 text-center text-[10px] font-semibold uppercase leading-tight tracking-[0.08em] transition duration-300 sm:text-[11px] ${
                    selected
                      ? "text-[var(--mfr)]"
                      : "text-[#1a1f2b] group-hover:text-[var(--mfr)]"
                  }`}
                >
                  {page.displayName}
                </span>
              </Link>
            </motion.li>
          );
        })}
      </ul>
    </div>
  );
}
