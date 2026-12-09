import type { Metadata } from "next";

import { MainLanding } from "@/components/home/main-landing/MainLanding";
import { mainLandingSeo } from "@/data/main-landing-content";
import { SITE_LEGAL_NAME } from "@/lib/constants";
import { canonicalAlternatesBilingual } from "@/lib/seo";

export const metadata: Metadata = {
  title: mainLandingSeo.title.en,
  description: mainLandingSeo.description.en,
  openGraph: {
    siteName: SITE_LEGAL_NAME,
    title: mainLandingSeo.title.en,
    description: mainLandingSeo.description.en,
  },
  alternates: canonicalAlternatesBilingual("/", "/en", "en"),
};

function JsonLd() {
  const product = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: "HTL Palletizer Solution",
    description: mainLandingSeo.description.en,
    brand: { "@type": "Brand", name: "HTL Electronics" },
    manufacturer: {
      "@type": "Organization",
      name: SITE_LEGAL_NAME,
    },
  };

  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: "Collaborative automation and robotics solutions",
    description: mainLandingSeo.description.en,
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

export default function EnHome() {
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
