"use client";

/**
 * Vídeo de fondo del hero MiR AMR.
 * Ajustes por modelo en `mir-product-media.ts`; móvil y tema claro vía CSS en `globals.css`.
 */

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type CSSProperties } from "react";

import type { MirAmrHeroVideoConfig } from "@/lib/mir-product-media";
import { MIR_AMR_HERO_VIDEO_DEFAULTS } from "@/lib/mir-product-media";

type MirProductHeroVideoProps = {
  config: MirAmrHeroVideoConfig & typeof MIR_AMR_HERO_VIDEO_DEFAULTS;
};

export function MirProductHeroVideo({ config }: MirProductHeroVideoProps) {
  const reduceMotion = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

  const showVideo = !failed && !reduceMotion;
  const opacity = config.opacity ?? MIR_AMR_HERO_VIDEO_DEFAULTS.opacity;
  const objectFit = config.objectFit ?? MIR_AMR_HERO_VIDEO_DEFAULTS.objectFit;
  const usesFrame =
    config.frameInsetLeft !== "0" ||
    Boolean(config.frameInsetLeftMobile);

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !showVideo) return;

    const tryPlay = () => {
      void el.play().catch(() => {});
    };

    tryPlay();
    el.addEventListener("loadeddata", tryPlay);
    return () => el.removeEventListener("loadeddata", tryPlay);
  }, [showVideo, config.src]);

  const frameStyle = usesFrame
    ? ({
        "--mir-hero-frame-left": config.frameInsetLeft,
        "--mir-hero-frame-left-mobile": config.frameInsetLeftMobile,
        "--mir-hero-frame-left-sm": config.frameInsetLeftSm,
        "--mir-hero-frame-left-lg": config.frameInsetLeftLg,
      } as CSSProperties)
    : undefined;

  const videoStyle = {
    "--mir-hero-opacity": opacity,
    "--mir-hero-opacity-mobile": config.opacityMobile,
    objectFit,
    "--mir-hero-pos": config.objectPosition,
    "--mir-hero-pos-mobile": config.objectPositionMobile,
    "--mir-hero-pos-sm": config.objectPositionSm,
    "--mir-hero-pos-lg": config.objectPositionLg,
  } as CSSProperties;

  return (
    <div className="mir-amr-hero-root pointer-events-none absolute inset-0 z-0" aria-hidden>
      {showVideo && (
        <div
          className={
            usesFrame
              ? "mir-amr-hero-video-frame absolute inset-y-0 right-0 overflow-hidden"
              : "absolute inset-0"
          }
          style={frameStyle}
        >
          <video
            ref={videoRef}
            className={`mir-amr-hero-video h-full w-full transition-opacity duration-700 ${ready ? "mir-amr-hero-video--ready" : ""}`}
            style={videoStyle}
            autoPlay
            muted
            playsInline
            loop
            preload="auto"
            onPlaying={() => setReady(true)}
            onLoadedData={() => setReady(true)}
            onCanPlay={() => setReady(true)}
            onError={() => setFailed(true)}
          >
            <source src={config.src} type="video/mp4" />
          </video>
        </div>
      )}

      <div className="mir-amr-hero-overlay-h absolute inset-0 bg-gradient-to-r from-void from-0% via-void/95 via-[38%] via-void/55 via-[28%] to-transparent to-[90%]" />
      <div className="mir-amr-hero-overlay-v absolute inset-0 bg-gradient-to-b from-void/55 via-void/10 to-void/95" />
      <div className="mir-amr-hero-scrim-mobile absolute inset-0" />
    </div>
  );
}
