"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpDown,
  ArrowUpRight,
  Info,
  Scale,
  Timer,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

import {
  Eyebrow,
  Reveal,
  SectionShell,
  techCardClass,
} from "@/components/services/palletizer-solution/ui";
import { useLanguage } from "@/contexts/language-context";
import {
  PALLETIZER_CONFIGS_SECTION_ID,
  palletizerSolution,
} from "@/data/palletizer-solution-content";
import {
  PALLETIZER_EVALUATION_HREF,
  scrollToPalletizerEvaluation,
} from "@/lib/palletizer-scroll";

type FilterId = "all" | "ax" | "pe" | "palready";

export function ConfigurationsCatalog() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = palletizerSolution.catalog;
  const [filter, setFilter] = useState<FilterId>("all");

  const items = useMemo(
    () =>
      filter === "all"
        ? t.items
        : t.items.filter((item) => item.series === filter),
    [filter, t.items],
  );

  return (
    <SectionShell
      id={PALLETIZER_CONFIGS_SECTION_ID}
      className="scroll-mt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset))] bg-night py-16 sm:py-20"
    >
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <Reveal className="space-y-2">
          <Eyebrow>{t.eyebrow[L]}</Eyebrow>
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-heading sm:text-3xl lg:text-[2rem]">
            {t.title[L]}
          </h2>
          <p className="max-w-xl text-sm text-muted">{t.subtitle[L]}</p>
        </Reveal>

        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          {t.filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id as FilterId)}
                className={`rounded-lg px-3.5 py-2 uppercase tracking-wider transition ${
                  active
                    ? "bg-accent text-keep-white shadow-[0_8px_24px_rgb(var(--accent-rgb)/0.35)]"
                    : "border border-[rgb(var(--on-surface-rgb)/0.12)] bg-graphite text-muted hover:border-accent/30 hover:text-heading"
                }`}
              >
                {f.label[L]}
              </button>
            );
          })}
        </div>
      </div>

      <motion.div
        layout
        className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {items.map((item, i) => (
            <motion.article
              key={item.id}
              layout
              initial={reduce ? false : { opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.3, delay: reduce ? 0 : i * 0.035 }}
              className={`${techCardClass} relative flex flex-col p-5 ${
                item.highlight
                  ? "border-accent/40 ring-1 ring-accent/20"
                  : ""
              }`}
            >
              {item.highlight && (
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-accent to-transparent"
                  aria-hidden
                />
              )}
              <div className="flex flex-1 flex-col space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`inline-block rounded-md px-2 py-1 text-[10px] font-bold uppercase tracking-wider ${
                      item.highlight
                        ? "bg-accent text-keep-white"
                        : "bg-[rgb(var(--on-surface-rgb)/0.08)] text-muted"
                    }`}
                  >
                    {item.badge[L]}
                  </span>
                  <a
                    href={PALLETIZER_EVALUATION_HREF}
                    onClick={scrollToPalletizerEvaluation}
                    className="flex size-9 items-center justify-center rounded-full border border-[rgb(var(--on-surface-rgb)/0.12)] text-muted transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent"
                    aria-label={item.name}
                  >
                    <ArrowUpRight className="size-4" />
                  </a>
                </div>

                <div className="relative h-40 overflow-hidden rounded-xl border border-[rgb(var(--on-surface-rgb)/0.08)] bg-void sm:h-44">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover object-center transition duration-500 group-hover/card:scale-[1.05]"
                    sizes="(max-width: 768px) 100vw, 33vw"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void/85 via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-2.5 rounded bg-black/45 px-2 py-0.5 font-mono text-[10px] text-white/80 backdrop-blur-sm">
                    {item.mono}
                  </div>
                </div>

                <div className="flex-1">
                  <h3 className="font-display text-xl font-extrabold text-heading">
                    {item.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-muted">
                    {item.body[L]}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-t border-[rgb(var(--on-surface-rgb)/0.1)] pt-3.5 text-xs text-heading/90">
                  <div className="flex items-center gap-1.5">
                    <Scale className="size-3.5 text-accent" />
                    <span className="font-bold">{item.payloadKg} kg</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ArrowUpDown className="size-3.5 text-accent" />
                    <span>
                      {item.heightMm.toLocaleString(
                        L === "es" ? "es-MX" : "en-US",
                      )}{" "}
                      mm
                    </span>
                  </div>
                  <div className="col-span-2 flex items-center gap-1.5">
                    <Timer className="size-3.5 text-accent" />
                    <span>
                      {item.cyclesMin}{" "}
                      {L === "es" ? "ciclos/min" : "cycles/min"}
                    </span>
                  </div>
                </div>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>

      <Reveal className="mt-8 flex items-start gap-2.5 rounded-xl border border-[rgb(var(--on-surface-rgb)/0.1)] bg-graphite/60 p-3.5 text-xs text-muted sm:text-[13px]">
        <Info className="mt-0.5 size-4 shrink-0 text-accent" />
        <span>{t.disclaimer[L]}</span>
      </Reveal>
    </SectionShell>
  );
}
