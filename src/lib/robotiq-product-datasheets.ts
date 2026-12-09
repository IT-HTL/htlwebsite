import type { RobotiqProductSlug } from "@/lib/robotiq-product-routes";

const BASE = "/Resources_Videos_and_Images/Robotiq%20Products";

function asset(file: string) {
  return `${BASE}/${encodeURIComponent(file)}`;
}

/** PDF por slug (`public/.../Robotiq Products/`). */
export const ROBOTIQ_PRODUCT_DATASHEETS: Partial<
  Record<RobotiqProductSlug, string>
> = {
  "robotiq-hand-e": asset("Hand-E_Adaptive_Gripper_DataSheet_.pdf"),
  "robotiq-2f-85": asset("2F_85_Y_2F_140_Datasheet.pdf"),
  "robotiq-epick": asset("ROBOTIQ_EPick.pdf"),
  "robotiq-powerpick": asset(
    "ROBOTIQ_powerpick_multi_10_20_30_DataSheet.pdf",
  ),
  "robotiq-ft-300-s": asset("Robotiq_FT300S_DataSheet.pdf"),
  "robotiq-machine-tending": asset("Robotiq_MachineTending_DataSheet.pdf"),
  "robotiq-screwdriving": asset("Robotiq_Screwdriving_DataSheet.pdf"),
  "robotiq-sanding-kit": asset("Robotiq_Sanding_Kit_DataSheet.pdf"),
  // Palletizing: sin PDF en la carpeta de recursos adjunta.
};

export function getRobotiqProductDatasheetHref(slug: string): string | null {
  if (!(slug in ROBOTIQ_PRODUCT_DATASHEETS)) return null;
  return ROBOTIQ_PRODUCT_DATASHEETS[slug as RobotiqProductSlug] ?? null;
}
