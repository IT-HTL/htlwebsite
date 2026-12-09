"use client";

import {
  ArrowUpDown,
  Boxes,
  Cuboid,
  LayoutGrid,
  Package,
  Ruler,
  Timer,
  type LucideIcon,
} from "lucide-react";

import {
  Eyebrow,
  Reveal,
  SectionShell,
  techCardClass,
} from "@/components/services/palletizer-solution/ui";
import { useLanguage } from "@/contexts/language-context";
import { palletizerSolution } from "@/data/palletizer-solution-content";

const ICONS: Record<string, LucideIcon> = {
  box: Cuboid,
  layout: LayoutGrid,
  height: ArrowUpDown,
  timer: Timer,
  ruler: Ruler,
  conveyor: Boxes,
};

export function CriteriaSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const t = palletizerSolution.criteria;

  return (
    <SectionShell className="bg-night py-16 sm:py-20">
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
        <Reveal className="space-y-4 lg:col-span-5">
          <Eyebrow>
            {L === "es" ? "Ingeniería de aplicación" : "Application engineering"}
          </Eyebrow>
          <h2 className="font-display text-2xl font-extrabold leading-snug tracking-tight text-heading sm:text-3xl lg:text-[2rem]">
            {t.title[L]}
          </h2>
          <p className="max-w-md text-sm leading-relaxed text-muted sm:text-[15px]">
            {t.body[L]}
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 md:grid-cols-3 lg:col-span-7">
          {t.items.map((item, i) => {
            const Icon = ICONS[item.icon] ?? Package;
            return (
              <Reveal
                key={item.id}
                delay={0.05 * i}
                className={`${techCardClass} flex items-start gap-3.5 p-4`}
              >
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-accent/25 bg-accent/10 text-accent transition group-hover/card:border-accent/50 group-hover/card:bg-accent/15">
                  <Icon className="size-5" strokeWidth={1.75} />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-heading">
                    {item.title[L]}
                  </p>
                  <p className="mt-1 text-[12px] leading-snug text-muted">
                    {item.body[L]}
                  </p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </SectionShell>
  );
}
