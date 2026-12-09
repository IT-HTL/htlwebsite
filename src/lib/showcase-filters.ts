import type {
  EcMirMcFamily,
  EcMirProductKind,
  EcUrSeriesId,
} from "@/data/ec-shop-types";
import type { ShowcaseRobot } from "@/data/robots";

export type MirShowcaseFilters = {
  mirSub: EcMirProductKind | "all";
  mirMcCategory: EcMirMcFamily | "all";
};

export type UrShowcaseFilters = {
  urSeries: EcUrSeriesId | "all";
};

export const defaultMirShowcaseFilters: MirShowcaseFilters = {
  mirSub: "all",
  mirMcCategory: "all",
};

export const defaultUrShowcaseFilters: UrShowcaseFilters = {
  urSeries: "all",
};

export function filterMirShowcaseRobots(
  robots: ShowcaseRobot[],
  filters: MirShowcaseFilters,
): ShowcaseRobot[] {
  return robots.filter((robot) => {
    if (filters.mirSub !== "all" && robot.mirKind !== filters.mirSub) {
      return false;
    }
    if (
      filters.mirSub === "mc" &&
      filters.mirMcCategory !== "all" &&
      robot.mirMcFamily !== filters.mirMcCategory
    ) {
      return false;
    }
    return true;
  });
}

export function filterUrShowcaseRobots(
  robots: ShowcaseRobot[],
  filters: UrShowcaseFilters,
): ShowcaseRobot[] {
  if (filters.urSeries === "all") return robots;
  return robots.filter((robot) => robot.urSeries === filters.urSeries);
}

export function countMirShowcaseFilters(filters: MirShowcaseFilters): number {
  let n = 0;
  if (filters.mirSub !== "all") n++;
  if (filters.mirSub === "mc" && filters.mirMcCategory !== "all") n++;
  return n;
}

export function countUrShowcaseFilters(filters: UrShowcaseFilters): number {
  return filters.urSeries === "all" ? 0 : 1;
}
