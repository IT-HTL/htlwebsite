import type { Metadata } from "next";
import Link from "next/link";

import { RoiCalculator } from "@/components/roi/RoiCalculator";
import { canonicalAlternatesBilingual } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Calculadora de ROI",
  description:
    "Estime el retorno de inversión de automatizar procesos manuales con soluciones HTL Electronics.",
  alternates: canonicalAlternatesBilingual(
    "/recursos/calculadora-roi",
    "/en/resources/roi-calculator",
    "es",
  ),
};

export default function CalculadoraRoiPage() {
  return (
    <div className="mx-auto min-w-0 max-w-7xl flex-1 px-3 py-10 sm:px-4 sm:py-14 md:py-16 lg:px-8">
      <div className="mb-8 max-w-2xl">
        <p className="font-mono text-[10px] uppercase tracking-widest text-blue-400 sm:text-xs">
          Recursos
        </p>
        <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">
          Dashboard financiero para directores de operaciones: modele su
          nómina, mermas, inversión HTL y proyección a 5 años con punto de
          equilibrio.
        </p>
      </div>

      <RoiCalculator />

      <div className="mt-8">
        <Link href="/" className="text-sm text-steel hover:text-blue-400">
          ← Inicio
        </Link>
      </div>
    </div>
  );
}
