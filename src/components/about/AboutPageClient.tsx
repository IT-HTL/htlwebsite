"use client";

/**
 * Sobre nosotros — misión, visión, valores e historia.
 * Estética alineada a la landing del paletizador (blanco / rojo HTL / grafito).
 */

import { AboutFinalCta } from "@/components/about/AboutFinalCta";
import { AboutHero } from "@/components/about/AboutHero";
import { HistorySection } from "@/components/about/HistorySection";
import { MissionVisionSection } from "@/components/about/MissionVisionSection";
import { ValuesSection } from "@/components/about/ValuesSection";

export function AboutPageClient() {
  return (
    <div className="min-w-0 overflow-x-clip bg-white">
      <AboutHero />
      <MissionVisionSection />
      <ValuesSection />
      <HistorySection />
      <AboutFinalCta />
    </div>
  );
}
