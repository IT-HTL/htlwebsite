/**
 * Páginas dedicadas de cobots Universal Robots (`/productos/[slug]`).
 */

import type { Locale } from "@/data/navigation";
import { universalRobotsFleet } from "@/data/robots";
import type { ShowcaseRobot } from "@/data/robots";
import type { BentoCell } from "@/data/training-center-content";
import {
  eSeriesPageFields,
  getESeriesLanding,
} from "@/data/ur-e-series-content";
import { getUrSeriesLanding } from "@/data/ur-series-content";
import { getUrGSeriesLanding } from "@/data/ur-g-series-content";
import {
  UR_PAGE_SLUGS,
  type UrPageSlug,
} from "@/lib/ur-product-routes";

export { UR_PAGE_SLUGS, type UrPageSlug } from "@/lib/ur-product-routes";
export { urProductPath, isUrPageSlug } from "@/lib/ur-product-routes";

export type UrPageContent = {
  slug: UrPageSlug;
  seo: {
    title: Record<Locale, string>;
    description: Record<Locale, string>;
  };
  headline: Record<Locale, string>;
  subhead: Record<Locale, string>;
  intro: Record<Locale, string>;
  heroHighlights: Record<Locale, string>[];
  cells: BentoCell[];
  preAnchors: { id: string; label: Record<Locale, string> }[];
  postAnchors: { id: string; label: Record<Locale, string> }[];
};

const ANCHORS = {
  pre: [{ id: "product-hero", label: { es: "Visión general", en: "Overview" } }],
} as const;

function buildUrPage(robot: ShowcaseRobot): UrPageContent {
  const slug = robot.slug as UrPageSlug;
  const validated =
    getESeriesLanding(slug) ??
    getUrSeriesLanding(slug) ??
    getUrGSeriesLanding(slug);
  if (validated) {
    const fields = eSeriesPageFields(validated.current);
    return {
      slug,
      seo: fields.seo,
      headline: fields.headline,
      subhead: fields.subhead,
      intro: fields.intro,
      heroHighlights: fields.heroHighlights,
      preAnchors: [...ANCHORS.pre],
      postAnchors: fields.postAnchors,
      cells: [],
    };
  }

  throw new Error(`Missing validated UR landing content for slug: ${slug}`);
}

const pages: UrPageContent[] = UR_PAGE_SLUGS.map((slug) => {
  const robot = universalRobotsFleet.find((r) => r.slug === slug);
  if (!robot) throw new Error(`Missing UR showcase robot for slug: ${slug}`);
  return buildUrPage(robot);
});

export function getUrShowcaseRobot(slug: string): ShowcaseRobot | null {
  return universalRobotsFleet.find((r) => r.slug === slug) ?? null;
}

export function getUrPage(slug: string): UrPageContent | null {
  return pages.find((p) => p.slug === slug) ?? null;
}

export function getAllUrPages(): readonly UrPageContent[] {
  return pages;
}

export function getRelatedUrRobots(currentSlug: string): ShowcaseRobot[] {
  return universalRobotsFleet.filter((r) => r.slug !== currentSlug);
}
