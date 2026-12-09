import { MIR_AMR_PAGE_SLUGS } from "@/lib/mir-amr-routes";
import { ALL_MIR_SOLUTION_PRODUCT_SLUGS } from "@/lib/mir-solution-routes";
import { ROBOTIQ_PRODUCT_SLUGS } from "@/lib/robotiq-product-routes";
import { UR_PAGE_SLUGS } from "@/lib/ur-product-routes";

export const ALL_PRODUCT_PAGE_SLUGS = [
  ...MIR_AMR_PAGE_SLUGS,
  ...UR_PAGE_SLUGS,
  ...ALL_MIR_SOLUTION_PRODUCT_SLUGS,
  ...ROBOTIQ_PRODUCT_SLUGS,
] as const;

export type ProductPageSlug = (typeof ALL_PRODUCT_PAGE_SLUGS)[number];
