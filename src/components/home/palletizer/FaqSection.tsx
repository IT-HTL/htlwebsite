"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useState } from "react";

import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";

export function FaqSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = palletizerLanding.faq;
  const [open, setOpen] = useState<number | null>(null);

  const mid = Math.ceil(t.items.length / 2);
  const left = t.items.slice(0, mid);
  const right = t.items.slice(mid);

  type FaqItem = (typeof t.items)[number];

  function renderColumn(items: FaqItem[], offset: number) {
    return items.map((item, i) => {
      const idx = offset + i;
      const isOpen = open === idx;
      return (
        <div
          key={item.q.es}
          className="overflow-hidden rounded-[8px] border border-[#e5e5e5] bg-white"
        >
          <button
            type="button"
            aria-expanded={isOpen}
            onClick={() => setOpen(isOpen ? null : idx)}
            className="flex min-h-[48px] w-full touch-manipulation items-center justify-between gap-3 px-4 py-3.5 text-left transition hover:bg-[#fafafa] sm:min-h-0 sm:px-5"
          >
            <span className="text-sm font-semibold text-[#1a1a1a]">
              {item.q[L]}
            </span>
            <motion.span
              animate={{ rotate: isOpen ? 180 : 0 }}
              transition={{ duration: reduce ? 0 : 0.22 }}
              className="shrink-0 text-[10px] text-[#C41E24]"
              aria-hidden
            >
              ▼
            </motion.span>
          </button>
          <AnimatePresence initial={false}>
            {isOpen && (
              <motion.div
                key="content"
                initial={reduce ? undefined : { height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={reduce ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <p className="border-t border-[#eee] px-4 pb-4 pt-3 text-sm leading-relaxed text-[#555] sm:px-5">
                  {item.a[L]}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      );
    });
  }

  return (
    <section
      id="faq"
      className="bg-white px-4 py-14 text-[#1a1a1a] sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="flex items-center justify-center gap-4">
          <span className="h-px flex-1 max-w-[100px] bg-[#C41E24] sm:max-w-[140px]" />
          <h2 className="max-w-3xl text-balance text-center font-display text-sm font-bold uppercase tracking-[0.04em] text-[#111] sm:text-lg xl:text-xl">
            {t.title[L]}
          </h2>
          <span className="h-px flex-1 max-w-[100px] bg-[#C41E24] sm:max-w-[140px]" />
        </div>

        <div className="mt-9 grid gap-3 lg:grid-cols-2 lg:gap-4">
          <div className="space-y-3">{renderColumn(left, 0)}</div>
          <div className="space-y-3">{renderColumn(right, mid)}</div>
        </div>
      </div>
    </section>
  );
}
