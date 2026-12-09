import type { Metadata } from "next";

import { MainLanding } from "@/components/home/main-landing/MainLanding";
import { mainLandingSeo } from "@/data/main-landing-content";
import { SITE_LEGAL_NAME } from "@/lib/constants";
import { canonicalAlternatesBilingual } from "@/lib/seo";

export const metadata: Metadata = {
  title: mainLandingSeo.title.es,
  description: mainLandingSeo.description.es,
  openGraph: {
    siteName: SITE_LEGAL_NAME,
    title: mainLandingSeo.title.es,
    description: mainLandingSeo.description.es,
  },
  alternates: canonicalAlternatesBilingual("/", "/en", "es"),
};

function JsonLd() {
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "HTL Palletizer Solution",
    description: mainLandingSeo.description.es,
    brand: { "@type": "Brand", name: "HTL Electronics" },
    manufacturer: {
      "@type": "Organization",
      name: SITE_LEGAL_NAME,
    },
  };

  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Soluciones de automatización y robótica colaborativa",
    description: mainLandingSeo.description.es,
    provider: {
      "@type": "Organization",
      name: SITE_LEGAL_NAME,
    },
    areaServed: "MX",
  };

  const org = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_LEGAL_NAME,
    url: "https://www.htlelectronics.com/",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(product) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(service) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(org) }}
      />
    </>
  );
}

export default function Home() {
  return (
    <>
      <link
        rel="preload"
        as="image"
        href="/media/palletizer/eol-cell.webp"
        fetchPriority="high"
      />
      <JsonLd />
      <MainLanding />
    </>
  );
}
