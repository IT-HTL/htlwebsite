/**
 * Páginas dedicadas de AMR MiR (`/productos/[slug]`).
 */

import type { Locale } from "@/data/navigation";
import {
  getMirLanding,
  mirLandingPageFields,
} from "@/data/mir-landing-content";
import { mirFleet } from "@/data/robots";
import type { ShowcaseRobot } from "@/data/robots";
import type { BentoCell } from "@/data/training-center-content";
import {
  MIR_AMR_PAGE_SLUGS,
  type MirAmrPageSlug,
} from "@/lib/mir-amr-routes";

export { MIR_AMR_PAGE_SLUGS, type MirAmrPageSlug } from "@/lib/mir-amr-routes";
export { mirAmrProductPath, isMirAmrPageSlug } from "@/lib/mir-amr-routes";

export type MirAmrPageContent = {
  slug: MirAmrPageSlug;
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

function buildAmrPage(slug: MirAmrPageSlug): MirAmrPageContent {
  const landing = getMirLanding(slug);
  if (!landing) {
    throw new Error(`Missing validated MiR landing content for slug: ${slug}`);
  }
  const fields = mirLandingPageFields(landing);
  return {
    slug,
    seo: fields.seo,
    headline: fields.headline,
    subhead: fields.subhead,
    intro: fields.intro,
    heroHighlights: fields.heroHighlights,
    preAnchors: [...ANCHORS.pre],
    postAnchors: [...fields.postAnchors],
    cells: [],
  };
}

const pages: MirAmrPageContent[] = MIR_AMR_PAGE_SLUGS.map(buildAmrPage);

export function getMirAmrShowcaseRobot(slug: string): ShowcaseRobot | null {
  return mirFleet.find((r) => r.slug === slug && r.mirKind === "amr") ?? null;
}

export function getMirAmrPage(slug: string): MirAmrPageContent | null {
  return pages.find((p) => p.slug === slug) ?? null;
}

export function getAllMirAmrPages(): readonly MirAmrPageContent[] {
  return pages;
}

export function getRelatedMirRobots(currentSlug: string): ShowcaseRobot[] {
  return mirFleet.filter(
    (r) => r.slug !== currentSlug && r.mirKind === "amr",
  );
}
