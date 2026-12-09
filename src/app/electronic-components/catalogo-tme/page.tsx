import type { Metadata } from "next";
import { Suspense } from "react";

import { TmeShopPageClient } from "@/components/electronic-components/shop/TmeShopPageClient";
import { canonicalOnly, canonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Catálogo TME — Componentes electrónicos",
  description:
    "Explora el catálogo TME en tiempo real: búsqueda, stock y precios vía API, con cotización e importación a México por HTL.",
  alternates: canonicalOnly("/electronic-components/catalogo-tme"),
  openGraph: {
    title: "HTL · Catálogo TME",
    description:
      "Busca componentes electrónicos en TME y arma tu lista de cotización con importación incluida a México.",
    url: canonicalUrl("/electronic-components/catalogo-tme"),
  },
};

export default function TmeCatalogPage() {
  return (
    <Suspense fallback={null}>
      <TmeShopPageClient />
    </Suspense>
  );
}
