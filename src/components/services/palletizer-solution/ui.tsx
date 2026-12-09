"use client";

import { motion, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import type { ReactNode } from "react";

export const techCardClass =
  "group/card rounded-xl border border-[rgb(var(--on-surface-rgb)/0.1)] bg-gradient-to-b from-[rgb(var(--on-surface-rgb)/0.07)] to-[rgb(var(--on-surface-rgb)/0.02)] shadow-[0_1px_0_rgb(var(--on-surface-rgb)/0.04)] transition-[border-color,box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:border-accent/35 hover:shadow-[0_16px_48px_rgb(0_0_0/0.14)]";

export const gridLinesClass =
  "bg-[length:40px_40px] bg-[linear-gradient(to_right,rgb(var(--grid-line-rgb)/var(--grid-line-alpha))_1px,transparent_1px),linear-gradient(to_bottom,rgb(var(--grid-line-rgb)/var(--grid-line-alpha))_1px,transparent_1px)]";

export const fieldClass =
  "w-full rounded-lg border border-[rgb(var(--on-surface-rgb)/0.12)] bg-graphite px-3.5 py-2.5 text-sm text-heading outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/25";

export const labelClass =
  "mb-1.5 block text-[11px] font-semibold uppercase tracking-wide text-muted";

export const primaryBtnClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3 text-xs font-bold uppercase tracking-wider text-keep-white shadow-[0_10px_32px_rgb(var(--accent-rgb)/0.35)] transition duration-200 hover:bg-accent-dim hover:shadow-[0_14px_40px_rgb(var(--accent-rgb)/0.45)] hover:scale-[1.02] active:scale-[0.99]";

export const ghostBtnClass =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-[rgb(var(--on-surface-rgb)/0.18)] bg-transparent px-6 py-3 text-xs font-bold uppercase tracking-wider text-heading transition duration-200 hover:border-accent/40 hover:bg-[rgb(var(--on-surface-rgb)/0.04)]";

type RevealProps = HTMLMotionProps<"div"> & {
  children: ReactNode;
  className?: string;
  delay?: number;
};

export function Reveal({
  children,
  className,
  delay = 0,
  ...rest
}: RevealProps) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12, margin: "0px 0px -40px 0px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      {...rest}
    >
      {children}
    </motion.div>
  );
}

export function SectionShell({
  id,
  className = "",
  children,
}: {
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={`border-b border-[rgb(var(--on-surface-rgb)/0.08)] ${className}`}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">{children}</div>
    </section>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
      <span className="h-px w-5 bg-accent/80" aria-hidden />
      {children}
    </span>
  );
}
