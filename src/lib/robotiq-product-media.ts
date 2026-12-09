import type { RobotiqProductSlug } from "@/lib/robotiq-product-routes";
import type { UrHeroImageConfig } from "@/lib/ur-product-media";
import { UR_HERO_IMAGE_DEFAULTS } from "@/lib/ur-product-media";

const BASE = "/Resources_Videos_and_Images/Robotiq%20Products";

function asset(file: string) {
  return `${BASE}/${encodeURIComponent(file)}`;
}

const IMAGE_DEFAULTS: Partial<UrHeroImageConfig> = {
  objectFit: "contain",
  objectPosition: "right center",
  frameInsetLeft: "0",
  frameInsetLeftSm: "28%",
  frameInsetLeftLg: "24%",
  backdrop: "#1a2830",
  opacity: 0.98,
};

/** Imagen de producto / hero por slug (misma asset en hero y panel). */
export const ROBOTIQ_PRODUCT_IMAGES: Record<RobotiqProductSlug, string> = {
  "robotiq-hand-e": asset("Robotiq_Hand-E.webp"),
  "robotiq-2f-85": asset("2F-84 2F-140.webp"),
  "robotiq-epick": asset("EPick.webp"),
  "robotiq-powerpick": asset("PowerPick.webp"),
  "robotiq-ft-300-s": asset("Robotiq_FT300S.webp"),
  "robotiq-palletizing": asset("Robotiq_PE20_AX30_Image.webp"),
  "robotiq-machine-tending": asset("Machine_Tending_Solution.webp"),
  "robotiq-screwdriving": asset("Screwdriving.webp"),
  "robotiq-sanding-kit": asset("Sanding kit.webp"),
};

export function getRobotiqProductImage(slug: string): string | null {
  if (!(slug in ROBOTIQ_PRODUCT_IMAGES)) return null;
  return ROBOTIQ_PRODUCT_IMAGES[slug as RobotiqProductSlug];
}

export function getRobotiqHeroImageConfig(
  slug: string,
): (UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS) | null {
  const src = getRobotiqProductImage(slug);
  if (!src) return null;
  return {
    ...UR_HERO_IMAGE_DEFAULTS,
    ...IMAGE_DEFAULTS,
    src,
  };
}

/** Hero de la landing de familia Robotiq (`/partners/robotiq`). */
export const ROBOTIQ_FAMILY_HERO_IMAGE =
  "/media/robotiq_herosection_image.svg";

export function getRobotiqFamilyHeroConfig(): UrHeroImageConfig &
  typeof UR_HERO_IMAGE_DEFAULTS {
  return {
    ...UR_HERO_IMAGE_DEFAULTS,
    ...IMAGE_DEFAULTS,
    src: ROBOTIQ_FAMILY_HERO_IMAGE,
    backdrop: "#1a2830",
  };
}
