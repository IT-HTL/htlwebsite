import { SITE_URL } from "@/lib/constants";
import { getAllBlogPostsServer } from "@/lib/blog-server";
import { ALL_PRODUCT_PAGE_SLUGS } from "@/lib/product-routes";
import {
  getAllTmeManufacturerPages,
  tmeManufacturerHref,
} from "@/data/tme-manufacturer-pages";

/** Slugs alineados con `generateStaticParams` de cada segmento dinámico. */
export const SITEMAP_SERVICE_SLUGS = [
  "htl-expert-services",
  "gsi",
  "simulations-capability",
  "training-center",
] as const;

export const SITEMAP_SOLUTION_SLUGS = [
  "internal-logistics",
  "paletizadores",
  "mobile-cobots",
  "pallet-lift",
  "pick-and-place",
  "collaborative-station",
  "robodk",
] as const;

export const SITEMAP_PARTNER_SLUGS = [
  "teradyne-robotics",
  "mir",
  "universal-robots",
  "robotiq",
  "wheel-me",
] as const;

export type SitemapChangeFreq =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export type SitemapEntry = {
  path: string;
  changefreq: SitemapChangeFreq;
  priority: number;
  /** Par hreflang es/en cuando existe versión en ambos idiomas. */
  alternates?: { es: string; en: string };
  /** Fecha ISO (YYYY-MM-DD) para `<lastmod>`. */
  lastmod?: string;
};

function pair(
  es: string,
  en: string,
  priority: number,
  changefreq: SitemapChangeFreq,
  lastmod?: string,
): SitemapEntry[] {
  const alternates = { es, en };
  return [
    { path: es, priority, changefreq, alternates, lastmod },
    { path: en, priority, changefreq, alternates, lastmod },
  ];
}

function staticSitemapEntries(): SitemapEntry[] {
  const entries: SitemapEntry[] = [
    ...pair("/", "/en", 1, "weekly"),
    ...pair("/sobre-nosotros", "/en/about", 0.85, "monthly"),
    ...pair("/contacto", "/en/contact", 0.85, "monthly"),
    ...pair("/documentacion", "/en/documentation", 0.75, "monthly"),
    ...pair(
      "/recursos/calculadora-roi",
      "/en/resources/roi-calculator",
      0.78,
      "monthly",
    ),
    ...pair("/blog", "/en/blog", 0.8, "weekly"),
    {
      path: "/electronic-components",
      priority: 0.9,
      changefreq: "weekly",
    },
    {
      path: "/electronic-components/tienda",
      priority: 0.88,
      changefreq: "weekly",
    },
    {
      path: "/electronic-components/tme",
      priority: 0.88,
      changefreq: "weekly",
    },
    {
      path: "/electronic-components/catalogo-tme",
      priority: 0.87,
      changefreq: "weekly",
    },
    ...getAllTmeManufacturerPages().map((page) => ({
      path: tmeManufacturerHref(page.slug),
      priority: 0.82,
      changefreq: "monthly" as const,
    })),
  ];

  for (const slug of SITEMAP_SERVICE_SLUGS) {
    entries.push(
      ...pair(`/servicios/${slug}`, `/en/servicios/${slug}`, 0.8, "monthly"),
    );
  }

  for (const slug of SITEMAP_SOLUTION_SLUGS) {
    entries.push(
      ...pair(`/soluciones/${slug}`, `/en/soluciones/${slug}`, 0.82, "monthly"),
    );
  }

  for (const slug of SITEMAP_PARTNER_SLUGS) {
    entries.push(
      ...pair(`/partners/${slug}`, `/en/partners/${slug}`, 0.85, "monthly"),
    );
  }

  for (const slug of ALL_PRODUCT_PAGE_SLUGS) {
    entries.push(
      ...pair(`/productos/${slug}`, `/en/productos/${slug}`, 0.88, "monthly"),
    );
  }

  return entries;
}

/** Todas las URLs indexables del sitio (rutas relativas, sin dominio). */
export async function getSitemapEntries(): Promise<SitemapEntry[]> {
  const entries = staticSitemapEntries();

  try {
    const posts = await getAllBlogPostsServer();
    for (const post of posts) {
      entries.push(
        ...pair(
          `/blog/${post.id}`,
          `/en/blog/${post.id}`,
          0.72,
          "weekly",
          post.publishedAt,
        ),
      );
    }
  } catch (error) {
    console.warn("[sitemap] No se pudieron incluir entradas del blog:", error);
  }

  return entries;
}

export async function getSitemapAbsoluteUrls(
  baseUrl = SITE_URL,
): Promise<string[]> {
  const base = baseUrl.replace(/\/$/, "");
  const entries = await getSitemapEntries();
  return entries.map((entry) => `${base}${entry.path}`);
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function alternateLinks(base: string, alternates: { es: string; en: string }): string {
  const esHref = `${base}${alternates.es}`;
  const enHref = `${base}${alternates.en}`;
  return [
    `    <xhtml:link rel="alternate" hreflang="es" href="${escapeXml(esHref)}" />`,
    `    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(enHref)}" />`,
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(esHref)}" />`,
  ].join("\n");
}

export async function buildSitemapXml(
  baseUrl = SITE_URL,
  defaultLastmod?: string,
): Promise<string> {
  const base = baseUrl.replace(/\/$/, "");
  const fallbackMod = (defaultLastmod ?? new Date().toISOString()).slice(0, 10);
  const entries = await getSitemapEntries();

  const urls = entries
    .map((entry) => {
      const loc = `${base}${entry.path}`;
      const mod = entry.lastmod ?? fallbackMod;
      const alternatesXml = entry.alternates
        ? `\n${alternateLinks(base, entry.alternates)}`
        : "";

      return [
        "  <url>",
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${mod}</lastmod>`,
        `    <changefreq>${entry.changefreq}</changefreq>`,
        `    <priority>${entry.priority.toFixed(2)}</priority>${alternatesXml}`,
        "  </url>",
      ].join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    urls,
    "</urlset>",
  ].join("\n");
}

/** Formato texto plano: una URL absoluta por línea (UTF-8). */
export async function buildSitemapTxt(baseUrl = SITE_URL): Promise<string> {
  const urls = await getSitemapAbsoluteUrls(baseUrl);
  return `${urls.join("\n")}\n`;
}

export const SITEMAP_CACHE_HEADERS = {
  "Cache-Control": "public, max-age=0, s-maxage=3600",
} as const;
