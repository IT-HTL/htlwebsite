import type { Locale } from "@/data/navigation";

/** Productos Robotiq con landing validada (§4.2–4.10). */
export const ROBOTIQ_PRODUCT_SLUGS = [
  "robotiq-hand-e",
  "robotiq-2f-85",
  "robotiq-epick",
  "robotiq-powerpick",
  "robotiq-ft-300-s",
  "robotiq-palletizing",
  "robotiq-machine-tending",
  "robotiq-screwdriving",
  "robotiq-sanding-kit",
] as const;

export type RobotiqProductSlug = (typeof ROBOTIQ_PRODUCT_SLUGS)[number];

export function isRobotiqProductSlug(slug: string): slug is RobotiqProductSlug {
  return (ROBOTIQ_PRODUCT_SLUGS as readonly string[]).includes(slug);
}

export function robotiqProductPath(
  slug: RobotiqProductSlug,
  locale: Locale = "es",
): string {
  return locale === "en" ? `/en/productos/${slug}` : `/productos/${slug}`;
}

export const PARTNER_ROBOTIQ_HREF = "/partners/robotiq" as const;
