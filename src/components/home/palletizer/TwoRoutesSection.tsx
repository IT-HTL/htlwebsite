"use client";

import { motion, useReducedMotion } from "framer-motion";

import {
  IconCheckFilled,
  IconGears,
  IconRobotArm,
} from "@/components/home/palletizer/icons";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";

const ease = [0.22, 1, 0.36, 1] as const;

export function TwoRoutesSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = palletizerLanding.twoRoutes;

  return (
    <section className="bg-white px-4 py-12 text-[#1a1a1a] sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto max-w-[1440px]">
        <div className="flex items-center justify-center gap-3 sm:gap-5">
          <span className="h-px max-w-[60px] flex-1 bg-[#C41E24] sm:max-w-[180px]" />
          <h2 className="max-w-[min(100%,20rem)] text-balance text-center font-display text-base font-bold uppercase tracking-[0.04em] text-[#111] sm:max-w-none sm:text-xl lg:text-2xl">
            {t.title[L]}
          </h2>
          <span className="h-px max-w-[60px] flex-1 bg-[#C41E24] sm:max-w-[180px]" />
        </div>

        <motion.div
          className="mt-9 grid gap-5 lg:grid-cols-2 lg:gap-6"
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reduce ? 0 : 0.12 } },
          }}
        >
          <motion.article
            variants={{
              hidden: { opacity: 0, x: reduce ? 0 : -16 },
              show: { opacity: 1, x: 0, transition: { duration: 0.45, ease } },
            }}
            className="overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
          >
            <div className="flex flex-col items-start gap-4 bg-[#C41E24] px-5 py-6 sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-7">
              <span className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full bg-white sm:h-[88px] sm:w-[88px]">
                <IconRobotArm size={56} color="#C41E24" className="sm:hidden" />
                <IconRobotArm size={74} color="#C41E24" className="hidden sm:block" />
              </span>
              <div className="min-w-0">
                <h3 className="text-keep-white font-display text-lg font-bold text-white sm:text-xl">
                  {t.robotiq.title[L]}
                </h3>
                <p className="text-keep-white mt-1.5 text-sm leading-snug text-white/90">
                  {t.robotiq.subtitle[L]}
                </p>
              </div>
            </div>
            <ul className="space-y-3.5 px-6 py-5">
              {t.robotiq.bullets.map((b) => (
                <li
                  key={b.es}
                  className="flex items-start gap-2.5 text-sm text-[#2b2b2b]"
                >
                  <IconCheckFilled
                    size={20}
                    tone="red"
                    className="mt-0.5 shrink-0"
                  />
                  <span>{b[L]}</span>
                </li>
              ))}
            </ul>
          </motion.article>

          <motion.article
            variants={{
              hidden: { opacity: 0, x: reduce ? 0 : 16 },
              show: { opacity: 1, x: 0, transition: { duration: 0.45, ease } },
            }}
            className="overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
          >
            <div className="flex flex-col items-start gap-4 bg-[#2B2B2B] px-5 py-6 sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-7">
              <span className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full bg-white sm:h-[88px] sm:w-[88px]">
                <IconGears size={60} color="#2B2B2B" className="sm:hidden" />
                <IconGears size={80} color="#2B2B2B" className="hidden sm:block" />
              </span>
              <div className="min-w-0">
                <h3 className="text-keep-white font-display text-lg font-bold text-white sm:text-xl">
                  {t.htl.title[L]}
                </h3>
                <p className="text-keep-white mt-1.5 text-sm leading-snug text-white/90">
                  {t.htl.subtitle[L]}
                </p>
              </div>
            </div>
            <ul className="space-y-3.5 px-6 py-5">
              {t.htl.bullets.map((b) => (
                <li
                  key={b.es}
                  className="flex items-start gap-2.5 text-sm text-[#2b2b2b]"
                >
                  <IconCheckFilled
                    size={20}
                    tone="dark"
                    className="mt-0.5 shrink-0"
                  />
                  <span>{b[L]}</span>
                </li>
              ))}
            </ul>
          </motion.article>
        </motion.div>

        <p className="mt-7 text-center text-sm text-[#555]">{t.closing[L]}</p>
      </div>
    </section>
  );
}
