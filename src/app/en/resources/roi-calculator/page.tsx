import type { Metadata } from "next";
import Link from "next/link";

import { RoiCalculator } from "@/components/roi/RoiCalculator";
import { canonicalAlternatesBilingual } from "@/lib/seo";

export const metadata: Metadata = {
  title: "ROI Calculator",
  description:
    "Estimate the return on investment of automating manual processes with HTL Electronics solutions.",
  alternates: canonicalAlternatesBilingual(
    "/recursos/calculadora-roi",
    "/en/resources/roi-calculator",
    "en",
  ),
};

export default function EnRoiCalculatorPage() {
  return (
    <div className="mx-auto min-w-0 max-w-7xl flex-1 px-3 py-10 sm:px-4 sm:py-14 md:py-16 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <p className="font-mono text-[10px] uppercase tracking-widest text-blue-400 sm:text-xs">
          Resources
        </p>
        <h1 className="mt-2 font-display text-2xl font-semibold text-heading sm:text-3xl md:text-4xl">
          Industrial ROI Calculator
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">
          Premium financial dashboard for operations leaders: model payroll,
          waste, HTL investment and 5-year projection with breakeven point.
        </p>
      </div>

      <RoiCalculator />

      <div className="mt-8">
        <Link href="/en/" className="text-sm text-steel hover:text-blue-400">
          ← Home
        </Link>
      </div>
    </div>
  );
}
