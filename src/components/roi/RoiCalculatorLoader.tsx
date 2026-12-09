"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Cpu, Loader2 } from "lucide-react";
import { BrandLogo } from "@/components/brand/BrandLogo";
import type { RoiLocale } from "./types";
import { roiCopy, t } from "./i18n";

export function RoiCalculatorLoader({
  locale,
  progress,
  accentPrimary,
  accentGlow,
  isDark,
}: {
  locale: RoiLocale;
  progress: number;
  accentPrimary: string;
  accentGlow: string;
  isDark: boolean;
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className={`relative flex min-h-[540px] flex-col items-center justify-center overflow-hidden rounded-3xl border shadow-glass backdrop-blur-xl ${
        isDark
          ? "border-onSurface/10 bg-night"
          : "border-onSurface/12 bg-graphite"
      }`}
    >
      <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-grid opacity-30" />
      <motion.div
        className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl"
        style={{ backgroundColor: `${accentPrimary}18` }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.4, 0.65, 0.4] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative z-10 flex flex-col items-center px-6 text-center">
        <BrandLogo className="mb-6 h-8 w-auto opacity-90" />

        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
          className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border shadow-glass ${
            isDark ? "border-onSurface/12 bg-graphite/80" : "border-onSurface/15 bg-white/80"
          }`}
        >
          <Cpu className="h-8 w-8" style={{ color: accentPrimary }} />
        </motion.div>

        <motion.h3
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
          className="font-display text-xl font-semibold text-heading sm:text-2xl"
        >
          {t(roiCopy.loader.title, locale)}
        </motion.h3>

        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.22 }}
          className="mt-2 max-w-md text-sm text-steel"
        >
          {t(roiCopy.loader.subtitle, locale)}
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.32 }}
          className="mt-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em]"
          style={{ color: accentGlow }}
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          {t(roiCopy.loader.steps, locale)}
        </motion.p>

        <div className="mt-8 w-full max-w-sm">
          <div className="h-1.5 overflow-hidden rounded-full bg-onSurface/10">
            <motion.div
              className="h-full rounded-full"
              style={{
                background: `linear-gradient(90deg, ${accentPrimary}, ${accentGlow})`,
              }}
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-2 text-xs tabular-nums text-steel">{progress}%</p>
        </div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.42, duration: 0.45 }}
        className="absolute bottom-5 left-0 right-0 z-10 flex flex-col items-center gap-1.5 px-6 text-center sm:bottom-6"
      >
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-steel/75">
          Developed By
        </p>
        <BrandLogo className="h-5 w-auto opacity-80 sm:h-6" />
        <p className="font-mono text-[11px] font-semibold tracking-[0.14em] text-steel">
          AlienDev
        </p>
      </motion.div>

      <AnimatePresence>
        {progress >= 100 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-night/30 backdrop-blur-[2px]"
          >
            <motion.span
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="rounded-full border border-onSurface/15 bg-graphite/90 px-5 py-2 text-xs font-semibold uppercase tracking-wider text-frost shadow-glass"
              style={{ color: accentGlow }}
            >
              {t(roiCopy.loader.ready, locale)}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
