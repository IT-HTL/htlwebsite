import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Sora } from "next/font/google";

/**
 * Shell raíz: fuentes → variables CSS, metadata, shell sticky (navbar + main + footer).
 *
 * - `suppressHydrationWarning` en html/body: extensiones que mutan DOM antes de hidratar.
 * - `<head>` manual: meta `darkreader-lock` (mitiga Dark Reader + Lucide SVG).
 * - Iconografía app: `SITE_LOGO_SRC` debe existir bajo `public/`.
 */

import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";
import { InlineHeadScript } from "@/components/layout/InlineHeadScript";
import { SiteChrome } from "@/components/layout/SiteChrome";
import {
  SITE_LEGAL_NAME,
  SITE_LOGO_SRC,
  SITE_URL,
} from "@/lib/constants";
import { buildSiteSchemaGraph } from "@/lib/site-schema";

import { THEME_INIT_SCRIPT } from "@/lib/theme-init-script";

import { Providers } from "./providers";
import "./globals.css";

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  /** `optional` evita CLS por swap de métricas en móvil (PageSpeed). */
  display: "optional",
  weight: ["400", "600"],
  adjustFontFallback: true,
  preload: true,
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fbfbfc",
};

const siteSchema = buildSiteSchemaGraph();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: SITE_LEGAL_NAME,
  title: {
    default: "HTL Electronics | Tecnologías colaborativas e intralogística",
    template: "%s | HTL Electronics",
  },
  description:
    "Distribución e integración de cobots Universal Robots, AMR MiR, Robotiq y wheel.me, con suministro de componentes y soporte local en México.",
  keywords: [
    "HTL Electronics",
    "MiR",
    "Universal Robots",
    "Robotiq",
    "tecnologías colaborativas",
    "intralogística autónoma",
    "logística interna",
  ],
  authors: [{ name: SITE_LEGAL_NAME, url: SITE_URL }],
  creator: SITE_LEGAL_NAME,
  publisher: SITE_LEGAL_NAME,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: SITE_LOGO_SRC, type: "image/png", sizes: "512x512" },
    ],
    apple: [{ url: SITE_LOGO_SRC, type: "image/png", sizes: "180x180" }],
    shortcut: SITE_LOGO_SRC,
  },
  openGraph: {
    title: "HTL Electronics | Tecnologías colaborativas e intralogística",
    description:
      "Distribución e integración de cobots Universal Robots, AMR MiR, Robotiq y wheel.me, con suministro de componentes y soporte local en México.",
    url: SITE_URL,
    siteName: SITE_LEGAL_NAME,
    images: [
      {
        url: SITE_URL + SITE_LOGO_SRC,
        width: 512,
        height: 512,
        alt: SITE_LEGAL_NAME,
      },
    ],
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "HTL Electronics",
    description:
      "Integración de AMR, cobots Universal Robots, paletizado y logística interna.",
    images: [SITE_URL + SITE_LOGO_SRC],
  },
  /** Search Console: varias `<meta name="google-site-verification" content="…" />` si hay varios códigos. */
  verification: {
    google: [
      "x0DyDhl_xvjCABE64L7l7X-9H1JMdld3aJm_Jzh_QYc",
      "iXohQj7IgE1-_1zKJSHeurAiQr3EUnmSbs8imctHci4",
      "1JJcqPQEeiHvjyhnhVI2uHditHyxxEW--H4ApwwaNzY",
    ],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-theme="light"
      suppressHydrationWarning
      className={`${sora.variable} ${jetbrainsMono.variable} h-full`}
    >
      <head>
        {/* Dark Reader: evita inyección en SVG (p. ej. data-darkreader-*) y avisos de hidratación. */}
        <meta name="darkreader-lock" />
        <link rel="icon" href={SITE_LOGO_SRC} type="image/png" sizes="512x512" />
      </head>
      <body
        className="flex min-h-full flex-col overflow-x-clip"
        suppressHydrationWarning
      >
        <InlineHeadScript id="htl-theme-init" html={THEME_INIT_SCRIPT} />
        <InlineHeadScript
          id="htl-site-schema"
          type="application/ld+json"
          html={JSON.stringify(siteSchema)}
        />
        <GoogleAnalytics />
        <Providers>
          <SiteChrome>{children}</SiteChrome>
        </Providers>
      </body>
    </html>
  );
}
