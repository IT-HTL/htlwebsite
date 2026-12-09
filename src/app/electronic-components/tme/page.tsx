import type { Metadata } from "next";
import { Suspense } from "react";

import { TmeLandingPageClient } from "@/components/electronic-components/TmeLandingPageClient";
import { canonicalOnly, canonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Catálogo TME — Componentes electrónicos con HTL",
  description:
    "Landing del catálogo TME con HTL: stock en vivo, cotización guiada e importación a México con trazabilidad.",
  alternates: canonicalOnly("/electronic-components/tme"),
  openGraph: {
    title: "HTL · Catálogo TME",
    description:
      "Explora el catálogo TME con HTL: componentes en vivo, importación incluida y proceso claro de cotización.",
    url: canonicalUrl("/electronic-components/tme"),
  },
};

export default function TmeLandingPage() {
  return (
    <Suspense fallback={<div className="min-h-[50vh]" aria-hidden />}>
      <TmeLandingPageClient />
    </Suspense>
  );
}
