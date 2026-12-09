"use client";

import { motion, useReducedMotion } from "framer-motion";

import { aboutValueIconMap } from "@/components/about/about-icons";
import { AboutSectionHeading, aboutEase } from "@/components/about/about-ui";
import { useLanguage } from "@/contexts/language-context";
import { aboutCopy, aboutSectionAnchors } from "@/data/about-content";

const RED = "#C41E24";

export function ValuesSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = aboutCopy.values;

  return (
    <section
      id={aboutSectionAnchors.values}
      className="scroll-mt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset))] bg-[#f7f7f7] px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="mx-auto min-w-0 max-w-[1440px]">
        <AboutSectionHeading>{t.title[L]}</AboutSectionHeading>

        <motion.div
          className="mt-9 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 lg:gap-4"
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true, amount: 0.2 }}
          variants={{
            hidden: {},
            show: { transition: { staggerChildren: reduce ? 0 : 0.07 } },
          }}
        >
          {t.items.map((item) => {
            const Icon = aboutValueIconMap[item.icon];
            return (
              <motion.article
                key={item.id}
                variants={{
                  hidden: { opacity: 0, y: reduce ? 0 : 12 },
                  show: {
                    opacity: 1,
                    y: 0,
                    transition: { duration: 0.4, ease: aboutEase },
                  },
                }}
                className="rounded-[8px] border border-[#e5e5e5] bg-white px-5 py-7 text-center sm:px-6"
              >
                <div className="flex min-h-[72px] items-center justify-center sm:min-h-[80px]">
                  <Icon size={56} color={RED} className="sm:hidden" />
                  <Icon size={64} color={RED} className="hidden sm:block" />
                </div>
                <h3 className="mt-4 font-display text-sm font-bold leading-snug text-[#111] sm:text-[15px]">
                  {item.title[L]}
                </h3>
                <p className="mt-2 text-[13px] leading-relaxed text-[#555] sm:text-sm">
                  {item.body[L]}
                </p>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
