"use client";

import { motion, useReducedMotion } from "framer-motion";

import { processIconMap } from "@/components/home/palletizer/icons";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";

const ease = [0.22, 1, 0.36, 1] as const;

export function ProcessTimeline() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = palletizerLanding.process;

  return (
    <section className="bg-white px-4 py-12 text-[#1a1a1a] sm:px-6 sm:py-16 lg:px-8">
      <div className="mx-auto min-w-0 max-w-[1440px]">
        <h2 className="text-balance text-center font-display text-base font-bold uppercase tracking-[0.04em] text-[#111] sm:text-xl xl:text-2xl">
          {t.title[L]}
        </h2>

        <motion.ol
          className="relative -mx-4 mt-10 flex gap-4 overflow-x-auto px-4 pb-3 [-ms-overflow-style:none] [scrollbar-width:none] snap-x snap-mandatory sm:mx-0 sm:mt-12 sm:grid sm:grid-cols-2 sm:gap-8 sm:overflow-visible sm:px-0 sm:pb-0 xl:grid-cols-7 xl:gap-2 [&::-webkit-scrollbar]:hidden"
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reduce ? 0 : 0.07 } },
          }}
        >
          <div
            className="pointer-events-none absolute left-[5%] right-[5%] top-[70px] hidden border-t border-dashed border-[#C41E24]/55 xl:block"
            aria-hidden
          />

          {t.steps.map((step) => {
            const Icon = processIconMap[step.icon];
            return (
              <motion.li
                key={step.n}
                variants={{
                  hidden: { opacity: 0, y: reduce ? 0 : 14 },
                  show: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4, ease },
                  },
                }}
                className="relative z-10 flex w-[min(72vw,220px)] shrink-0 snap-center flex-col items-center text-center sm:w-auto sm:shrink"
              >
                <div className="flex h-[56px] w-[56px] items-center justify-center bg-white">
                  <Icon size={50} />
                </div>
                <span className="text-keep-white relative z-10 mt-3 flex h-7 w-7 items-center justify-center rounded-full bg-[#C41E24] text-[12px] font-bold text-white ring-[5px] ring-white">
                  {step.n}
                </span>
                <p className="mt-2.5 font-display text-sm font-bold text-[#111]">
                  {step.title[L]}
                </p>
                <p className="mt-1 max-w-[150px] text-xs leading-relaxed text-[#666]">
                  {step.desc[L]}
                </p>
              </motion.li>
            );
          })}
        </motion.ol>
      </div>
    </section>
  );
}
