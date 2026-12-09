"use client";

import { motion, useReducedMotion } from "framer-motion";

import { statsIconMap } from "@/components/home/palletizer/icons";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";

const ease = [0.22, 1, 0.36, 1] as const;
const RED = "#C41E24";

export function StatsStrip() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const { stats } = palletizerLanding;

  return (
    <section className="bg-[#f7f7f7] px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
      <div className="mx-auto max-w-[1440px]">
        <motion.div
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:gap-4 lg:grid-cols-4"
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.35 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reduce ? 0 : 0.08 } },
          }}
        >
          {stats.items.map((item) => {
            const Icon = statsIconMap[item.icon];
            const hasPrefix = Boolean(item.prefix[L]);
            return (
              <motion.article
                key={item.id}
                variants={{
                  hidden: { opacity: 0, y: reduce ? 0 : 12 },
                  show: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4, ease },
                  },
                }}
                className="flex items-center gap-3.5 rounded-[12px] border border-[#e8e8e8] bg-white px-4 py-4 shadow-[0_1px_10px_rgba(0,0,0,0.04)] sm:gap-5 sm:px-5 sm:py-5"
              >
                <Icon size={40} color={RED} className="shrink-0 sm:hidden" />
                <Icon size={48} color={RED} className="hidden shrink-0 sm:block" />
                <div className="min-w-0">
                  {hasPrefix ? (
                    <p className="text-[12px] font-medium text-[#777]">
                      {item.prefix[L]}
                    </p>
                  ) : null}
                  <p
                    className={`font-display text-[1.35rem] font-bold leading-none sm:text-[1.7rem] ${hasPrefix ? "mt-0.5" : ""}`}
                    style={{ color: RED }}
                  >
                    {item.value[L]}
                  </p>
                  <p className="mt-1.5 text-[13px] font-medium text-[#555]">
                    {item.label[L]}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
        <p className="mt-5 px-1 text-center text-[13px] leading-relaxed text-[#777]">
          {stats.disclaimer[L]}
        </p>
      </div>
    </section>
  );
}
