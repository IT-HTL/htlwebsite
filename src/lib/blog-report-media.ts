import {
  UR_HERO_IMAGE_DEFAULTS,
  type UrHeroImageConfig,
} from "@/lib/ur-product-media";

export const REPORT_HERO_MIN_HEIGHT = "min(72dvh, 680px)";
export const REPORT_HERO_MIN_HEIGHT_SM = "min(68dvh, 720px)";

/** Configura la portada del informe reutilizando el marco visual de producto. */
export function getReportHeroImageConfig(
  src: string,
): UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS {
  const lower = src.toLowerCase();
  const lightBackdrop =
    lower.includes("e_series") ||
    lower.includes("mir250") ||
    lower.includes("mir600");

  return {
    ...UR_HERO_IMAGE_DEFAULTS,
    src,
    backdrop: lightBackdrop ? "#dce8ee" : "#0f2830",
    objectFit: "contain",
    frameInsetLeft: "0",
    frameInsetLeftSm: "36%",
    frameInsetLeftLg: "32%",
    objectPosition: "right center",
    objectPositionSm: "right center",
    objectPositionLg: "right center",
    objectPositionMobile: "center bottom",
    opacity: 0.96,
    opacityMobile: 0.88,
  };
}
