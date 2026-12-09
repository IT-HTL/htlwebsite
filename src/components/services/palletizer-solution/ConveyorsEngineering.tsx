"use client";

import {
  ArrowLeftRight,
  ArrowUpDown,
  Cpu,
  Gauge,
  Layers,
  Link2,
  MoveHorizontal,
  Package,
  SlidersHorizontal,
  Spline,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";

import {
  Eyebrow,
  Reveal,
  SectionShell,
  techCardClass,
} from "@/components/services/palletizer-solution/ui";
import { useLanguage } from "@/contexts/language-context";
import { palletizerSolution } from "@/data/palletizer-solution-content";

const STAGE_ICONS: Record<string, LucideIcon> = {
  link: Link2,
  arrows: ArrowLeftRight,
  stack: Layers,
  curve: Spline,
};

const PARAM_ICONS: Record<string, LucideIcon> = {
  height: ArrowUpDown,
  width: MoveHorizontal,
  length: MoveHorizontal,
  gauge: Gauge,
  package: Package,
  layers: Layers,
  sliders: SlidersHorizontal,
  cpu: Cpu,
};

export function ConveyorsEngineering() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const t = palletizerSolution.conveyors;

  return (
    <SectionShell className="relative overflow-hidden bg-void py-16 sm:py-20">
      <div
        className="pointer-events-none absolute -right-20 top-10 size-72 rounded-full bg-accent/8 blur-3xl"
        aria-hidden
      />

      <div className="relative mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <Reveal className="max-w-2xl space-y-3">
          <Eyebrow>{t.eyebrow[L]}</Eyebrow>
          <h2 className="font-display text-2xl font-extrabold leading-snug tracking-tight text-heading sm:text-3xl lg:text-[2rem]">
            {t.title[L].includes(t.titleAccent[L]) ? (
              <>
                {t.title[L].replace(t.titleAccent[L], "")}
                <span className="text-accent">{t.titleAccent[L]}</span>
              </>
            ) : (
              t.title[L]
            )}
          </h2>
          <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
            {t.body[L]}
          </p>
        </Reveal>
        <Reveal
          delay={0.08}
          className="hidden shrink-0 rounded-xl border border-accent/25 bg-accent/10 px-5 py-3.5 text-right sm:block"
        >
          <span className="block text-xs font-bold text-heading">
            {t.aside.title[L]}
          </span>
          <span className="text-[11px] text-muted">{t.aside.body[L]}</span>
        </Reveal>
      </div>

      <div className="relative grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {t.stages.map((stage, i) => {
          const Icon = STAGE_ICONS[stage.icon] ?? Layers;
          return (
            <Reveal
              key={stage.n}
              delay={0.05 * i}
              className={`${techCardClass} overflow-hidden`}
            >
              <div className="relative h-36 border-b border-[rgb(var(--on-surface-rgb)/0.08)] bg-graphite sm:h-40">
                <Image
                  src={stage.image}
                  alt=""
                  fill
                  className="object-cover opacity-85 transition duration-500 group-hover/card:scale-105 group-hover/card:opacity-100"
                  sizes="(max-width: 640px) 100vw, 25vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-void/80 via-void/20 to-transparent" />
                <span className="absolute left-3 top-3 flex size-7 items-center justify-center rounded-full bg-accent text-xs font-bold text-keep-white shadow-lg shadow-accent/30">
                  {stage.n}
                </span>
                <Icon className="absolute bottom-3 right-3 size-7 text-white/75 drop-shadow" />
              </div>
              <div className="space-y-2 p-4">
                <h4 className="text-xs font-bold uppercase tracking-wider text-heading">
                  {stage.title[L]}
                </h4>
                <p className="text-[12px] leading-relaxed text-muted">
                  {stage.body[L]}
                </p>
              </div>
            </Reveal>
          );
        })}
      </div>

      <Reveal className="relative mt-10 border-t border-[rgb(var(--on-surface-rgb)/0.1)] pt-7">
        <p className="mb-4 text-xs font-bold uppercase tracking-wider text-muted">
          {t.paramsLabel[L]}
        </p>
        <div className="grid grid-cols-2 gap-2.5 text-center text-[11px] sm:grid-cols-4 md:grid-cols-8">
          {t.params.map((p) => {
            const Icon = PARAM_ICONS[p.icon] ?? Package;
            return (
              <div
                key={p.id}
                className="flex flex-col items-center gap-1.5 rounded-xl border border-[rgb(var(--on-surface-rgb)/0.1)] bg-graphite/80 p-3 text-heading/90 transition hover:-translate-y-0.5 hover:border-accent/40 hover:bg-accent/5"
              >
                <Icon className="size-4 text-accent" strokeWidth={1.75} />
                <span className="font-medium">{p.label[L]}</span>
              </div>
            );
          })}
        </div>
      </Reveal>
    </SectionShell>
  );
}
