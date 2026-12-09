"use client";

import { motion, useReducedMotion } from "framer-motion";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import type { UrESeriesVariantContent } from "@/data/ur-e-series-content";

const easOut = [0.22, 1, 0.36, 1] as const;

type UrPredecessorToggleProps = {
  current: UrESeriesVariantContent;
  predecessor: UrESeriesVariantContent;
  showingPredecessor: boolean;
  onSelect: (showPredecessor: boolean) => void;
};

export function UrPredecessorToggle({
  current,
  predecessor,
  showingPredecessor,
  onSelect,
}: UrPredecessorToggleProps) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  const hint = showingPredecessor
    ? L === "es"
      ? `Está consultando el ${predecessor.name}, antecesor de ${current.name}, en esta misma ficha.`
      : `You are viewing the ${predecessor.name}, predecessor of the ${current.name}, on this same page.`
    : L === "es"
      ? `El ${predecessor.name} comparte esta ficha con el ${current.name}.`
      : `The ${predecessor.name} shares this page with the ${current.name}.`;

  const tabClass = (active: boolean) =>
    `relative z-10 min-h-11 flex-1 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors duration-200 sm:flex-none sm:min-w-[8.5rem] ${
      active ? "text-void" : "text-steel hover:bg-onSurface/8 hover:text-frost"
    }`;

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: easOut }}
      className="max-w-xl"
    >
      <p className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-steel/80 sm:text-xs">
        {L === "es" ? "Modelo en esta ficha" : "Model on this page"}
      </p>
      <div
        role="tablist"
        aria-label={
          L === "es"
            ? `Seleccionar ${current.name} o ${predecessor.name}`
            : `Select ${current.name} or ${predecessor.name}`
        }
        className="relative flex w-full gap-1 rounded-2xl border border-onSurface/10 bg-graphite/45 p-1 shadow-glass backdrop-blur-xl sm:w-auto"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!showingPredecessor}
          className={tabClass(!showingPredecessor)}
          onClick={() => onSelect(false)}
        >
          {!showingPredecessor ? (
            <motion.span
              layoutId="ur-e-series-tab"
              className="absolute inset-0 -z-10 rounded-xl bg-accent shadow-accent-glow"
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 420, damping: 34 }
              }
            />
          ) : null}
          {current.name}
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={showingPredecessor}
          className={tabClass(showingPredecessor)}
          onClick={() => onSelect(true)}
        >
          {showingPredecessor ? (
            <motion.span
              layoutId="ur-e-series-tab"
              className="absolute inset-0 -z-10 rounded-xl bg-accent shadow-accent-glow"
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 420, damping: 34 }
              }
            />
          ) : null}
          {predecessor.name}
        </button>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-steel sm:text-sm" aria-live="polite">
        {hint}
      </p>
    </motion.div>
  );
}
