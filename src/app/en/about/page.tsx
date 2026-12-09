import type { Metadata } from "next";

import { AboutPageClient } from "@/components/about/AboutPageClient";
import { aboutCopy } from "@/data/about-content";
import { canonicalAlternatesBilingual } from "@/lib/seo";

export const metadata: Metadata = {
  title: aboutCopy.metaTitle.en,
  description: aboutCopy.metaDescription.en,
  alternates: canonicalAlternatesBilingual(
    "/sobre-nosotros",
    "/en/about",
    "en",
  ),
};

export default function EnAboutPage() {
  return <AboutPageClient />;
}
