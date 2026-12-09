import type { UrPageSlug } from "@/lib/ur-product-routes";

const UR_DATASHEET_BASE =
  "/Resources_Videos_and_Images/UR%20Products/Datasheet";
const UR_G_SERIES_BASE =
  "/Resources_Videos_and_Images/UR%20Products/G%20Series";

/** PDF por slug de página de producto UR (`public/.../UR Products/Datasheet/`). */
export const UR_PRODUCT_DATASHEETS: Partial<Record<UrPageSlug, string>> = {
  "ur-ur3e": `${UR_DATASHEET_BASE}/UR3e_techsheet.pdf`,
  "ur-ur7e": `${UR_DATASHEET_BASE}/UR7e_techsheet.pdf`,
  "ur-ur12e": `${UR_DATASHEET_BASE}/UR12e_techsheet.pdf`,
  "ur-ur16e": `${UR_DATASHEET_BASE}/UR16e_techsheet.pdf`,
  "ur-ur8-long": `${UR_DATASHEET_BASE}/UR8Long_techsheet.pdf`,
  "ur-ur15": `${UR_DATASHEET_BASE}/UR15_techsheet.pdf`,
  "ur-ur18": `${UR_DATASHEET_BASE}/UR18_techsheet.pdf`,
  "ur-ur20": `${UR_DATASHEET_BASE}/UR20_techsheet.pdf`,
  "ur-ur30": `${UR_DATASHEET_BASE}/UR30_techsheet.pdf`,
  "ur-ur10g-1750": `${UR_G_SERIES_BASE}/UR10g-1750_techsheet_en.pdf`,
  "ur-ur17g-1300": `${UR_G_SERIES_BASE}/UR17g-1300_techsheet_en.pdf`,
  "ur-ur18g-950": `${UR_G_SERIES_BASE}/UR18g-950_techsheet_en.pdf`,
};

export function getUrProductDatasheetHref(slug: string): string | null {
  return UR_PRODUCT_DATASHEETS[slug as UrPageSlug] ?? null;
}
