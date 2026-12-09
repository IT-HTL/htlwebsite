"use client";

import { motion, useReducedMotion } from "framer-motion";
import Image from "next/image";

import { IconCheckFilled } from "@/components/home/palletizer/icons";
import { useLanguage } from "@/contexts/language-context";
import { palletizerLanding } from "@/data/palletizer-landing-content";

const ease = [0.22, 1, 0.36, 1] as const;

export function ConveyorEoatSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const { conveyor, eoat, media } = palletizerLanding;

  return (
    <section className="bg-white px-4 py-12 text-[#1a1a1a] sm:px-6 sm:py-14 lg:px-8">
      <motion.div
        className="mx-auto grid max-w-[1440px] gap-10 lg:grid-cols-2 lg:gap-0"
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.2 }}
        transition={{ duration: 0.45, ease }}
      >
        <div className="grid items-center gap-5 md:grid-cols-2 lg:border-r lg:border-[#e5e5e5] lg:pr-10">
          <div>
            <h2 className="font-display text-[15px] font-bold uppercase leading-snug tracking-[0.03em] text-[#C41E24] sm:text-base">
              {conveyor.title[L]}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {conveyor.bullets.map((b) => (
                <li
                  key={b.es}
                  className="flex items-start gap-2.5 text-sm text-[#2b2b2b]"
                >
                  <IconCheckFilled size={18} className="mt-0.5 shrink-0" />
                  <span>{b[L]}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[8px] bg-[#f0f0f0]">
            <Image
              src={media.conveyor}
              alt={L === "es" ? "Conveyor HTL a medida" : "Custom HTL conveyor"}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 45vw, 320px"
            />
          </div>
        </div>

        <div className="grid items-center gap-5 md:grid-cols-2 lg:pl-10">
          <div className="relative order-2 aspect-[4/3] overflow-hidden rounded-[8px] bg-[#f0f0f0] md:order-1">
            <Image
              src={media.system}
              alt={L === "es" ? "EOAT HTL sobre producto" : "HTL EOAT over product"}
              fill
              className="object-cover object-center"
              sizes="(max-width: 768px) 100vw, (max-width: 1024px) 45vw, 320px"
            />
          </div>
          <div className="order-1 md:order-2">
            <h2 className="font-display text-[15px] font-bold uppercase leading-snug tracking-[0.03em] text-[#C41E24] sm:text-base">
              {eoat.title[L]}
            </h2>
            <ul className="mt-4 space-y-2.5">
              {eoat.bullets.map((b) => (
                <li
                  key={b.es}
                  className="flex items-start gap-2.5 text-sm text-[#2b2b2b]"
                >
                  <IconCheckFilled size={18} className="mt-0.5 shrink-0" />
                  <span>{b[L]}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
