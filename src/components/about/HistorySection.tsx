"use client";

import {
  motion,
  useInView,
  useReducedMotion,
  type Variants,
} from "framer-motion";
import { useRef } from "react";

import { aboutHistoryIconMap } from "@/components/about/about-icons";
import { AboutSectionHeading, aboutEase } from "@/components/about/about-ui";
import { useLanguage } from "@/contexts/language-context";
import { aboutCopy, aboutSectionAnchors } from "@/data/about-content";

const RED = "#C41E24";
const DARK = "#2B2B2B";

type Milestone = (typeof aboutCopy.history.milestones)[number];
type Locale = "es" | "en";

function milestoneBadge(m: Milestone, L: Locale) {
  return m.year || ("label" in m ? m.label[L] : "");
}

function headerTheme(index: number): "red" | "dark" {
  return index % 2 === 0 ? "red" : "dark";
}

function MilestoneCard({
  m,
  L,
  index,
  reduce,
  active = false,
  className = "",
}: {
  m: Milestone;
  L: Locale;
  index: number;
  reduce: boolean | null;
  active?: boolean;
  className?: string;
}) {
  const badge = milestoneBadge(m, L);
  const theme = headerTheme(index);
  const Icon = aboutHistoryIconMap[m.icon];
  const headerBg = theme === "red" ? "bg-[#C41E24]" : "bg-[#2B2B2B]";
  const iconColor = theme === "red" ? RED : DARK;
  const fromTop = index % 2 === 0;

  return (
    <motion.article
      initial={
        reduce
          ? false
          : {
              opacity: 0,
              y: fromTop ? -24 : 24,
              scale: 0.97,
            }
      }
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.45 }}
      transition={{
        duration: 0.55,
        ease: aboutEase,
        delay: reduce ? 0 : 0.12 + index * 0.1,
      }}
      whileHover={reduce ? undefined : { y: fromTop ? -4 : 4 }}
      className={`group w-full overflow-hidden rounded-[10px] border bg-white shadow-[0_4px_28px_rgba(0,0,0,0.07)] transition-[border-color,box-shadow] duration-300 ${
        active
          ? "border-[#C41E24]/35 shadow-[0_12px_40px_rgba(196,30,36,0.12)]"
          : "border-[#e5e5e5] hover:border-[#C41E24]/20 hover:shadow-[0_10px_36px_rgba(196,30,36,0.09)]"
      } ${className}`}
    >
      <div
        className={`relative flex items-center gap-3 overflow-hidden px-4 py-4 sm:gap-4 sm:px-5 sm:py-5 ${headerBg}`}
      >
        <span
          className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10"
          aria-hidden
        />
        <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white shadow-[0_2px_12px_rgba(0,0,0,0.12)] sm:h-14 sm:w-14">
          <Icon size={38} color={iconColor} className="sm:hidden" />
          <Icon size={44} color={iconColor} className="hidden sm:block" />
        </span>
        <div className="relative min-w-0">
          <p className="text-keep-white text-[10px] font-bold uppercase tracking-[0.16em] text-white/75 sm:text-[11px]">
            {badge}
          </p>
          <h3 className="text-keep-white mt-0.5 font-display text-sm font-bold leading-snug text-white sm:text-base">
            {m.title[L]}
          </h3>
        </div>
      </div>
      <p className="px-4 py-4 text-[13px] leading-relaxed text-[#555] sm:px-5 sm:py-5 sm:text-sm">
        {m.body[L]}
      </p>
    </motion.article>
  );
}

function TimelineNode({
  m,
  L,
  index,
  reduce,
}: {
  m: Milestone;
  L: Locale;
  index: number;
  reduce: boolean | null;
}) {
  const badge = milestoneBadge(m, L);

  return (
    <motion.div
      className="relative z-20 flex flex-col items-center"
      initial={reduce ? false : { scale: 0, opacity: 0 }}
      whileInView={{ scale: 1, opacity: 1 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{
        type: "spring",
        stiffness: 420,
        damping: 24,
        delay: reduce ? 0 : 0.35 + index * 0.12,
      }}
    >
      <span
        className="absolute h-16 w-16 rounded-full bg-[#C41E24]/8"
        aria-hidden
      />
      <span className="text-keep-white relative flex h-11 min-w-[2.75rem] items-center justify-center rounded-full bg-[#C41E24] px-2.5 text-[10px] font-bold leading-tight text-white shadow-[0_4px_16px_rgba(196,30,36,0.4)] ring-[6px] ring-white sm:h-12 sm:min-w-[3rem] sm:text-[11px]">
        {badge}
      </span>
      <span className="mt-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-[#999]">
        {(index + 1).toString().padStart(2, "0")}
      </span>
    </motion.div>
  );
}

function DesktopZigzagTimeline({
  milestones,
  L,
  reduce,
}: {
  milestones: readonly Milestone[];
  L: Locale;
  reduce: boolean | null;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { amount: 0.35, once: true });

  return (
    <div ref={containerRef} className="relative mt-14 hidden lg:mt-16 lg:block">
      <div
        className="pointer-events-none absolute inset-x-[6%] top-1/2 z-0 -translate-y-1/2"
        aria-hidden
      >
        <div className="relative h-[3px]">
          <div className="absolute inset-0 rounded-full bg-[#ececec]" />
          <motion.div
            className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#C41E24]/20 via-[#C41E24] to-[#C41E24]/20"
            initial={reduce ? false : { scaleX: 0 }}
            animate={inView || reduce ? { scaleX: 1 } : { scaleX: 0 }}
            transition={{ duration: 1.2, ease: aboutEase }}
            style={{ originX: 0 }}
          />
        </div>
      </div>

      <ol className="relative z-10 grid grid-cols-4 gap-x-3 xl:gap-x-5">
        {milestones.map((m, i) => {
          const cardAbove = i % 2 === 0;
          return (
            <li
              key={milestoneBadge(m, L)}
              className="grid grid-rows-[1fr_auto_1fr] items-stretch"
            >
              <div className="flex min-h-[200px] flex-col items-center justify-end px-1 pb-3 xl:min-h-[220px]">
                {cardAbove && (
                  <>
                    <MilestoneCard
                      m={m}
                      L={L}
                      index={i}
                      reduce={reduce}
                      className="max-w-[300px]"
                    />
                    <motion.span
                      className="mt-3 h-10 w-px bg-gradient-to-b from-[#C41E24]/50 to-[#C41E24]"
                      initial={reduce ? false : { scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.35,
                        ease: aboutEase,
                        delay: 0.2 + i * 0.08,
                      }}
                      style={{ originY: 1 }}
                      aria-hidden
                    />
                  </>
                )}
              </div>

              <TimelineNode m={m} L={L} index={i} reduce={reduce} />

              <div className="flex min-h-[200px] flex-col items-center justify-start px-1 pt-3 xl:min-h-[220px]">
                {!cardAbove && (
                  <>
                    <motion.span
                      className="mb-3 h-10 w-px bg-gradient-to-b from-[#C41E24] to-[#C41E24]/50"
                      initial={reduce ? false : { scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{
                        duration: 0.35,
                        ease: aboutEase,
                        delay: 0.2 + i * 0.08,
                      }}
                      style={{ originY: 0 }}
                      aria-hidden
                    />
                    <MilestoneCard
                      m={m}
                      L={L}
                      index={i}
                      reduce={reduce}
                      className="max-w-[300px]"
                    />
                  </>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function MobileTimelineItem({
  m,
  L,
  index,
  reduce,
  isLast,
}: {
  m: Milestone;
  L: Locale;
  index: number;
  reduce: boolean | null;
  isLast: boolean;
}) {
  const itemRef = useRef<HTMLLIElement>(null);
  const isActive = useInView(itemRef, { amount: 0.55, margin: "-20% 0px" });

  const badge = milestoneBadge(m, L);

  return (
    <li ref={itemRef} className="relative flex gap-4 sm:gap-5">
      <div className="relative flex w-11 shrink-0 flex-col items-center sm:w-12">
        <motion.span
          className={`relative z-10 flex h-10 w-10 items-center justify-center rounded-full text-[9px] font-bold text-white shadow-[0_3px_12px_rgba(196,30,36,0.35)] ring-4 ring-white transition-all duration-300 sm:h-11 sm:w-11 sm:text-[10px] ${
            isActive ? "scale-110 bg-[#C41E24]" : "bg-[#C41E24]/85"
          }`}
          initial={reduce ? false : { scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{
            type: "spring",
            stiffness: 400,
            damping: 22,
            delay: reduce ? 0 : index * 0.06,
          }}
        >
          {m.year ? m.year.slice(2) : badge.slice(0, 3)}
        </motion.span>
        {!isLast && (
          <motion.div
            className={`mt-1 w-px flex-1 origin-top transition-colors duration-300 ${
              isActive
                ? "bg-gradient-to-b from-[#C41E24] to-[#C41E24]/30"
                : "bg-gradient-to-b from-[#C41E24]/50 to-[#e8e8e8]"
            }`}
            initial={reduce ? false : { scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.45,
              ease: aboutEase,
              delay: reduce ? 0 : 0.1 + index * 0.08,
            }}
            aria-hidden
          />
        )}
      </div>

      <div className="mb-8 min-w-0 flex-1 sm:mb-10">
        <MilestoneCard
          m={m}
          L={L}
          index={index}
          reduce={reduce}
          active={isActive}
        />
      </div>
    </li>
  );
}

function MobileTimeline({
  milestones,
  L,
  reduce,
}: {
  milestones: readonly Milestone[];
  L: Locale;
  reduce: boolean | null;
}) {
  return (
    <div className="relative mt-10 sm:mt-12 lg:hidden">
      <ol className="relative space-y-0">
        {milestones.map((m, i) => (
          <MobileTimelineItem
            key={`${milestoneBadge(m, L)}-mob`}
            m={m}
            L={L}
            index={i}
            reduce={reduce}
            isLast={i === milestones.length - 1}
          />
        ))}
      </ol>
    </div>
  );
}

export function HistorySection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = aboutCopy.history;
  const milestones = t.milestones;

  const headingVariants: Variants = {
    hidden: { opacity: 0, y: 14 },
    show: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.5, ease: aboutEase },
    },
  };

  return (
    <section
      id={aboutSectionAnchors.history}
      className="scroll-mt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset))] overflow-hidden bg-white px-4 py-12 text-[#1a1a1a] sm:px-6 sm:py-16 lg:px-8"
    >
      <div className="mx-auto min-w-0 max-w-[1440px]">
        <motion.div
          initial={reduce ? false : "hidden"}
          whileInView="show"
          viewport={{ once: true }}
          variants={headingVariants}
        >
          <AboutSectionHeading>{t.title[L]}</AboutSectionHeading>
        </motion.div>

        <DesktopZigzagTimeline
          milestones={milestones}
          L={L}
          reduce={reduce}
        />

        <MobileTimeline milestones={milestones} L={L} reduce={reduce} />
      </div>
    </section>
  );
}
