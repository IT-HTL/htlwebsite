import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { contactCopy } from "@/data/contact-content";
import { canonicalAlternatesBilingual } from "@/lib/seo";

const ContactPageClient = dynamic(
  () =>
    import("@/components/contact/ContactPageClient").then((mod) => ({
      default: mod.ContactPageClient,
    })),
  { loading: () => <div className="min-h-[50vh]" aria-hidden /> },
);

/** Metadata ES; formulario mailto + validación en `ContactPageClient`. */

export const metadata: Metadata = {
  title: contactCopy.metaTitle.es,
  description: contactCopy.metaDescription.es,
  alternates: canonicalAlternatesBilingual("/contacto", "/en/contact", "es"),
};

export default function ContactPage() {
  return <ContactPageClient />;
}
