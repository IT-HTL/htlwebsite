"use client";

import { motion, useReducedMotion } from "framer-motion";

import {
  IconAboutMission,
  IconAboutVision,
} from "@/components/about/about-icons";
import { aboutEase } from "@/components/about/about-ui";
import { useLanguage } from "@/contexts/language-context";
import { aboutCopy, aboutSectionAnchors } from "@/data/about-content";

const ease = aboutEase;

export function MissionVisionSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const mission = aboutCopy.mission;
  const vision = aboutCopy.vision;

  return (
    <section className="bg-white px-4 py-12 text-[#1a1a1a] sm:px-6 sm:py-14 lg:px-8">
      <div className="mx-auto min-w-0 max-w-[1440px]">
        <motion.div
          className="grid gap-5 lg:grid-cols-2 lg:gap-6"
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.25 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reduce ? 0 : 0.12 } },
          }}
        >
          <motion.article
            id={aboutSectionAnchors.mission}
            className="scroll-mt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+1rem)] overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
            variants={{
              hidden: { opacity: 0, x: reduce ? 0 : -16 },
              show: { opacity: 1, x: 0, transition: { duration: 0.45, ease } },
            }}
          >
            <div className="flex flex-col items-start gap-4 bg-[#C41E24] px-5 py-6 sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-7">
              <span className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full bg-white sm:h-[88px] sm:w-[88px]">
                <IconAboutMission size={56} color="#C41E24" className="sm:hidden" />
                <IconAboutMission size={64} color="#C41E24" className="hidden sm:block" />
              </span>
              <div className="min-w-0">
                <h2 className="text-keep-white font-display text-lg font-bold text-white sm:text-xl">
                  {mission.title[L]}
                </h2>
                <p className="text-keep-white mt-1.5 text-sm leading-snug text-white/90">
                  {mission.short[L]}
                </p>
              </div>
            </div>
            <p className="px-6 py-5 text-sm leading-relaxed text-[#2b2b2b] sm:text-[15px]">
              {mission.body[L]}
            </p>
          </motion.article>

          <motion.article
            id={aboutSectionAnchors.vision}
            className="scroll-mt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset)+1rem)] overflow-hidden rounded-[10px] border border-[#e5e5e5] bg-white shadow-[0_2px_14px_rgba(0,0,0,0.05)]"
            variants={{
              hidden: { opacity: 0, x: reduce ? 0 : 16 },
              show: { opacity: 1, x: 0, transition: { duration: 0.45, ease } },
            }}
          >
            <div className="flex flex-col items-start gap-4 bg-[#2B2B2B] px-5 py-6 sm:flex-row sm:items-center sm:gap-5 sm:px-6 sm:py-7">
              <span className="flex h-[64px] w-[64px] shrink-0 items-center justify-center rounded-full bg-white sm:h-[88px] sm:w-[88px]">
                <IconAboutVision size={56} color="#2B2B2B" className="sm:hidden" />
                <IconAboutVision size={64} color="#2B2B2B" className="hidden sm:block" />
              </span>
              <div className="min-w-0">
                <p className="text-keep-white text-[11px] font-bold uppercase tracking-[0.14em] text-[#F04A50] sm:text-xs">
                  {vision.eyebrow[L]}
                </p>
                <h2 className="text-keep-white mt-1 font-display text-lg font-bold text-white sm:text-xl">
                  {vision.title[L]}
                </h2>
              </div>
            </div>
            <p className="px-6 py-5 text-sm leading-relaxed text-[#2b2b2b] sm:text-[15px]">
              {vision.body[L]}
            </p>
          </motion.article>
        </motion.div>
      </div>
    </section>
  );
}
