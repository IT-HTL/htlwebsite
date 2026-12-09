import type { UrPageSlug } from "@/lib/ur-product-routes";

const UR_ASSETS = "/Resources_Videos_and_Images/UR%20Products";

export const UR_E_SERIES_HERO_IMAGE = `${UR_ASSETS}/E%20Series/E_Series_Herosection.webp`;
export const UR_SERIES_HERO_IMAGE = `${UR_ASSETS}/UR%20Series/UR_Series_Herosection.webp`;
const UR_G_ASSETS = `${UR_ASSETS}/G%20Series`;
export const UR8_LONG_HERO_VIDEO = `${UR_ASSETS}/UR_Videos/UR8Long.mp4`;

const E_SERIES_SLUGS = new Set<UrPageSlug>([
  "ur-ur3e",
  "ur-ur7e",
  "ur-ur12e",
  "ur-ur16e",
]);

export type UrHeroImageConfig = {
  src: string;
  objectFit?: "cover" | "contain";
  objectPosition?: string;
  objectPositionMobile?: string;
  objectPositionSm?: string;
  objectPositionLg?: string;
  frameInsetLeft?: string;
  frameInsetLeftMobile?: string;
  frameInsetLeftSm?: string;
  frameInsetLeftLg?: string;
  /** Color de relleno en zonas letterbox (coincide con el fondo del asset). */
  backdrop?: string;
  opacity?: number;
  opacityMobile?: number;
};

export const UR_HERO_IMAGE_DEFAULTS: Required<
  Pick<
    UrHeroImageConfig,
    | "objectFit"
    | "objectPosition"
    | "objectPositionSm"
    | "objectPositionLg"
    | "objectPositionMobile"
    | "frameInsetLeft"
    | "frameInsetLeftSm"
    | "frameInsetLeftLg"
    | "opacity"
  >
> = {
  objectFit: "contain",
  objectPosition: "right center",
  objectPositionSm: "right center",
  objectPositionLg: "right center",
  objectPositionMobile: "center bottom",
  frameInsetLeft: "0",
  frameInsetLeftSm: "32%",
  frameInsetLeftLg: "28%",
  opacity: 0.98,
};

const UR_E_SERIES_IMAGE_OVERRIDES: Partial<UrHeroImageConfig> = {
  backdrop: "#dce8ee",
};

const UR_SERIES_IMAGE_OVERRIDES: Partial<UrHeroImageConfig> = {
  backdrop: "#0f2830",
};

const G_SERIES_SLUGS = new Set<UrPageSlug>([
  "ur-ur10g-1750",
  "ur-ur17g-1300",
  "ur-ur18g-950",
]);

const UR_G_SERIES_IMAGE_OVERRIDES: Partial<UrHeroImageConfig> = {
  backdrop: "#f0f2f1",
};

export type UrHeroMedia =
  | { kind: "image"; src: string }
  | { kind: "video"; src: string; objectPosition?: string };

export const UR_HERO_MEDIA: Record<UrPageSlug, UrHeroMedia> = {
  "ur-ur3e": { kind: "image", src: UR_E_SERIES_HERO_IMAGE },
  "ur-ur7e": { kind: "image", src: UR_E_SERIES_HERO_IMAGE },
  "ur-ur12e": { kind: "image", src: UR_E_SERIES_HERO_IMAGE },
  "ur-ur16e": { kind: "image", src: UR_E_SERIES_HERO_IMAGE },
  "ur-ur8-long": {
    kind: "video",
    src: UR8_LONG_HERO_VIDEO,
    objectPosition: "68% center",
  },
  "ur-ur15": { kind: "image", src: UR_SERIES_HERO_IMAGE },
  "ur-ur18": { kind: "image", src: UR_SERIES_HERO_IMAGE },
  "ur-ur20": { kind: "image", src: UR_SERIES_HERO_IMAGE },
  "ur-ur30": { kind: "image", src: UR_SERIES_HERO_IMAGE },
  "ur-ur10g-1750": { kind: "image", src: `${UR_G_ASSETS}/UR10g-1750.png` },
  "ur-ur17g-1300": { kind: "image", src: `${UR_G_ASSETS}/UR17g-1300.png` },
  "ur-ur18g-950": { kind: "image", src: `${UR_G_ASSETS}/UR18g-950.png` },
};

export const UR_HERO_MIN_HEIGHT = "min(72dvh, 680px)";
export const UR_HERO_MIN_HEIGHT_SM = "min(68dvh, 720px)";

export function getUrHeroMedia(slug: string): UrHeroMedia | null {
  if (!(slug in UR_HERO_MEDIA)) return null;
  return UR_HERO_MEDIA[slug as UrPageSlug];
}

export function getUrHeroImageConfig(
  slug: string,
): (UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS) | null {
  const media = getUrHeroMedia(slug);
  if (!media || media.kind !== "image") return null;

  const seriesOverrides = G_SERIES_SLUGS.has(slug as UrPageSlug)
    ? UR_G_SERIES_IMAGE_OVERRIDES
    : E_SERIES_SLUGS.has(slug as UrPageSlug)
      ? UR_E_SERIES_IMAGE_OVERRIDES
      : UR_SERIES_IMAGE_OVERRIDES;

  return {
    ...UR_HERO_IMAGE_DEFAULTS,
    ...seriesOverrides,
    src: media.src,
  };
}
