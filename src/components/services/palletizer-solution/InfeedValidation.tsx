"use client";

import { CheckCircle2, Info } from "lucide-react";
import Image from "next/image";

import {
  Eyebrow,
  Reveal,
  SectionShell,
  techCardClass,
} from "@/components/services/palletizer-solution/ui";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";
import { palletizerSolution } from "@/data/palletizer-solution-content";

export function InfeedValidation() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const t = palletizerSolution.infeed;

  return (
    <SectionShell className="bg-night py-16 sm:py-20">
      <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-5">
          <div
            className={`${techCardClass} relative overflow-hidden p-3 sm:p-3.5`}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl border border-[rgb(var(--on-surface-rgb)/0.1)]">
              <Image
                src={palletizerLanding.media.conveyor}
                alt=""
                fill
                className="object-cover transition duration-700 group-hover/card:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 40vw"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-void/90 via-void/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-4 sm:p-5">
                <p className="font-display text-sm font-bold text-heading sm:text-base">
                  {t.visualCaption[L]}
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        <div className="space-y-6 lg:col-span-7">
          <Reveal className="space-y-3">
            <Eyebrow>{t.eyebrow[L]}</Eyebrow>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-heading sm:text-3xl lg:text-[2rem]">
              {t.title[L]}
            </h2>
            <p className="text-sm text-muted sm:text-[15px]">{t.subtitle[L]}</p>
          </Reveal>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {t.checks.map((check, i) => (
              <Reveal
                key={check.n}
                delay={0.04 * i}
                className="flex items-start gap-3 rounded-xl border border-[rgb(var(--on-surface-rgb)/0.08)] bg-[rgb(var(--on-surface-rgb)/0.03)] p-3.5 text-sm text-heading/90 transition hover:border-accent/30"
              >
                <CheckCircle2 className="mt-0.5 size-[18px] shrink-0 text-sky-500" />
                <span className="leading-snug">
                  <strong className="text-heading">{check.n}.</strong>{" "}
                  {check.text[L]}
                </span>
              </Reveal>
            ))}
          </div>

          <Reveal
            delay={0.2}
            className="flex items-start gap-3 rounded-xl border border-sky-500/25 bg-sky-500/10 p-4"
          >
            <Info className="mt-0.5 size-5 shrink-0 text-sky-500" />
            <p className="text-sm leading-relaxed text-heading/90">
              {t.warning[L]}
            </p>
          </Reveal>
        </div>
      </div>
    </SectionShell>
  );
}
