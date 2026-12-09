"use client";

import { motion, useReducedMotion } from "framer-motion";

import {
  continuityIconMap,
  trustIconMap,
} from "@/components/home/palletizer/icons";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";

const ease = [0.22, 1, 0.36, 1] as const;

export function ContinuitySection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = palletizerLanding.continuity;

  return (
    <section className="bg-white px-4 py-12 text-[#1a1a1a] sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-[1440px]">
        <h2 className="text-balance text-center font-display text-base font-bold uppercase tracking-[0.04em] text-[#111] sm:text-xl xl:text-[1.5rem]">
          {t.title[L]}
        </h2>

        <motion.div
          className="mt-8 grid gap-3 sm:mt-9 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 xl:gap-4"
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reduce ? 0 : 0.07 } },
          }}
        >
          {t.cards.map((card) => {
            const Icon = continuityIconMap[card.icon];
            return (
              <motion.article
                key={card.title.es}
                variants={{
                  hidden: { opacity: 0, y: reduce ? 0 : 12 },
                  show: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4, ease },
                  },
                }}
                className="rounded-[8px] border border-[#e5e5e5] bg-white px-4 py-6 text-center sm:py-7"
              >
                <div className="flex min-h-[72px] items-center justify-center sm:min-h-[88px]">
                  <Icon size={56} className="sm:hidden" />
                  <Icon size={64} className="hidden sm:block" />
                </div>
                <h3 className="mt-3 font-display text-sm font-bold leading-snug text-[#111] sm:mt-4">
                  {card.title[L]}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#555] sm:text-sm">
                  {card.body[L]}
                </p>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

export function TrustBar() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const dark = "#222222";

  return (
    <section className="border-y border-[#e0e0e0] bg-[#f2f2f2] px-4 py-5 sm:px-6 lg:px-8">
      <motion.ul
        className="mx-auto grid max-w-[1440px] grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
        initial={reduce ? false : { opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.35 }}
      >
        {palletizerLanding.trust.map((item) => {
          const Icon = trustIconMap[item.icon];
          return (
            <li
              key={item.label.es}
              className="flex items-center justify-center gap-2.5 rounded-[8px] border border-[#e0e0e0] bg-white/60 px-3 py-3 sm:gap-3 sm:border-0 sm:bg-transparent sm:px-4 sm:py-2.5"
            >
              <Icon size={28} color={dark} className="shrink-0 sm:hidden" />
              <Icon size={32} color={dark} className="hidden shrink-0 sm:block" />
              <span className="text-left text-xs font-semibold leading-snug text-[#222]">
                {item.label[L]}
              </span>
            </li>
          );
        })}
      </motion.ul>
    </section>
  );
}
