import type { Metadata } from "next";
import dynamic from "next/dynamic";

import { SITE_LEGAL_NAME } from "@/lib/constants";
import { canonicalOnly, canonicalUrl } from "@/lib/seo";

const ElectronicComponentsPageClient = dynamic(
  () =>
    import("@/components/electronic-components/ElectronicComponentsPageClient").then(
      (mod) => ({
        default: mod.ElectronicComponentsPageClient,
      }),
    ),
  { loading: () => <div className="min-h-[60vh]" aria-hidden /> },
);

export const metadata: Metadata = {
  title: "Componentes electrónicos",
  description:
    "Importación y entrega de componentes electrónicos en México con aranceles pagados, factura con pedimento y precio todo incluido — HTL Electronics.",
  alternates: canonicalOnly("/electronic-components"),
  openGraph: {
    title: "Componentes electrónicos | HTL Electronics",
    description:
      "Compra en HTL: importación por tu cuenta, factura mexicana con pedimento y entrega local.",
    url: canonicalUrl("/electronic-components"),
    siteName: SITE_LEGAL_NAME,
    locale: "es_MX",
    type: "website",
  },
};

export default function ElectronicComponentsPage() {
  return <ElectronicComponentsPageClient />;
}
