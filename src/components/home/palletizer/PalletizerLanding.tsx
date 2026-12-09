"use client";

import { Suspense } from "react";

import {
  ContinuitySection,
  TrustBar,
} from "@/components/home/palletizer/ContinuitySection";
import { ConveyorEoatSection } from "@/components/home/palletizer/ConveyorEoatSection";
import { EndOfLineSection } from "@/components/home/palletizer/EndOfLineSection";
import { EvaluationForm } from "@/components/home/palletizer/EvaluationForm";
import { FaqSection } from "@/components/home/palletizer/FaqSection";
import { FinalCta } from "@/components/home/palletizer/FinalCta";
import { ProcessTimeline } from "@/components/home/palletizer/ProcessTimeline";
import { StatsStrip } from "@/components/home/palletizer/StatsStrip";
import { TwoRoutesSection } from "@/components/home/palletizer/TwoRoutesSection";

/**
 * Cuerpo de la landing del paletizador (debajo del hero).
 * Estética mockup: blanco / rojo HTL / grafito.
 */
export function PalletizerLanding() {
  return (
    <div className="min-w-0 overflow-x-clip bg-white">
      <StatsStrip />
      <EndOfLineSection />
      <TwoRoutesSection />
      <ConveyorEoatSection />
      <Suspense
        fallback={<div className="min-h-[420px] bg-[#2B2B2B]" aria-hidden />}
      >
        <EvaluationForm />
      </Suspense>
      <ProcessTimeline />
      <ContinuitySection />
      <TrustBar />
      <FaqSection />
      <FinalCta />
    </div>
  );
}
