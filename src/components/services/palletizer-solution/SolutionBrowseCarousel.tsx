"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, Scale, Timer, ArrowUpDown } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { CONFIG_RECOMMENDATIONS, palletizerSolution } from "@/data/palletizer-solution-content";

const ROTATE_MS = 5200;

const SERIES_LABEL = {
  pe: "PE Series",
  ax: "AX Series",
  palready: "PalReady",
} as const;

type Locale = "es" | "en";

export function SolutionBrowseCarousel({ locale }: { locale: Locale }) {
  const reduce = useReducedMotion();
  const copy = palletizerSolution.configurator.recommendation;
  const catalog = palletizerSolution.catalog;
  const items = CONFIG_RECOMMENDATIONS;
  const count = items.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const dragX = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) => {
      setIndex((current) => (current + delta + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (reduce || paused) return;
    const id = window.setInterval(() => go(1), ROTATE_MS);
    return () => window.clearInterval(id);
  }, [reduce, paused, go, index]);

  const item = items[index];
  const numberLocale = locale === "es" ? "es-MX" : "en-US";

  return (
    <div
      className="space-y-4"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <p className="text-sm leading-relaxed text-muted">{copy.portfolioNote[locale]}</p>

      <div
        className="overflow-hidden rounded-xl border border-[rgb(var(--on-surface-rgb)/0.1)] bg-void"
        onPointerDown={(event) => {
          if (event.pointerType === "mouse" && event.button !== 0) return;
          dragX.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (dragX.current == null) return;
          const delta = event.clientX - dragX.current;
          dragX.current = null;
          if (delta > 48) go(-1);
          else if (delta < -48) go(1);
        }}
        onPointerCancel={() => {
          dragX.current = null;
        }}
      >
        <div className="h-0.5 bg-[rgb(var(--on-surface-rgb)/0.08)]" aria-hidden>
          {!reduce && !paused ? (
            <motion.div
              key={index}
              className="h-full bg-accent"
              initial={{ width: "0%" }}
              animate={{ width: "100%" }}
              transition={{ duration: ROTATE_MS / 1000, ease: "linear" }}
            />
          ) : null}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={item.id}
            initial={reduce ? false : { opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduce ? undefined : { opacity: 0, x: -24 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            aria-roledescription={locale === "es" ? "diapositiva" : "slide"}
            aria-label={`${index + 1} / ${count}. ${item.name}`}
          >
            <div className="relative h-36 sm:h-44">
              <Image
                src={item.image}
                alt=""
                fill
                className="object-cover object-center"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-void via-void/20 to-transparent" />
              <p className="absolute bottom-3 left-3 right-3 font-display text-2xl font-black tracking-tight text-white">
                {item.name}
              </p>
            </div>
            <div className="space-y-3 p-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-accent px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-keep-white">
                  {SERIES_LABEL[item.series]}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                  {item.badge[locale]}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-muted">{item.body[locale]}</p>
              <dl className="grid grid-cols-3 gap-2 border-t border-[rgb(var(--on-surface-rgb)/0.08)] pt-3 text-heading">
                <div>
                  <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                    <Scale className="size-3 text-accent" aria-hidden />
                    kg
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold">{item.payloadKg}</dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                    <ArrowUpDown className="size-3 text-accent" aria-hidden />
                    mm
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold">
                    {item.heightMm.toLocaleString(numberLocale)}
                  </dd>
                </div>
                <div>
                  <dt className="flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wide text-muted">
                    <Timer className="size-3 text-accent" aria-hidden />
                    c/min
                  </dt>
                  <dd className="mt-0.5 text-sm font-bold">{item.cyclesMin}</dd>
                </div>
              </dl>
            </div>
          </motion.article>
        </AnimatePresence>
      </div>

      <div className="flex items-center justify-between gap-1">
        <button
          type="button"
          onClick={() => go(-1)}
          className="inline-flex size-11 items-center justify-center rounded-full border border-[rgb(var(--on-surface-rgb)/0.14)] text-heading transition hover:border-accent/40 hover:text-accent"
          aria-label={copy.slidePrev[locale]}
        >
          <ChevronLeft className="size-4" />
        </button>
        <div className="flex flex-wrap items-center justify-center gap-1.5" role="tablist">
          {items.map((entry, dot) => {
            const selected = dot === index;
            return (
              <button
                key={entry.id}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-label={entry.name}
                onClick={() => setIndex(dot)}
                className="inline-flex h-11 w-6 items-center justify-center"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all ${
                    selected ? "w-6 bg-accent" : "w-1.5 bg-[rgb(var(--on-surface-rgb)/0.28)]"
                  }`}
                />
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          className="inline-flex size-11 items-center justify-center rounded-full border border-[rgb(var(--on-surface-rgb)/0.14)] text-heading transition hover:border-accent/40 hover:text-accent"
          aria-label={copy.slideNext[locale]}
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <p className="text-[11px] leading-relaxed text-muted">{catalog.disclaimer[locale]}</p>
    </div>
  );
}
