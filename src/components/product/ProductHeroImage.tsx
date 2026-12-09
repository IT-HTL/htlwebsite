"use client";

import Image from "next/image";
import type { CSSProperties } from "react";

import type { UrHeroImageConfig } from "@/lib/ur-product-media";
import { UR_HERO_IMAGE_DEFAULTS } from "@/lib/ur-product-media";

type ProductHeroImageProps = {
  config: UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS;
};

export function ProductHeroImage({ config }: ProductHeroImageProps) {
  const objectFit = config.objectFit ?? UR_HERO_IMAGE_DEFAULTS.objectFit;
  const opacity = config.opacity ?? UR_HERO_IMAGE_DEFAULTS.opacity;
  const usesFrame =
    config.frameInsetLeft !== "0" ||
    Boolean(config.frameInsetLeftMobile) ||
    config.frameInsetLeftSm !== "0" ||
    config.frameInsetLeftLg !== "0";

  const frameStyle = usesFrame
    ? ({
        "--mir-hero-frame-left": config.frameInsetLeft,
        "--mir-hero-frame-left-mobile": config.frameInsetLeftMobile,
        "--mir-hero-frame-left-sm": config.frameInsetLeftSm,
        "--mir-hero-frame-left-lg": config.frameInsetLeftLg,
      } as CSSProperties)
    : undefined;

  const imageStyle = {
    "--mir-hero-opacity": opacity,
    "--mir-hero-opacity-mobile": config.opacityMobile,
    "--hero-img-fit": objectFit,
    objectFit,
    "--mir-hero-pos": config.objectPosition,
    "--mir-hero-pos-mobile": config.objectPositionMobile,
    "--mir-hero-pos-sm": config.objectPositionSm,
    "--mir-hero-pos-lg": config.objectPositionLg,
  } as CSSProperties;

  return (
    <div className="mir-amr-hero-root pointer-events-none absolute inset-0 z-0" aria-hidden>
      <div
        className={
          usesFrame
            ? "mir-amr-hero-video-frame absolute inset-y-0 right-0 overflow-hidden"
            : "absolute inset-0 overflow-hidden"
        }
        style={{
          ...frameStyle,
          backgroundColor: config.backdrop,
        }}
      >
        <Image
          src={config.src}
          alt=""
          fill
          priority
          unoptimized
          className="mir-amr-hero-video mir-amr-hero-video--ready product-hero-image transition-opacity duration-700"
          style={imageStyle}
          sizes="(max-width: 639px) 100vw, (max-width: 1024px) 68vw, 58vw"
        />
      </div>

      <div className="mir-amr-hero-overlay-h absolute inset-0 bg-gradient-to-r from-void from-0% via-void/95 via-[38%] via-void/55 via-[28%] to-transparent to-[90%]" />
      <div className="mir-amr-hero-overlay-v absolute inset-0 bg-gradient-to-b from-void/55 via-void/10 to-void/95" />
      <div className="mir-amr-hero-scrim-mobile absolute inset-0" />
    </div>
  );
}
