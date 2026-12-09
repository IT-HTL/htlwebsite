import type { PartnerBrandSlug } from "@/lib/partner-routes";
import { isPartnerBrandSlug } from "@/lib/partner-routes";
import type { UrHeroImageConfig } from "@/lib/ur-product-media";
import { UR_HERO_IMAGE_DEFAULTS } from "@/lib/ur-product-media";

/** Imágenes hero de partners (`public/media`). */
export const PARTNER_HERO_IMAGES: Record<PartnerBrandSlug, string> = {
  "teradyne-robotics": "/media/teradyne_robotics_herosection_image.svg",
  robotiq: "/media/robotiq_herosection_image.svg",
  "wheel-me": "/media/wheel_me_herosection_image.svg",
};

const PARTNER_HERO_BACKDROP: Record<PartnerBrandSlug, string> = {
  "teradyne-robotics": "#121820",
  robotiq: "#1a2830",
  "wheel-me": "#181c22",
};

const PARTNER_HERO_FRAMING: Record<
  PartnerBrandSlug,
  Pick<
    UrHeroImageConfig,
    | "objectPosition"
    | "objectPositionSm"
    | "objectPositionLg"
    | "objectPositionMobile"
    | "frameInsetLeftSm"
    | "frameInsetLeftLg"
  >
> = {
  "teradyne-robotics": {
    objectPosition: "88% center",
    objectPositionSm: "86% center",
    objectPositionLg: "84% center",
    objectPositionMobile: "72% center",
    frameInsetLeftSm: "32%",
    frameInsetLeftLg: "28%",
  },
  robotiq: {
    objectPosition: "90% center",
    objectPositionSm: "88% center",
    objectPositionLg: "86% center",
    objectPositionMobile: "74% center",
    frameInsetLeftSm: "34%",
    frameInsetLeftLg: "30%",
  },
  "wheel-me": {
    objectPosition: "90% center",
    objectPositionSm: "88% center",
    objectPositionLg: "86% center",
    objectPositionMobile: "74% center",
    frameInsetLeftSm: "34%",
    frameInsetLeftLg: "30%",
  },
};

export function getPartnerHeroImageConfig(
  slug: PartnerBrandSlug,
): UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS {
  const framing = PARTNER_HERO_FRAMING[slug];

  return {
    ...UR_HERO_IMAGE_DEFAULTS,
    ...framing,
    src: PARTNER_HERO_IMAGES[slug],
    objectFit: "cover",
    frameInsetLeft: "0",
    backdrop: PARTNER_HERO_BACKDROP[slug],
    opacity: 1,
    opacityMobile: 0.98,
  };
}

/** Miniatura del carrusel en páginas internas de partner (imagen hero, no logo). */
export function getPartnerCarouselThumbnail(slug: string): {
  src: string;
  backdrop: string;
  objectPosition: string;
} | null {
  if (!isPartnerBrandSlug(slug)) return null;
  const brandSlug = slug as PartnerBrandSlug;
  const framing = PARTNER_HERO_FRAMING[brandSlug];

  return {
    src: PARTNER_HERO_IMAGES[brandSlug],
    backdrop: PARTNER_HERO_BACKDROP[brandSlug],
    objectPosition:
      framing.objectPositionMobile ??
      framing.objectPosition ??
      "right center",
  };
}
