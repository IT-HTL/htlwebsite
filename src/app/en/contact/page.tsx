import type { Metadata } from "next";

import { ContactPageClient } from "@/components/contact/ContactPageClient";
import { contactCopy } from "@/data/contact-content";
import { canonicalAlternatesBilingual } from "@/lib/seo";

export const metadata: Metadata = {
  title: contactCopy.metaTitle.en,
  description: contactCopy.metaDescription.en,
  alternates: canonicalAlternatesBilingual("/contacto", "/en/contact", "en"),
};

export default function EnContactPage() {
  return <ContactPageClient />;
}
