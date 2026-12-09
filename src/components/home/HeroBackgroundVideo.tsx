"use client";

/**
 * Video del hero: mismos assets HERO_VIDEO (NO cambiar archivos/sources).
 * Soporta fill (fondo) o framed (columna derecha del mockup).
 */

import { useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState, type RefObject } from "react";

import { useTheme } from "@/contexts/theme-context";
import { HERO_VIDEO, HERO_VIDEO_OPACITY } from "@/lib/constants";

type HeroBackgroundVideoProps = {
  containerRef: RefObject<HTMLElement | null>;
  /** fill = absolute inset-0; framed = relative box for split hero */
  variant?: "fill" | "framed";
  className?: string;
};

export function HeroBackgroundVideo({
  containerRef,
  variant = "fill",
  className = "",
}: HeroBackgroundVideoProps) {
  const reduceMotion = useReducedMotion();
  const { theme } = useTheme();
  const videoRef = useRef<HTMLVideoElement>(null);
  const tilesPlaying = useRef(false);
  const [videoReady, setVideoReady] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const fallbackSrc =
    theme === "light" ? HERO_VIDEO.fallbackLight : HERO_VIDEO.fallbackDark;

  const showVideo = !videoFailed && !reduceMotion;
  const showSvgFallback = videoFailed && !reduceMotion;

  useEffect(() => {
    const el = videoRef.current;
    if (!el || !showVideo) return;

    const tryPlay = () => {
      if (tilesPlaying.current) return;
      void el.play().catch(() => {});
    };

    tryPlay();
    el.addEventListener("loadeddata", tryPlay);
    el.addEventListener("canplay", tryPlay);
    el.addEventListener("playing", tryPlay);
    return () => {
      el.removeEventListener("loadeddata", tryPlay);
      el.removeEventListener("canplay", tryPlay);
      el.removeEventListener("playing", tryPlay);
    };
  }, [showVideo]);

  useEffect(() => {
    const section = containerRef.current;
    const el = videoRef.current;
    if (!section || !el || !showVideo) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && !tilesPlaying.current) {
          void el.play().catch(() => {});
        } else {
          el.pause();
        }
      },
      { threshold: 0.05 },
    );

    observer.observe(section);
    return () => observer.disconnect();
  }, [containerRef, showVideo]);

  useEffect(() => {
    const onToggle = (event: Event) => {
      const active = Boolean((event as CustomEvent<boolean>).detail);
      tilesPlaying.current = active;
      const el = videoRef.current;
      if (!el) return;
      if (active) el.pause();
      else void el.play().catch(() => {});
    };
    window.addEventListener("htl-mosaic-videos", onToggle);
    return () => window.removeEventListener("htl-mosaic-videos", onToggle);
  }, []);

  const showPosterLayer = reduceMotion || (!showSvgFallback && showVideo);

  const layer =
    variant === "framed"
      ? "absolute inset-0 h-full w-full object-cover"
      : "pointer-events-none absolute inset-0 h-full w-full object-cover";

  return (
    <div
      className={
        variant === "framed"
          ? `relative h-full w-full overflow-hidden ${className}`
          : className
      }
    >
      {showPosterLayer && (
        <img
          src={HERO_VIDEO.poster}
          alt=""
          fetchPriority="high"
          decoding="async"
          className={`${layer} transition-opacity duration-700 ${videoReady ? "opacity-0" : "opacity-100"}`}
          aria-hidden
        />
      )}

      {showSvgFallback && (
        <img
          src={fallbackSrc}
          alt=""
          className={`${layer} opacity-100`}
          aria-hidden
        />
      )}

      {showVideo && (
        <video
          ref={videoRef}
          className={`${layer} transition-opacity duration-500`}
          style={{ opacity: videoReady ? HERO_VIDEO_OPACITY : 0.35 }}
          autoPlay
          muted
          playsInline
          loop
          preload="auto"
          aria-hidden
          onPlaying={() => setVideoReady(true)}
          onLoadedData={() => setVideoReady(true)}
          onCanPlay={() => setVideoReady(true)}
          onTimeUpdate={(e) => {
            if (e.currentTarget.currentTime > 0) setVideoReady(true);
          }}
          onError={() => setVideoFailed(true)}
        >
          <source src={HERO_VIDEO.webm} type="video/webm" />
          <source src={HERO_VIDEO.mp4} type="video/mp4" />
        </video>
      )}
    </div>
  );
}
