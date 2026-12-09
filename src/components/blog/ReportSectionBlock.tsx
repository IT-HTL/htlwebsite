"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

import { ReportSectionMedia } from "@/components/blog/ReportSectionMedia";
import {
  formatReportSectionNumber,
  splitReportParagraphs,
} from "@/lib/blog-report-utils";

const easOut = [0.22, 1, 0.36, 1] as const;

const paragraphVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, delay: i * 0.07, ease: easOut },
  }),
};

type Props = {
  id: string;
  index: number;
  heading: string;
  content: string;
  sectionLabel: string;
  imageUrl?: string;
  videoUrl?: string;
  mediaCaption?: string;
};

function BulletParagraph({ text }: { text: string }) {
  const trimmed = text.trim();
  if (!trimmed.startsWith("- ")) {
    return <p>{text}</p>;
  }

  const items = trimmed
    .split(/\n/)
    .map((line) => line.replace(/^-\s*/, "").trim())
    .filter(Boolean);

  if (items.length <= 1) {
    return <p>{text.replace(/^-\s*/, "")}</p>;
  }

  return (
    <ul className="space-y-2 pl-1">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5">
          <span
            className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent-glow shadow-[0_0_8px_rgba(56,189,248,0.45)]"
            aria-hidden
          />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function ReportSectionBlock({
  id,
  index,
  heading,
  content,
  sectionLabel,
  imageUrl,
  videoUrl,
  mediaCaption,
}: Props) {
  const reduceMotion = useReducedMotion();
  const paragraphs = splitReportParagraphs(content);
  const isEven = index % 2 === 0;

  return (
    <motion.section
      id={id}
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12%" }}
      transition={{ duration: 0.5, ease: easOut }}
      className="group scroll-mt-32"
    >
      <div
        className={`relative overflow-hidden rounded-2xl border shadow-glass backdrop-blur-sm transition duration-500 hover:border-accent/25 hover:shadow-[0_0_40px_rgba(56,189,248,0.08)] ${
          isEven
            ? "border-onSurface/10 bg-gradient-to-br from-night/90 via-graphite/40 to-void/80"
            : "border-accent/12 bg-gradient-to-br from-accent/[0.06] via-night/85 to-void/90"
        }`}
      >
        <div
          className="pointer-events-none absolute inset-y-0 left-0 w-1 bg-gradient-to-b from-accent via-accent-glow to-accent/20 opacity-80 transition-opacity duration-500 group-hover:opacity-100"
          aria-hidden
        />

        <div className="relative p-5 sm:p-7 lg:p-8">
          <div className="flex flex-wrap items-start gap-3 sm:gap-4">
            <motion.span
              initial={reduceMotion ? false : { scale: 0.85, opacity: 0 }}
              whileInView={reduceMotion ? undefined : { scale: 1, opacity: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.35, ease: easOut }}
              className="inline-flex min-w-[2.75rem] items-center justify-center rounded-xl border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-xs font-bold tabular-nums text-accent-glow shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              aria-hidden
            >
              {formatReportSectionNumber(index)}
            </motion.span>

            <div className="min-w-0 flex-1">
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-steel/75">
                {sectionLabel}
              </p>
              <h2 className="mt-1 font-display text-xl font-semibold tracking-tight text-heading sm:text-2xl lg:text-[1.65rem]">
                {heading}
              </h2>
            </div>
          </div>

          <ReportSectionMedia
            imageUrl={imageUrl}
            videoUrl={videoUrl}
            caption={mediaCaption}
            heading={heading}
          />

          <div className="mt-5 space-y-4 border-t border-onSurface/10 pt-5 sm:mt-6 sm:pt-6">
            {paragraphs.map((paragraph, pIndex) => {
              const isLead = pIndex === 0;
              const bodyClass = isLead
                ? "text-base font-medium leading-relaxed text-frost/95 sm:text-lg"
                : "text-sm leading-relaxed text-steel sm:text-base";

              const inner: ReactNode = (
                <div className={bodyClass}>
                  <BulletParagraph text={paragraph} />
                </div>
              );

              if (reduceMotion) {
                return (
                  <div key={`${id}-p-${pIndex}`}>
                    {isLead ? (
                      <div className="rounded-xl border border-accent/15 bg-accent/[0.04] px-4 py-3.5 sm:px-5">
                        {inner}
                      </div>
                    ) : (
                      inner
                    )}
                  </div>
                );
              }

              return (
                <motion.div
                  key={`${id}-p-${pIndex}`}
                  custom={pIndex}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, margin: "-8%" }}
                  variants={paragraphVariants}
                >
                  {isLead ? (
                    <div className="rounded-xl border border-accent/15 bg-accent/[0.04] px-4 py-3.5 sm:px-5">
                      {inner}
                    </div>
                  ) : (
                    inner
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.section>
  );
}
