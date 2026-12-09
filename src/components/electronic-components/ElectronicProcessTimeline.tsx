"use client";

/**
 * Línea de tiempo EC: espina vertical, pasos en grid, flecha en espina que avanza
 * paso a paso (discreta) y flechas estáticas entre tarjetas.
 */

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowDown,
  Boxes,
  ChevronRight,
  ClipboardCheck,
  ClipboardList,
  FileCheck2,
  HelpCircle,
  Mail,
  Plane,
  Truck,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

import type { Locale } from "@/data/navigation";

const easScroll = [0.16, 1, 0.3, 1] as const;
const VIEWPORT_FOCUS_RATIO = 0.42;

const PROCESS_STEP_ICONS: LucideIcon[] = [
  Mail,
  ClipboardList,
  ClipboardCheck,
  Boxes,
  Plane,
  Truck,
  FileCheck2,
];

export type ElectronicProcessStep = {
  readonly label: Record<Locale, string>;
  readonly detail: Record<Locale, string>;
};

type Props = {
  locale: Locale;
  title: Record<Locale, string>;
  intro: Record<Locale, string>;
  steps: readonly ElectronicProcessStep[];
};

/** Flecha fija entre tarjetas consecutivas (sin texto ni animación de scroll). */
function CardFlowArrow() {
  return (
    <div
      className="relative py-3 sm:py-4 md:grid md:grid-cols-12 md:gap-8 md:py-5 lg:gap-10"
      aria-hidden
    >
      <div className="hidden md:col-span-4 md:block" />
      <div className="flex flex-col items-center md:col-span-8">
        <div className="h-4 w-px bg-gradient-to-b from-accent/40 to-accent/15 sm:h-5" />
        <div className="flex h-8 w-8 items-center justify-center rounded-full border border-onSurface/12 bg-onSurface/4">
          <ArrowDown
            className="h-4 w-4 text-accent/80"
            strokeWidth={2.25}
          />
        </div>
        <div className="h-4 w-px bg-gradient-to-b from-accent/15 to-transparent sm:h-5" />
      </div>
    </div>
  );
}

function pickStepFromViewport(stepIds: string[]): number {
  const focusY = window.innerHeight * VIEWPORT_FOCUS_RATIO;
  let best = 0;
  let bestDist = Number.POSITIVE_INFINITY;

  for (let i = 0; i < stepIds.length; i++) {
    const el = document.getElementById(stepIds[i]);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const center = rect.top + rect.height * 0.5;
    const dist = Math.abs(center - focusY);
    if (dist < bestDist) {
      bestDist = dist;
      best = i;
    }
  }

  return best;
}

export function ElectronicProcessTimeline({
  locale,
  title,
  intro,
  steps,
}: Props) {
  const reduceMotion = useReducedMotion();
  const L = locale;

  const timelineRef = useRef<HTMLDivElement>(null);
  const markerRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const stepIdsRef = useRef<string[]>([]);
  const activeStepRef = useRef(0);
  const rafRef = useRef(0);

  const [activeStep, setActiveStep] = useState(0);
  const [markerTops, setMarkerTops] = useState<number[]>([]);

  stepIdsRef.current = steps.map((_, i) => `ec-proceso-paso-${i}`);

  const measureMarkerTops = useCallback(() => {
    const container = timelineRef.current;
    if (!container) return;

    requestAnimationFrame(() => {
      const tops = markerRefs.current.map((marker) => {
        if (!marker) return 0;
        return marker.offsetTop + marker.offsetHeight / 2;
      });
      setMarkerTops(tops);
    });
  }, []);

  const syncActiveStep = useCallback(() => {
    const next = pickStepFromViewport(stepIdsRef.current);
    if (next === activeStepRef.current) return;
    activeStepRef.current = next;
    setActiveStep(next);
  }, []);

  useLayoutEffect(() => {
    measureMarkerTops();
  }, [measureMarkerTops, steps.length]);

  useEffect(() => {
    const container = timelineRef.current;
    if (!container) return;

    const ro = new ResizeObserver(() => {
      measureMarkerTops();
    });
    ro.observe(container);
    return () => ro.disconnect();
  }, [measureMarkerTops]);

  useEffect(() => {
    const onScroll = () => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(syncActiveStep);
    };

    const onResize = () => {
      measureMarkerTops();
      syncActiveStep();
    };

    syncActiveStep();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [syncActiveStep, measureMarkerTops]);

  const spineArrowTop = markerTops[activeStep] ?? 0;
  const spineFillPct =
    markerTops.length > 1 && markerTops[activeStep] != null
      ? `${Math.min(100, (markerTops[activeStep]! / Math.max(markerTops[markerTops.length - 1]!, 1)) * 100)}%`
      : "0%";

  return (
    <section id="ec-proceso" className="relative scroll-mt-36 md:scroll-mt-40">
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px", amount: 0.2 }}
        transition={{ duration: 0.6, ease: easScroll }}
        className="mx-auto max-w-3xl text-center sm:text-left"
      >
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-accent-glow">
          {L === "es" ? "Proceso" : "Process"}
        </p>
        <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl md:text-4xl">
          {title[L]}
        </h2>
        <p className="mt-5 text-sm leading-relaxed text-steel sm:text-base md:max-w-2xl">
          {intro[L]}
        </p>
      </motion.div>

      <div ref={timelineRef} className="relative mt-12 md:mt-16">
        <div
          className="pointer-events-none absolute left-[1.125rem] top-0 hidden h-full w-px bg-onSurface/12 md:left-[1.7rem] md:block"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute left-[1.125rem] top-0 hidden w-px origin-top bg-gradient-to-b from-accent via-accent-glow to-accent/40 transition-[height] duration-500 ease-out md:left-[1.7rem] md:block"
          style={{ height: spineFillPct }}
          aria-hidden
        />

        {/* Flecha en espina: salta de paso en paso (no sigue scroll continuo) */}
        <div
          className="pointer-events-none absolute left-0 z-20 hidden md:block"
          style={{
            top: spineArrowTop,
            transform: "translateY(-50%)",
            transition: reduceMotion
              ? "none"
              : "top 0.45s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
          aria-hidden
        >
          <div className="flex items-center pl-[0.55rem] lg:pl-[0.85rem]">
            <span className="flex h-3 w-3 shrink-0 rounded-full bg-accent shadow-glow-dot" />
            <span className="mx-1 h-px w-4 bg-accent/60" />
            <ChevronRight
              className="h-6 w-6 shrink-0 text-accent-glow"
              strokeWidth={2.25}
            />
          </div>
        </div>

        <ol className="relative space-y-8 sm:space-y-10 md:space-y-12">
          {steps.map((step, i) => {
            const n = steps.length;
            const fromLeft = i % 2 === 0;
            const StepIcon = PROCESS_STEP_ICONS[i] ?? HelpCircle;
            const isActive = i === activeStep;
            const isPast = i < activeStep;

            return (
              <li
                key={`ec-process-step-${i}`}
                id={`ec-proceso-paso-${i}`}
                className="relative scroll-mt-36 md:scroll-mt-40"
              >
                <motion.div
                  initial={
                    reduceMotion ? false : { opacity: 0, y: 32, filter: "blur(5px)" }
                  }
                  whileInView={
                    reduceMotion
                      ? undefined
                      : {
                          opacity: 1,
                          y: 0,
                          filter: "blur(0px)",
                          transition: {
                            duration: 0.62,
                            ease: easScroll,
                            delay: i * 0.03,
                          },
                        }
                  }
                  viewport={{ once: true, margin: "-70px 0px -120px 0px" }}
                >
                  <div className="md:grid md:grid-cols-12 md:gap-8 lg:gap-10">
                    <div className="relative md:col-span-4">
                      <div className="flex flex-col gap-4 sm:flex-row md:block md:pl-0 lg:gap-6">
                        <div className="flex shrink-0 items-start gap-2 sm:gap-2.5">
                          <span
                            ref={(el) => {
                              markerRefs.current[i] = el;
                            }}
                            data-timeline-marker
                            className={`relative z-[1] flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 bg-void text-xs font-bold shadow-glow-dot transition-colors duration-300 sm:h-12 sm:w-12 sm:text-sm ${
                              isActive
                                ? "border-accent bg-accent/15 text-accent-glow ring-2 ring-accent/35"
                                : isPast
                                  ? "border-accent/35 text-accent-glow/80"
                                  : "border-accent/50 text-accent-glow"
                            }`}
                            aria-hidden
                          >
                            {(i + 1).toString().padStart(2, "0")}
                          </span>
                          <span
                            className={`relative z-[1] flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-onSurface/5 text-accent shadow-inner transition-colors duration-300 sm:h-12 sm:w-12 md:rounded-2xl ${
                              isActive
                                ? "border-accent/45 bg-accent/10"
                                : "border-onSurface/10"
                            }`}
                            aria-hidden
                          >
                            <StepIcon
                              className="h-5 w-5 shrink-0 sm:h-[1.35rem] sm:w-[1.35rem]"
                              aria-hidden
                            />
                          </span>
                        </div>
                        <div className="min-w-0 md:mt-6">
                          <p
                            className={`font-mono text-[10px] font-semibold uppercase tracking-[0.2em] sm:text-[11px] ${
                              isActive ? "text-accent-glow" : "text-accent-glow/70"
                            }`}
                          >
                            {L === "es" ? "Paso" : "Step"} {i + 1}/{n}
                          </p>
                          <motion.h3
                            className={`mt-2 hidden font-display text-xl font-semibold tracking-tight sm:text-[1.35rem] md:block lg:text-[1.5rem] ${
                              isActive ? "text-heading" : "text-steel"
                            }`}
                            initial={
                              reduceMotion
                                ? false
                                : { opacity: 0, x: fromLeft ? -16 : 16 }
                            }
                            whileInView={
                              reduceMotion ? undefined : { opacity: 1, x: 0 }
                            }
                            viewport={{ once: true, margin: "-40px" }}
                            transition={{
                              duration: 0.5,
                              ease: easScroll,
                              delay: 0.06,
                            }}
                          >
                            {step.label[L]}
                          </motion.h3>
                        </div>
                      </div>
                    </div>

                    <div
                      className={`mt-6 rounded-2xl border p-4 shadow-glass backdrop-blur-xl transition-colors duration-300 sm:p-6 md:col-span-8 md:mt-0 md:p-7 lg:p-8 ${
                        isActive
                          ? "border-accent/35 bg-graphite/55 ring-1 ring-accent/25"
                          : "border-onSurface/9 bg-graphite/40"
                      }`}
                    >
                      <h3
                        className={`font-display text-lg font-semibold sm:text-xl md:hidden ${
                          isActive ? "text-heading" : "text-steel"
                        }`}
                      >
                        {step.label[L]}
                      </h3>
                      <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base md:mt-0 md:text-[1.05rem] md:leading-relaxed">
                        {step.detail[L]}
                      </p>
                    </div>
                  </div>

                  {i < n - 1 && <CardFlowArrow />}
                </motion.div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
