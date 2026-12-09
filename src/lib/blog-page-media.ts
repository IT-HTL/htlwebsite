import type { UrHeroImageConfig } from "@/lib/ur-product-media";
import { UR_HERO_IMAGE_DEFAULTS } from "@/lib/ur-product-media";

export const BLOG_HERO_IMAGE = "/media/blog_herosection_image.webp";

export const BLOG_HERO_MIN_HEIGHT = "min(72dvh, 680px)";
export const BLOG_HERO_MIN_HEIGHT_SM = "min(68dvh, 720px)";

export function getBlogHeroImageConfig(): UrHeroImageConfig &
  typeof UR_HERO_IMAGE_DEFAULTS {
  return {
    ...UR_HERO_IMAGE_DEFAULTS,
    src: BLOG_HERO_IMAGE,
    objectFit: "cover",
    frameInsetLeft: "0",
    frameInsetLeftSm: "32%",
    frameInsetLeftLg: "28%",
    objectPosition: "88% center",
    objectPositionSm: "86% center",
    objectPositionLg: "84% center",
    objectPositionMobile: "72% center",
    backdrop: "#121820",
    opacity: 1,
    opacityMobile: 0.98,
  };
}
