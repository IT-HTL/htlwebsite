import type { Locale } from "@/data/navigation";
import type { BrandProductPageContent } from "@/components/product/BrandProductPage";
import {
  getRobotiqLanding,
  ROBOTIQ_PRODUCT_SLUGS,
  robotiqLandingPageFields,
  variantToRobotiqShowcaseRobot,
  type RobotiqLandingVariant,
} from "@/data/robotiq-landing-content";
import type { ShowcaseRobot } from "@/data/robots";
import type { RobotiqProductSlug } from "@/lib/robotiq-product-routes";

export type RobotiqProductPageContent = BrandProductPageContent & {
  slug: RobotiqProductSlug;
  seo: {
    title: Record<Locale, string>;
    description: Record<Locale, string>;
  };
  preAnchors: { id: string; label: Record<Locale, string> }[];
};

function pageFromVariant(
  slug: RobotiqProductSlug,
  variant: RobotiqLandingVariant,
): RobotiqProductPageContent {
  const fields = robotiqLandingPageFields(variant);
  return {
    slug,
    seo: fields.seo,
    headline: fields.headline,
    subhead: fields.subhead,
    intro: fields.intro,
    heroHighlights: [...fields.heroHighlights],
    cells: [],
    preAnchors: [],
    postAnchors: [...fields.postAnchors],
  };
}

export function getRobotiqProductPage(
  slug: string,
): RobotiqProductPageContent | undefined {
  const variant = getRobotiqLanding(slug);
  if (!variant) return undefined;
  return pageFromVariant(slug as RobotiqProductSlug, variant);
}

export function getRobotiqShowcaseRobot(
  slug: string,
): ShowcaseRobot | undefined {
  const variant = getRobotiqLanding(slug);
  if (!variant) return undefined;
  return variantToRobotiqShowcaseRobot(variant, slug);
}

export function getAllRobotiqProductPages(): RobotiqProductPageContent[] {
  return ROBOTIQ_PRODUCT_SLUGS.map((slug) => {
    const page = getRobotiqProductPage(slug);
    if (!page) throw new Error(`Missing Robotiq page for ${slug}`);
    return page;
  });
}

export function getRelatedRobotiqRobots(
  currentSlug: string,
): ShowcaseRobot[] {
  return ROBOTIQ_PRODUCT_SLUGS.filter((slug) => slug !== currentSlug)
    .map((slug) => getRobotiqShowcaseRobot(slug))
    .filter((robot): robot is ShowcaseRobot => Boolean(robot));
}
