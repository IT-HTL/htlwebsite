"use client";

import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { HelpCircle } from "lucide-react";
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";

export function AnimatedMetric({
  value,
  format,
}: {
  value: number;
  format: (n: number) => string;
}) {
  const reduceMotion = useReducedMotion();
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { stiffness: 95, damping: 26, mass: 0.55 });
  const display = useTransform(spring, (v) => format(v));

  useEffect(() => {
    mv.set(Number.isFinite(value) ? value : 0);
  }, [mv, value]);

  if (reduceMotion) return <span className="tabular-nums">{format(value)}</span>;
  return <motion.span className="tabular-nums">{display}</motion.span>;
}

export function HelpTip({ text, label }: { text: string; label: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <span className="relative inline-flex">
      <button
        type="button"
        aria-label={label}
        aria-describedby={open ? id : undefined}
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        className="rounded-full p-0.5 text-steel transition hover:text-[var(--roi-accent-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--roi-accent-primary)]/40"
      >
        <HelpCircle className="h-4 w-4" />
      </button>
      {open && (
        <span
          id={id}
          role="tooltip"
          className="absolute bottom-full left-1/2 z-40 mb-2 w-56 -translate-x-1/2 rounded-xl border border-onSurface/15 bg-night/95 px-3 py-2 text-[11px] leading-relaxed text-steel shadow-xl backdrop-blur-md sm:w-64"
        >
          {text}
        </span>
      )}
    </span>
  );
}

export function MoneyField({
  label,
  value,
  onChange,
  suffix = "MXN",
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border border-onSurface/10 bg-onSurface/4 px-3 py-2.5">
      <span className="text-xs font-medium text-steel">{label}</span>
      <div className="flex items-center gap-1">
        <span className="text-xs text-steel">$</span>
        <input
          type="number"
          min={0}
          step={50}
          value={value}
          onChange={(e) => onChange(Math.max(0, Number(e.target.value) || 0))}
          className="w-24 bg-transparent text-right text-sm font-semibold text-frost outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
        />
        <span className="text-[10px] text-steel">{suffix}</span>
      </div>
    </label>
  );
}

export function RangeSlider({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
  suffix,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
  suffix?: string;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  return (
    <div className="rounded-xl border border-onSurface/10 bg-onSurface/4 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-steel">{label}</span>
        <div className="flex items-center gap-1">
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(e) => onChange(clamp(Number(e.target.value)))}
            className="w-16 rounded-lg border border-onSurface/10 bg-night/50 px-2 py-1 text-right text-xs font-semibold text-frost outline-none"
          />
          {suffix && <span className="text-xs text-steel">{suffix}</span>}
        </div>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
        className="roi-range-input h-2 w-full cursor-pointer appearance-none rounded-full bg-onSurface/10"
        style={
          {
            background: `linear-gradient(to right, var(--roi-accent-primary) 0%, var(--roi-accent-secondary) ${pct}%, rgb(var(--on-surface-rgb) / 0.12) ${pct}%)`,
          } as CSSProperties
        }
      />
    </div>
  );
}

export function PercentSlider({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
}: {
  id: string;
  label: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (v: number) => void;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  return (
    <div className="rounded-xl border border-onSurface/10 bg-onSurface/4 p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-steel">{label}</span>
        <input
          type="number"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(clamp(Number(e.target.value)))}
          className="w-16 rounded-lg border border-onSurface/10 bg-night/50 px-2 py-1 text-right text-xs font-semibold text-frost outline-none"
        />
        <span className="text-xs text-steel">%</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(clamp(Number(e.target.value)))}
        className="roi-range-input h-2 w-full cursor-pointer appearance-none rounded-full bg-onSurface/10"
        style={
          {
            background: `linear-gradient(to right, var(--roi-accent-primary) 0%, var(--roi-accent-secondary) ${pct}%, rgb(var(--on-surface-rgb) / 0.12) ${pct}%)`,
          } as CSSProperties
        }
      />
    </div>
  );
}

export function KpiTile({
  label,
  value,
  tone = "primary",
}: {
  label: string;
  value: ReactNode;
  tone?: "primary" | "success";
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/55 p-5 shadow-glass backdrop-blur-xl"
    >
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full opacity-20 blur-2xl"
        style={{
          backgroundColor:
            tone === "success"
              ? "var(--roi-accent-secondary)"
              : "var(--roi-accent-primary)",
        }}
      />
      <p className="text-xs font-semibold uppercase tracking-[0.14em] text-steel">
        {label}
      </p>
      <p className="mt-2 font-display text-2xl font-bold tracking-tight text-heading sm:text-3xl">
        {value}
      </p>
    </motion.div>
  );
}

export function AccordionSection({
  title,
  open,
  onToggle,
  children,
  index,
}: {
  title: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
  index: number;
}) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="overflow-hidden rounded-2xl border border-onSurface/10 bg-night/40 backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onToggle}
        className="flex w-full items-center justify-between px-4 py-4 text-left transition hover:bg-onSurface/4 sm:px-5"
      >
        <span className="text-sm font-semibold uppercase tracking-[0.12em] text-frost/90">
          {title}
        </span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          className="text-[var(--roi-accent-primary)]"
        >
          ▾
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0 }}
        className="overflow-hidden"
      >
        <div className="space-y-3 border-t border-onSurface/8 p-4 sm:space-y-4 sm:p-5">
          {children}
        </div>
      </motion.div>
    </motion.section>
  );
}
