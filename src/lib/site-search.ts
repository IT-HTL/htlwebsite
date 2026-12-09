/**
 * Índice in-memory para el buscador del sitio (`SiteSearch`).
 *
 * - `buildSearchIndex`: navigation + catálogo tienda + catálogos partner MiR/UR + extras.
 * - `filterSearchHits`: coincidencia por título, subtítulo y keywords; varias
 *   palabras exigen que cada token coincida (AND).
 */

import {
  navAbout,
  navigation,
  PARTNER_MIR_HREF,
  PARTNER_UR_HREF,
  productosMegaSections,
  type Locale,
} from "@/data/navigation";
import { getAllMirAmrPages } from "@/data/mir-amr-pages";
import { getAllMirSolutionPages } from "@/data/mir-solution-pages";
import { getAllSolucionHubPages } from "@/data/solucion-hub-pages";
import { getAllUrPages } from "@/data/ur-product-pages";
import {
  getESeriesLanding,
  urESeriesSearchKeywords,
} from "@/data/ur-e-series-content";
import { urSeriesSearchKeywords } from "@/data/ur-series-content";
import { urGSeriesSearchKeywords } from "@/data/ur-g-series-content";
import { mirLandingSearchKeywords } from "@/data/mir-landing-content";
import { mcLandingSearchKeywords, mcFamilySearchKeywords } from "@/data/mc-landing-content";
import {
  robotiqFamilySearchKeywords,
  robotiqLandingSearchKeywords,
} from "@/data/robotiq-landing-content";
import { getAllRobotiqProductPages } from "@/data/robotiq-product-pages";
import { PARTNER_ROBOTIQ_HREF, robotiqProductPath } from "@/lib/robotiq-product-routes";
import { ecShopCatalog } from "@/data/ec-shop-catalog";
import type { EcShopProduct } from "@/data/ec-shop-types";
import { mirFleet, universalRobotsFleet } from "@/data/robots";
import {
  siteSearchExtraPages,
  siteSearchKeywordEnrichments,
} from "@/data/site-search-extras";
import {
  getAllTmeManufacturerPages,
  tmeManufacturerHref,
} from "@/data/tme-manufacturers";
import { shopProductHref } from "@/lib/ec-shop-url";
import { mirAmrProductPath } from "@/lib/mir-amr-routes";
import {
  mirSolutionProductPath,
  solucionHubPath,
} from "@/lib/mir-solution-routes";
import { urProductPath } from "@/lib/ur-product-routes";

export type SiteSearchHit = {
  id: string;
  href: string;
  title: string;
  subtitle?: string;
  /** Sinónimos y términos relacionados (ya en locale activo). */
  keywords?: string[];
  /** Etiqueta corta de destino (tienda, catálogo MiR/UR, etc.). */
  destination?: string;
};

/** Normaliza para comparar query vs texto indexado (es/en sin tildes). */
function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "");
}

function hitSearchBlob(hit: SiteSearchHit): string {
  return normalize(
    [hit.title, hit.subtitle ?? "", ...(hit.keywords ?? [])].join(" "),
  );
}

function mergeKeywords(
  href: string,
  locale: Locale,
  existing?: string[],
): string[] | undefined {
  const extra = siteSearchKeywordEnrichments[href]?.[locale];
  if (!extra?.length && !existing?.length) return existing;
  return [...new Set([...(existing ?? []), ...(extra ?? [])])];
}

const SEARCH_STOP_WORDS = new Set([
  "a",
  "al",
  "de",
  "del",
  "el",
  "en",
  "la",
  "las",
  "lo",
  "los",
  "un",
  "una",
  "y",
  "the",
  "and",
  "for",
  "in",
  "of",
  "to",
]);

function queryTokens(raw: string): string[] {
  const all = normalize(raw)
    .split(/\s+/)
    .filter((t) => t.length > 0);
  const significant = all.filter((t) => !SEARCH_STOP_WORDS.has(t));
  return significant.length > 0 ? significant : all;
}

function shopProductKeywords(product: EcShopProduct): string[] {
  return [
    product.sku,
    product.mpn,
    product.brand,
    product.name.es,
    product.name.en,
    product.summary.es,
    product.summary.en,
    ...product.tags,
    product.urSeries ?? "",
    product.mirKind ?? "",
    product.mirMcFamily ?? "",
    product.mirLine ? "mir" : "",
    product.urSeries ? "ur" : "",
    product.urSeries ? "universal robots" : "",
    product.category,
  ].filter(Boolean);
}

function shopDestination(locale: Locale): string {
  return locale === "es" ? "Tienda en línea" : "Online store";
}

function mirCatalogDestination(locale: Locale): string {
  return locale === "es" ? "Catálogo MiR" : "MiR catalog";
}

function urCatalogDestination(locale: Locale): string {
  return locale === "es" ? "Catálogo Universal Robots" : "Universal Robots catalog";
}

function mirProductPageDestination(locale: Locale): string {
  return locale === "es" ? "Página de producto" : "Product page";
}

function solucionHubDestination(locale: Locale): string {
  return locale === "es" ? "Solución" : "Solution";
}

function tmeManufacturerDestination(locale: Locale): string {
  return locale === "es" ? "Fabricante TME" : "TME manufacturer";
}

// --- Índice ---

export function buildSearchIndex(locale: Locale): SiteSearchHit[] {
  const L = locale;
  const hits: SiteSearchHit[] = [
    {
      id: "home",
      href: "/",
      title: L === "es" ? "Inicio" : "Home",
      subtitle: "HTL Electronics",
    },
    {
      id: navAbout.href,
      href: navAbout.href,
      title: navAbout.label[L],
    },
  ];

  for (const page of getAllTmeManufacturerPages()) {
    hits.push({
      id: `tme-manufacturer-${page.slug}`,
      href: tmeManufacturerHref(page.slug),
      title: page.displayName,
      subtitle:
        L === "es"
          ? `Landing TME · ${page.displayName}`
          : `TME landing · ${page.displayName}`,
      destination: tmeManufacturerDestination(L),
      keywords: [
        page.slug,
        page.displayName,
        page.tmeSearchName,
        ...page.brandAliases,
        "tme",
        "fabricante",
        "manufacturer",
        "htl",
      ],
    });
  }

  for (const column of navigation) {
    for (const item of column.items) {
      if (item.disabled || item.href === "#") continue;
      hits.push({
        id: `${column.id}-${item.href}`,
        href: item.href,
        title: item.label[L],
        subtitle: item.description?.[L],
      });
      if (item.children) {
        for (const child of item.children) {
          hits.push({
            id: child.href,
            href: child.href,
            title: child.label[L],
            subtitle: item.label[L],
          });
        }
      }
    }
  }

  for (const section of productosMegaSections) {
    let rowIdx = 0;
    for (const row of section.rows) {
      let colIdx = 0;
      for (const link of row) {
        hits.push({
          id: `productos-${section.title.es}-${rowIdx}-${colIdx}-${link.label[L]}`,
          href: link.href,
          title: link.label[L],
          subtitle: section.title[L],
        });
        colIdx += 1;
      }
      rowIdx += 1;
    }
  }

  for (const extra of siteSearchExtraPages) {
    hits.push({
      id: `extra-${extra.id}`,
      href: extra.href,
      title: extra.title[L],
      subtitle: extra.subtitle?.[L],
      keywords: [...extra.keywords[L]],
    });
  }

  for (const product of ecShopCatalog) {
    hits.push({
      id: `shop-${product.id}`,
      href: shopProductHref(product.id),
      title: product.name[L],
      subtitle: `${product.mpn} · ${product.brand}`,
      destination: shopDestination(L),
      keywords: shopProductKeywords(product),
    });
  }

  for (const r of mirFleet) {
    hits.push({
      id: `catalog-mir-${r.slug}`,
      href: `${PARTNER_MIR_HREF}#${r.slug}`,
      title: r.name,
      subtitle: r.tagline[L],
      destination: mirCatalogDestination(L),
      keywords: [
        r.slug,
        r.slug.replace(/-/g, ""),
        r.name,
        r.tagline.es,
        r.tagline.en,
        r.overview.es,
        r.overview.en,
        "mir",
        "amr",
        "robot",
        "teradyne",
        ...(r.mirKind ? [r.mirKind] : []),
        ...(r.mirMcFamily ? [r.mirMcFamily] : []),
      ].filter(Boolean),
    });
  }

  for (const page of getAllMirAmrPages()) {
    const slugCompact = page.slug.replace(/-/g, "");
    hits.push({
      id: `product-page-mir-${page.slug}`,
      href: mirAmrProductPath(page.slug, L),
      title: page.headline[L],
      subtitle: page.subhead[L],
      destination: mirProductPageDestination(L),
      keywords: [
        page.slug,
        slugCompact,
        page.headline.es,
        page.headline.en,
        page.subhead.es,
        page.subhead.en,
        page.seo.description.es,
        page.seo.description.en,
        page.intro.es,
        page.intro.en,
        "mir",
        "amr",
        "producto",
        "product",
        "htl",
        ...mirLandingSearchKeywords(page.slug),
      ].filter(Boolean),
    });
  }

  for (const page of getAllUrPages()) {
    const slugCompact = page.slug.replace(/-/g, "");
    hits.push({
      id: `product-page-ur-${page.slug}`,
      href: urProductPath(page.slug, L),
      title: page.headline[L],
      subtitle: page.subhead[L],
      destination: mirProductPageDestination(L),
      keywords: [
        page.slug,
        slugCompact,
        page.headline.es,
        page.headline.en,
        page.subhead.es,
        page.subhead.en,
        page.seo.description.es,
        page.seo.description.en,
        page.intro.es,
        page.intro.en,
        "ur",
        "cobot",
        "universal robots",
        "producto",
        "product",
        "htl",
        ...urESeriesSearchKeywords(page.slug),
        ...urSeriesSearchKeywords(page.slug),
        ...urGSeriesSearchKeywords(page.slug),
      ].filter(Boolean),
    });

    const predecessor = getESeriesLanding(page.slug)?.predecessor;
    if (predecessor) {
      hits.push({
        id: `product-page-ur-${predecessor.id}`,
        href: `${urProductPath(page.slug, L)}#${predecessor.id}`,
        title: predecessor.headline[L],
        subtitle: predecessor.subhead[L],
        destination: mirProductPageDestination(L),
        keywords: [
          predecessor.name,
          predecessor.id,
          predecessor.partNumber,
          `P/N ${predecessor.partNumber}`,
          predecessor.seoDescription.es,
          predecessor.seoDescription.en,
          predecessor.intro.es,
          predecessor.intro.en,
          "ur",
          "cobot",
          "universal robots",
          "htl",
        ],
      });
    }
  }

  for (const page of getAllMirSolutionPages()) {
    const slugCompact = page.slug.replace(/-/g, "");
    hits.push({
      id: `product-page-mir-solution-${page.slug}`,
      href: mirSolutionProductPath(page.slug, L),
      title: page.headline[L],
      subtitle: page.subhead[L],
      destination: mirProductPageDestination(L),
      keywords: [
        page.slug,
        slugCompact,
        page.headline.es,
        page.headline.en,
        page.subhead.es,
        page.subhead.en,
        page.seo.description.es,
        page.seo.description.en,
        page.intro.es,
        page.intro.en,
        "mir",
        "solucion",
        "solution",
        page.family,
        "htl",
        ...mirLandingSearchKeywords(page.slug),
        ...mcLandingSearchKeywords(page.slug),
      ].filter(Boolean),
    });
  }

  hits.push({
    id: "partner-robotiq-family",
    href: L === "en" ? `/en${PARTNER_ROBOTIQ_HREF}` : PARTNER_ROBOTIQ_HREF,
    title: L === "es" ? "Robotiq" : "Robotiq",
    subtitle:
      L === "es"
        ? "Grippers, vacío y soluciones · Expert Partner 2026"
        : "Grippers, vacuum and solutions · Expert Partner 2026",
    destination: L === "es" ? "Partners" : "Partners",
    keywords: robotiqFamilySearchKeywords(),
  });

  for (const page of getAllRobotiqProductPages()) {
    const slugCompact = page.slug.replace(/-/g, "");
    hits.push({
      id: `product-page-robotiq-${page.slug}`,
      href: robotiqProductPath(page.slug, L),
      title: page.headline[L],
      subtitle: page.subhead[L],
      destination: mirProductPageDestination(L),
      keywords: [
        page.slug,
        slugCompact,
        page.headline.es,
        page.headline.en,
        page.subhead.es,
        page.subhead.en,
        page.seo.description.es,
        page.seo.description.en,
        page.intro.es,
        page.intro.en,
        "robotiq",
        "gripper",
        "producto",
        "product",
        "htl",
        ...robotiqLandingSearchKeywords(page.slug),
      ].filter(Boolean),
    });
  }

  for (const hub of getAllSolucionHubPages()) {
    hits.push({
      id: `solucion-hub-${hub.slug}`,
      href: solucionHubPath(hub.slug, L),
      title: hub.headline[L],
      subtitle: hub.subhead[L],
      destination: solucionHubDestination(L),
      keywords: [
        hub.slug,
        hub.headline.es,
        hub.headline.en,
        hub.subhead.es,
        hub.subhead.en,
        hub.seo.description.es,
        hub.seo.description.en,
        hub.intro.es,
        hub.intro.en,
        "solucion",
        "solution",
        "mir",
        "htl",
        ...(hub.slug === "mobile-cobots" ? mcFamilySearchKeywords() : []),
      ].filter(Boolean),
    });
  }

  for (const r of universalRobotsFleet) {
    hits.push({
      id: `catalog-ur-${r.slug}`,
      href: `${PARTNER_UR_HREF}#${r.slug}`,
      title: r.name,
      subtitle: r.tagline[L],
      destination: urCatalogDestination(L),
      keywords: [
        r.slug,
        r.name,
        r.tagline.es,
        r.tagline.en,
        r.overview.es,
        r.overview.en,
        "ur",
        "cobot",
        "universal robots",
        "teradyne",
        ...(r.urSeries ? [r.urSeries] : []),
      ].filter(Boolean),
    });
  }

  const seen = new Set<string>();
  const deduped = hits.filter((h) => {
    if (seen.has(h.id)) return false;
    seen.add(h.id);
    return true;
  });

  return deduped.map((hit) => ({
    ...hit,
    keywords: mergeKeywords(hit.href, L, hit.keywords),
  }));
}

// --- Consulta ---

function scoreHit(hit: SiteSearchHit, tokens: string[]): number {
  const title = normalize(hit.title);
  const blob = hitSearchBlob(hit);
  let score = 0;

  for (const token of tokens) {
    if (!token) continue;
    if (title === token) score += 120;
    else if (title.startsWith(token)) score += 80;
    else if (title.includes(token)) score += 50;
    else if (hit.subtitle && normalize(hit.subtitle).includes(token)) score += 40;
    else if (hit.keywords?.some((k) => normalize(k) === token)) score += 100;
    else if (hit.keywords?.some((k) => normalize(k).startsWith(token))) score += 48;
    else if (hit.keywords?.some((k) => normalize(k).includes(token))) score += 35;
    else if (blob.includes(token)) score += 20;
    else return 0;
  }

  // Preferir ficha de producto sobre hubs/familia cuando el match es por P/N.
  if (
    hit.id.startsWith("product-page-") &&
    tokens.some((token) =>
      hit.keywords?.some((k) => {
        const nk = normalize(k);
        return nk === token || nk === `p/n ${token}` || nk === `pn ${token}`;
      }),
    )
  ) {
    score += 40;
  }

  return score;
}

export function filterSearchHits(
  hits: SiteSearchHit[],
  query: string,
  limit = 24,
): SiteSearchHit[] {
  const raw = query.trim();
  if (!raw) return [];

  const tokens = queryTokens(raw);
  if (tokens.length === 0) return [];

  return hits
    .map((hit) => ({ hit, score: scoreHit(hit, tokens) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ hit }) => hit);
}

/**
 * Match fuerte de catálogo HTL (título / keyword / P-N exactos).
 * Evita que un MPN no-TME (p. ej. UR3e) se abra como ficha TME.
 */
export function hasExactCatalogMatch(
  hits: SiteSearchHit[],
  query: string,
): boolean {
  const n = normalize(query.trim());
  if (!n) return false;

  return hits.some((hit) => {
    const title = normalize(hit.title);
    if (title === n) return true;
    if (title.split(/[\s·|/,-]+/).includes(n)) return true;
    if (hit.keywords?.some((k) => normalize(k) === n)) return true;
    if (
      hit.subtitle &&
      normalize(hit.subtitle)
        .split(/[\s·|/,-]+/)
        .includes(n)
    ) {
      return true;
    }
    return false;
  });
}

/** Primer hit con match exacto de parte/título; prioriza landings de producto. */
export function pickPreferredSearchHit(
  hits: SiteSearchHit[],
  query: string,
): SiteSearchHit | undefined {
  if (hits.length === 0) return undefined;
  const n = normalize(query.trim());
  const exact = hits.filter((hit) => {
    if (normalize(hit.title) === n) return true;
    if (hit.keywords?.some((k) => normalize(k) === n)) return true;
    if (hit.keywords?.some((k) => normalize(k) === `p/n ${n}`)) return true;
    if (hit.keywords?.some((k) => normalize(k) === `pn ${n}`)) return true;
    return false;
  });
  if (exact.length === 0) return hits[0];
  return (
    exact.find((hit) => hit.id.startsWith("product-page-")) ?? exact[0]
  );
}
