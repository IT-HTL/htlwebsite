"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Headset } from "lucide-react";
import Image from "next/image";
import type { ReactNode } from "react";

import { Reveal } from "@/components/services/palletizer-solution/ui";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";
import { palletizerSolution } from "@/data/palletizer-solution-content";
import {
  PALLETIZER_EVALUATION_HREF,
  scrollToPalletizerEvaluation,
} from "@/lib/palletizer-scroll";

/**
 * CTA final premium (siempre oscuro). Compatible claro/oscuro vía
 * `.palletizer-solution-dark` + `text-keep-white`.
 */
export function SolutionCta() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const t = palletizerSolution.cta;
  const reduce = useReducedMotion();

  return (
    <section
      id="contacto"
      className="palletizer-solution-dark relative overflow-hidden border-b border-white/10 bg-[#07090C]"
    >
      <div className="relative isolate min-h-[320px] sm:min-h-[340px]">
        <div className="absolute inset-0" aria-hidden>
          <Image
            src={palletizerLanding.media.dualPallet}
            alt=""
            fill
            className="object-cover object-[72%_center] scale-105"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-[#050508]/78" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#050508] via-[#050508]/55 to-[#050508]/25" />
        </div>

        {/* Diagonal crimson panel */}
        <div
          className="pointer-events-none absolute inset-y-0 left-0 z-[1] hidden w-[64%] lg:block"
          style={{
            clipPath: "polygon(0 0, 100% 0, 66% 100%, 0 100%)",
            background:
              "linear-gradient(135deg, #3a0a0e 0%, #160508 42%, #07090C 100%)",
          }}
          aria-hidden
        />
        <motion.div
          className="pointer-events-none absolute inset-y-0 left-0 z-[1] hidden w-[64%] lg:block"
          style={{
            clipPath: "polygon(94% 0, 100% 0, 68% 100%, 62% 100%)",
            background:
              "linear-gradient(180deg, rgba(229,26,36,0.55), rgba(229,26,36,0.15))",
          }}
          animate={
            reduce
              ? undefined
              : { opacity: [0.55, 0.9, 0.55] }
          }
          transition={
            reduce
              ? undefined
              : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }
          }
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-1/2 bg-gradient-to-t from-[#E51A24]/25 via-transparent to-transparent lg:hidden"
          aria-hidden
        />

        <div className="relative z-10 mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 sm:py-16 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-[4.25rem]">
          <Reveal className="space-y-4 lg:col-span-5">
            <span className="text-keep-white text-[11px] font-bold uppercase tracking-[0.22em] text-[#E51A24]">
              {t.eyebrow[L]}
            </span>
            <h2 className="text-keep-white max-w-lg font-display text-[1.7rem] font-black leading-[1.12] tracking-tight text-white sm:text-3xl lg:text-[2.1rem]">
              {t.title[L]}
            </h2>
            <p className="text-keep-white max-w-md text-sm leading-relaxed text-white/70 sm:text-[15px]">
              {t.body[L]}
            </p>
          </Reveal>

          <Reveal
            delay={0.08}
            className="flex flex-col gap-5 lg:col-span-7 lg:items-end"
          >
            <a
              href={PALLETIZER_EVALUATION_HREF}
              onClick={scrollToPalletizerEvaluation}
              className="text-keep-white inline-flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-lg bg-[#E51A24] px-9 py-4 text-sm font-bold text-white shadow-[0_16px_48px_rgba(229,26,36,0.45)] transition duration-200 hover:scale-[1.02] hover:bg-[#c8141d] hover:shadow-[0_20px_56px_rgba(229,26,36,0.55)] active:scale-[0.99] sm:w-auto sm:min-w-[300px]"
            >
              {t.button[L]}
              <ArrowUpRight className="size-4" strokeWidth={2.5} />
            </a>

            <div className="grid w-full grid-cols-1 gap-2.5 sm:grid-cols-3 lg:max-w-2xl">
              <PartnerChip>
                <span className="text-keep-white flex size-9 shrink-0 items-center justify-center rounded-md bg-white text-[12px] font-black tracking-tight text-[#111]">
                  UR
                </span>
                <div className="min-w-0">
                  <div className="relative mb-0.5 h-3.5 w-[4.75rem]">
                    <Image
                      src="/Resources_Videos_and_Images/Teradyne_logo.svg"
                      alt="Teradyne"
                      fill
                      className="object-contain object-left brightness-0 invert"
                      sizes="76px"
                    />
                  </div>
                  <p className="text-keep-white truncate text-[9px] font-medium text-sky-300">
                    Robotics CSI
                  </p>
                </div>
              </PartnerChip>

              <PartnerChip>
                <div className="relative h-5 w-[4.5rem] shrink-0">
                  <Image
                    src="/Resources_Videos_and_Images/Robotiq_logo.svg"
                    alt="Robotiq"
                    fill
                    className="object-contain object-left brightness-0 invert"
                    sizes="72px"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-keep-white text-[10px] font-bold uppercase leading-tight tracking-wide text-white">
                    Expert Partner
                  </p>
                  <p className="text-keep-white text-[9px] text-white/55">
                    Palletizing
                  </p>
                </div>
              </PartnerChip>

              <PartnerChip>
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white/10 text-white">
                  <Headset className="size-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <p className="text-keep-white text-[10px] font-bold uppercase tracking-wide text-white">
                    {L === "es" ? "Soporte local" : "Local support"}
                  </p>
                  <p className="text-keep-white text-[9px] text-white/55">
                    {L === "es" ? "en México" : "in Mexico"}
                  </p>
                </div>
              </PartnerChip>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

function PartnerChip({ children }: { children: ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 rounded-xl border border-white/15 bg-[#0B0D11]/85 px-3 py-3 shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition hover:border-white/28 hover:bg-[#0B0D11]">
      {children}
    </div>
  );
}
