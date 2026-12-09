import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { TmeManufacturerPageClient } from "@/components/electronic-components/shop/TmeManufacturerPageClient";
import {
  getAllTmeManufacturerPages,
  getTmeManufacturerPage,
  isTmeManufacturerPageSlug,
  tmeManufacturerHref,
} from "@/data/tme-manufacturer-pages";
import { canonicalOnly, canonicalUrl } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return getAllTmeManufacturerPages().map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const page = getTmeManufacturerPage(slug);
  if (!page) {
    return { title: "Fabricante TME" };
  }

  const path = tmeManufacturerHref(page.slug);
  return {
    title: page.seo.title.es,
    description: page.seo.description.es,
    alternates: canonicalOnly(path),
    openGraph: {
      title: page.seo.title.es,
      description: page.seo.description.es,
      url: canonicalUrl(path),
      images: [{ url: page.logoSrc }],
    },
  };
}

export default async function TmeManufacturerPage({ params }: Props) {
  const { slug } = await params;
  if (!isTmeManufacturerPageSlug(slug)) notFound();

  const page = getTmeManufacturerPage(slug);
  if (!page) notFound();

  return (
    <Suspense fallback={null}>
      <TmeManufacturerPageClient page={page} />
    </Suspense>
  );
}
