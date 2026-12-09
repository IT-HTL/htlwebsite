import type { ServiceLandingSlug } from "@/lib/service-landing-routes";
import type { UrHeroImageConfig } from "@/lib/ur-product-media";
import { UR_HERO_IMAGE_DEFAULTS } from "@/lib/ur-product-media";

/** Imágenes hero / miniatura por servicio (`public/media`). */
export const SERVICE_LANDING_IMAGES: Record<ServiceLandingSlug, string> = {
  paletizadores: "/media/Paletizadores.png",
  "collaborative-station": "/media/Collaborative_station.png",
  "internal-logistics": "/media/Internal%20Logistic.png",
};

const SERVICE_HERO_BACKDROP: Record<ServiceLandingSlug, string> = {
  paletizadores: "#dce8ee",
  "collaborative-station": "#1a2830",
  "internal-logistics": "#1a1f24",
};

/** Encuadre del hero por servicio (cover dentro del marco derecho). */
const SERVICE_HERO_FRAMING: Record<
  ServiceLandingSlug,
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
  paletizadores: {
    objectPosition: "88% center",
    objectPositionSm: "86% center",
    objectPositionLg: "84% center",
    objectPositionMobile: "72% center",
    frameInsetLeftSm: "32%",
    frameInsetLeftLg: "28%",
  },
  "collaborative-station": {
    objectPosition: "90% center",
    objectPositionSm: "88% center",
    objectPositionLg: "86% center",
    objectPositionMobile: "75% center",
    frameInsetLeftSm: "34%",
    frameInsetLeftLg: "30%",
  },
  "internal-logistics": {
    objectPosition: "88% center",
    objectPositionSm: "86% center",
    objectPositionLg: "84% center",
    objectPositionMobile: "72% center",
    frameInsetLeftSm: "32%",
    frameInsetLeftLg: "28%",
  },
};

export function getServiceLandingImage(slug: ServiceLandingSlug): string {
  return SERVICE_LANDING_IMAGES[slug];
}

export function getServiceHeroImageConfig(
  slug: ServiceLandingSlug,
): UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS {
  const framing = SERVICE_HERO_FRAMING[slug];

  return {
    ...UR_HERO_IMAGE_DEFAULTS,
    ...framing,
    src: SERVICE_LANDING_IMAGES[slug],
    objectFit: "cover",
    frameInsetLeft: "0",
    backdrop: SERVICE_HERO_BACKDROP[slug],
    opacity: 1,
    opacityMobile: 0.98,
  };
}
