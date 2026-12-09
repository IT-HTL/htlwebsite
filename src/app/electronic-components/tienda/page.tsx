import type { Metadata } from "next";
import { Suspense } from "react";

import { ElectronicShopPageClient } from "@/components/electronic-components/shop/ElectronicShopPageClient";
import { canonicalOnly, canonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Marketplace de componentes electrónicos",
  description:
    "Catálogo HTL: componentes industriales y cobots Universal Robots (e-Series, UR-Series y g-Series) con cotización e importación incluida a México.",
  alternates: canonicalOnly("/electronic-components/tienda"),
  openGraph: {
    title: "HTL Marketplace — Componentes electrónicos",
    description:
      "Arma tu lista de cotización con marcas industriales y recibe precio todo incluido a México.",
    url: canonicalUrl("/electronic-components/tienda"),
  },
};

export default function ElectronicComponentsShopPage() {
  return (
    <Suspense fallback={null}>
      <ElectronicShopPageClient />
    </Suspense>
  );
}
