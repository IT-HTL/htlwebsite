"use client";

import { Suspense } from "react";

import { EvaluationForm } from "@/components/home/palletizer/EvaluationForm";
import { ConfigurationsCatalog } from "@/components/services/palletizer-solution/ConfigurationsCatalog";
import { ConfiguratorSection } from "@/components/services/palletizer-solution/ConfiguratorSection";
import { ConveyorsEngineering } from "@/components/services/palletizer-solution/ConveyorsEngineering";
import { CriteriaSection } from "@/components/services/palletizer-solution/CriteriaSection";
import { InfeedValidation } from "@/components/services/palletizer-solution/InfeedValidation";
import { CustomersCarousel } from "@/components/services/palletizer-solution/CustomersCarousel";
import { PalletizerSolutionHero } from "@/components/services/palletizer-solution/PalletizerSolutionHero";
import { SolutionCta } from "@/components/services/palletizer-solution/SolutionCta";

/**
 * Landing HTL Palletizer Solution — `/soluciones/paletizadores`.
 */
export function PalletizerSolutionPage() {
  return (
    <div className="palletizer-solution-page min-w-0 overflow-x-clip bg-void">
      <PalletizerSolutionHero />
      <CustomersCarousel />
      <CriteriaSection />
      <ConfiguratorSection />
      <ConfigurationsCatalog />
      <ConveyorsEngineering />
      <InfeedValidation />
      <SolutionCta />
      <Suspense
        fallback={<div className="min-h-[420px] bg-graphite" aria-hidden />}
      >
        <EvaluationForm />
      </Suspense>
    </div>
  );
}
