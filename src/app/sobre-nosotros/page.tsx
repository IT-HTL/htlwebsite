import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { aboutCopy } from "@/data/about-content";
import { canonicalAlternatesBilingual } from "@/lib/seo";

const AboutPageClient = dynamic(
  () =>
    import("@/components/about/AboutPageClient").then((mod) => ({
      default: mod.AboutPageClient,
    })),
  { loading: () => <div className="min-h-[50vh]" aria-hidden /> },
);

/** Metadata fija ES; copy bilingüe vive en cliente vía `aboutCopy`. */

export const metadata: Metadata = {
  title: aboutCopy.metaTitle.es,
  description: aboutCopy.metaDescription.es,
  alternates: canonicalAlternatesBilingual(
    "/sobre-nosotros",
    "/en/about",
    "es",
  ),
};

export default function SobreNosotrosPage() {
  return <AboutPageClient />;
}
