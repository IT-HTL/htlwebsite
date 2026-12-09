"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BadgeCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Mail,
  PackageCheck,
  Pause,
  Play,
  Receipt,
  ScanSearch,
  Send,
  ShieldAlert,
  ShieldCheck,
  Truck,
  X,
  type LucideIcon,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import {
  tmeQuoteProcessCopy,
  tmeQuoteProcessSteps,
} from "@/data/tme-quote-process";

const eas = [0.16, 1, 0.3, 1] as const;
const AUTO_MS = 2200;

const STEP_ICONS: LucideIcon[] = [
  Send,
  Mail,
  ScanSearch,
  FileText,
  BadgeCheck,
  ClipboardCheck,
  Receipt,
  PackageCheck,
  ShieldCheck,
  Truck,
  CheckCircle2,
];

type Props = {
  open: boolean;
  onClose: () => void;
  onContinue: () => void;
};

export function TmeQuoteProcessModal({ open, onClose, onContinue }: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const total = tmeQuoteProcessSteps.length;
  const step = tmeQuoteProcessSteps[active] ?? tmeQuoteProcessSteps[0];
  const Icon = STEP_ICONS[active] ?? CheckCircle2;
  const progress = ((active + 1) / total) * 100;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      setActive(0);
      setPlaying(true);
      return;
    }

    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
        return;
      }
      if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        setPlaying(false);
        setActive((i) => Math.min(total - 1, i + 1));
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        setPlaying(false);
        setActive((i) => Math.max(0, i - 1));
      }
    };

    window.addEventListener("keydown", onKey, true);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open, onClose, total]);

  useEffect(() => {
    if (!open || !playing || reduceMotion) return;
    if (active >= total - 1) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setActive((i) => Math.min(total - 1, i + 1));
    }, AUTO_MS);
    return () => window.clearTimeout(id);
  }, [open, playing, active, total, reduceMotion]);

  const goPrev = useCallback(() => {
    setPlaying(false);
    setActive((i) => Math.max(0, i - 1));
  }, []);

  const goNext = useCallback(() => {
    setPlaying(false);
    setActive((i) => Math.min(total - 1, i + 1));
  }, [total]);

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="tme-page fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            aria-label={tmeQuoteProcessCopy.dismiss[L]}
            onClick={onClose}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tme-quote-process-title"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }
            }
            transition={{ duration: 0.32, ease: eas }}
            className="relative mx-3 flex max-h-[min(94vh,860px)] w-[calc(100%-1.5rem)] max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-onSurface/10 bg-graphite shadow-2xl sm:mx-0 sm:w-full sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative shrink-0 overflow-hidden border-b border-onSurface/10 bg-gradient-to-br from-accent/[0.14] via-graphite to-void px-5 pb-4 pt-6 sm:px-7 sm:pb-5 sm:pt-7">
              <div
                className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/[0.16] blur-3xl"
                aria-hidden
              />
              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 rounded-lg border border-onSurface/10 bg-void/60 p-2 text-steel backdrop-blur-sm hover:text-frost"
                aria-label={tmeQuoteProcessCopy.dismiss[L]}
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-glow">
                {tmeQuoteProcessCopy.eyebrow[L]}
              </p>
              <h2
                id="tme-quote-process-title"
                className="mt-2 max-w-[88%] font-display text-xl font-semibold tracking-tight text-heading sm:text-2xl"
              >
                {tmeQuoteProcessCopy.title[L]}
              </h2>
              <p className="mt-2 max-w-lg text-sm leading-relaxed text-steel">
                {tmeQuoteProcessCopy.lead[L]}
              </p>

              <div className="mt-3 flex gap-2.5 rounded-xl border border-ember/35 bg-ember/[0.1] px-3 py-2.5 sm:px-3.5 sm:py-3">
                <ShieldAlert
                  className="mt-0.5 h-4 w-4 shrink-0 text-ember"
                  aria-hidden
                />
                <p className="text-xs leading-relaxed text-frost sm:text-[13px]">
                  {tmeQuoteProcessCopy.purposeNotice[L]}
                </p>
              </div>

              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-onSurface/10">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-accent via-accent-glow to-accent/70"
                  initial={false}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.35, ease: eas }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="font-mono text-[10px] uppercase tracking-wider text-steel">
                  {tmeQuoteProcessCopy.stepLabel[L]} {active + 1}/{total}
                </p>
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-onSurface/12 bg-onSurface/5 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-steel transition hover:border-accent/35 hover:text-accent-glow"
                >
                  {playing ? (
                    <Pause className="h-3 w-3" aria-hidden />
                  ) : (
                    <Play className="h-3 w-3" aria-hidden />
                  )}
                  {playing
                    ? L === "es"
                      ? "Pausar"
                      : "Pause"
                    : L === "es"
                      ? "Reproducir"
                      : "Play"}
                </button>
              </div>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:px-6 sm:py-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={step.id}
                  initial={
                    reduceMotion ? { opacity: 1 } : { opacity: 0, y: 12 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
                  transition={{ duration: 0.28, ease: eas }}
                  className={`rounded-2xl border p-4 sm:p-5 ${
                    step.note
                      ? "border-ember/35 bg-ember/[0.08]"
                      : "border-accent/25 bg-accent/[0.07]"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border ${
                        step.note
                          ? "border-ember/40 bg-ember/15 text-ember"
                          : "border-accent/40 bg-accent/15 text-accent-glow"
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <div className="min-w-0">
                      {step.hint && (
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow/80">
                          {step.hint[L]}
                        </p>
                      )}
                      <p className="mt-1 font-display text-lg font-semibold leading-snug text-heading sm:text-xl">
                        {step.short[L]}
                      </p>
                      {step.note && (
                        <p className="mt-2 text-sm leading-relaxed text-ember/95">
                          {step.note[L]}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="mt-4 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={goPrev}
                  disabled={active === 0}
                  className="inline-flex min-h-10 items-center gap-1 rounded-full border border-onSurface/12 px-3 py-2 text-xs font-semibold text-frost transition hover:border-accent/35 disabled:opacity-35"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden />
                  {L === "es" ? "Anterior" : "Previous"}
                </button>
                <button
                  type="button"
                  onClick={goNext}
                  disabled={active === total - 1}
                  className="inline-flex min-h-10 items-center gap-1 rounded-full border border-onSurface/12 px-3 py-2 text-xs font-semibold text-frost transition hover:border-accent/35 disabled:opacity-35"
                >
                  {L === "es" ? "Siguiente" : "Next"}
                  <ChevronRight className="h-4 w-4" aria-hidden />
                </button>
              </div>

              <ol className="mt-4 flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:grid sm:grid-cols-11 sm:gap-1.5 sm:overflow-visible [&::-webkit-scrollbar]:hidden">
                {tmeQuoteProcessSteps.map((s, i) => {
                  const isActive = i === active;
                  const isPast = i < active;
                  return (
                    <li key={s.id} className="min-w-[2.35rem] shrink-0 sm:min-w-0">
                      <button
                        type="button"
                        onClick={() => {
                          setPlaying(false);
                          setActive(i);
                        }}
                        title={s.short[L]}
                        aria-label={`${tmeQuoteProcessCopy.stepLabel[L]} ${i + 1}: ${s.short[L]}`}
                        aria-current={isActive ? "step" : undefined}
                        className={`flex h-9 w-full items-center justify-center rounded-lg border font-mono text-[9px] font-bold transition sm:h-10 sm:text-[10px] ${
                          isActive
                            ? "border-accent bg-accent text-void shadow-accent-glow"
                            : isPast
                              ? "border-accent/35 bg-accent/15 text-accent-glow"
                              : "border-onSurface/12 bg-onSurface/[0.03] text-steel hover:border-accent/30 hover:text-frost"
                        }`}
                      >
                        {(i + 1).toString().padStart(2, "0")}
                      </button>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-4 rounded-xl border border-accent/25 bg-accent/[0.07] px-3.5 py-3 sm:px-4">
                <p className="text-xs leading-relaxed text-frost sm:text-sm">
                  {tmeQuoteProcessCopy.sla[L]}
                </p>
                <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-accent-glow/80">
                  {tmeQuoteProcessCopy.footerNote[L]}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 flex-col gap-2 border-t border-onSurface/10 bg-void/40 p-4 sm:flex-row sm:p-5">
              <button
                type="button"
                onClick={onClose}
                className="order-2 inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-onSurface/14 bg-onSurface/4 px-5 text-sm font-semibold text-steel transition hover:border-onSurface/25 hover:text-frost sm:order-1"
              >
                {tmeQuoteProcessCopy.dismiss[L]}
              </button>
              <button
                type="button"
                onClick={onContinue}
                className="order-1 inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow sm:order-2"
              >
                <Mail className="h-4 w-4" aria-hidden />
                {tmeQuoteProcessCopy.continue[L]}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
