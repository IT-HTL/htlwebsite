import type { MirSolutionProductSlug } from "@/lib/mir-solution-routes";
import type { SolucionHubSlug } from "@/lib/mir-solution-routes";
import type { UrHeroImageConfig } from "@/lib/ur-product-media";
import { UR_HERO_IMAGE_DEFAULTS } from "@/lib/ur-product-media";
import type { MirAmrHeroVideoConfig } from "@/lib/mir-product-media";
import { MIR_AMR_HERO_VIDEO_DEFAULTS } from "@/lib/mir-product-media";

const MIR_BASE = "/Resources_Videos_and_Images/MiR%20products";

function mirAsset(file: string) {
  return `${MIR_BASE}/${encodeURIComponent(file)}`;
}

export type MirSolutionHeroMedia =
  | { kind: "image"; config: UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS }
  | { kind: "video"; config: MirAmrHeroVideoConfig & typeof MIR_AMR_HERO_VIDEO_DEFAULTS };

const IMAGE_DEFAULTS: Partial<UrHeroImageConfig> = {
  objectFit: "contain",
  objectPosition: "right center",
  frameInsetLeft: "0",
  frameInsetLeftSm: "30%",
  frameInsetLeftLg: "26%",
  backdrop: "#1a1f24",
  opacity: 0.96,
};

const HUB_HERO_IMAGES: Record<SolucionHubSlug, string> = {
  "mobile-cobots": mirAsset("mc250.png"),
  "pallet-lift": mirAsset("mir1350 pallet lift.png"),
  "pick-and-place": mirAsset("mc250 12e.png"),
};

const PRODUCT_HERO: Partial<
  Record<MirSolutionProductSlug, { file: string; backdrop?: string; video?: boolean }>
> = {
  "mir-250-shelf-carrier": {
    file: "MiRVideos/mir250_shelf_carrier_gray_background.mp4",
    video: true,
  },
  "mir-250-hook": { file: "mir250 hook.png", backdrop: "#2a3038" },
  "mir-charge-48v": { file: "mir charger 48v.png", backdrop: "#1a1f24" },
  "mir-fleet": { file: "mir fleet software.png", backdrop: "#1a1f24" },
  "mir-600-pallet-lift": { file: "mir600 pallet lift.png" },
  "mir-600-eu-pallet-lift": { file: "mir600 eu pallet lift.png" },
  "mir-600-shelf-lift": { file: "mir600 shelft lift.png" },
  "mir-1350-pallet-lift": { file: "mir1350 pallet lift.png" },
  "mir-1350-eu-pallet-lift": { file: "mir1350 eu pallet lift.png" },
  "mir-1350-shelf-lift": { file: "mir1350 shelf lift.png" },
  "mc250-7e": { file: "mc250 7e.png", backdrop: "#eef2f5" },
  "mc250-12e": { file: "mc250 12e.png", backdrop: "#eef2f5" },
  "mc250-16e": { file: "mc250 16e.png", backdrop: "#eef2f5" },
  "mc250-15": { file: "mc250 15.png", backdrop: "#eef2f5" },
  "mc250-8-long": { file: "mc250 8 long.png", backdrop: "#eef2f5" },
  "mc600-20": { file: "mc600 20.png", backdrop: "#1a2830" },
  "mc600-30": { file: "mc600 30.png", backdrop: "#1a2830" },
};

function buildImageConfig(
  src: string,
  backdrop?: string,
): UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS {
  return {
    ...UR_HERO_IMAGE_DEFAULTS,
    ...IMAGE_DEFAULTS,
    src,
    backdrop: backdrop ?? IMAGE_DEFAULTS.backdrop,
  };
}

export function getMirSolutionHeroMedia(slug: string): MirSolutionHeroMedia | null {
  const entry = PRODUCT_HERO[slug as MirSolutionProductSlug];
  if (!entry) return null;

  if (entry.video) {
    return {
      kind: "video",
      config: {
        ...MIR_AMR_HERO_VIDEO_DEFAULTS,
        src: mirAsset(entry.file),
        objectPosition: "62% center",
        frameInsetLeft: "26%",
        frameInsetLeftSm: "30%",
        minHeight: "min(72dvh, 680px)",
        minHeightSm: "min(68dvh, 720px)",
      },
    };
  }

  return {
    kind: "image",
    config: buildImageConfig(mirAsset(entry.file), entry.backdrop),
  };
}

export function getSolucionHubHeroImage(
  slug: SolucionHubSlug,
): UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS {
  const src = HUB_HERO_IMAGES[slug];
  const backdrop =
    slug === "mobile-cobots" || slug === "pick-and-place"
      ? "#eef2f5"
      : "#1a1f24";
  return buildImageConfig(src, backdrop);
}
