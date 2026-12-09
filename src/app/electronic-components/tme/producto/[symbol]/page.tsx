import type { Metadata } from "next";
import { Suspense } from "react";

import { TmeProductPageClient } from "@/components/electronic-components/TmeProductPageClient";
import {
  decodeTmeProductSymbolParam,
  tmeProductHref,
} from "@/lib/tme-product-routes";
import { canonicalOnly, canonicalUrl } from "@/lib/seo";

type Props = {
  params: Promise<{ symbol: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { symbol: raw } = await params;
  const symbol = decodeTmeProductSymbolParam(raw);
  const path = tmeProductHref(symbol);

  return {
    title: `${symbol} — Producto TME · HTL`,
    description: `Ficha TME de ${symbol}: stock, precio de referencia e importación a México con HTL.`,
    alternates: canonicalOnly(path),
    openGraph: {
      title: `${symbol} · TME · HTL`,
      description: `Consulta ${symbol} en el catálogo TME con HTL.`,
      url: canonicalUrl(path),
    },
  };
}

export default async function TmeProductPage({ params }: Props) {
  const { symbol: raw } = await params;
  const symbol = decodeTmeProductSymbolParam(raw);

  return (
    <Suspense fallback={<div className="min-h-[50vh]" aria-hidden />}>
      <TmeProductPageClient symbol={symbol} />
    </Suspense>
  );
}
