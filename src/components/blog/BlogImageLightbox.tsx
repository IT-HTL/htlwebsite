"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import { useLanguage } from "@/contexts/language-context";
import { blogCopy } from "@/data/blog-content";
import type { Locale } from "@/data/navigation";
import {
  isBlogNativeImageUrl,
  isLinkedInMediaImage,
  linkedInImageHighRes,
  preloadImageUrls,
} from "@/lib/blog-utils";

type Props = {
  images: string[];
  index: number;
  onClose: () => void;
  onIndexChange: (index: number) => void;
  objectFit?: "contain" | "cover";
  preferHighRes?: boolean;
};

export function BlogImageLightbox({
  images,
  index,
  onClose,
  onIndexChange,
  objectFit = "contain",
  preferHighRes = false,
}: Props) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const total = images.length;

  const previewSrc = images[index]?.replace(/&amp;/g, "&") ?? "";
  const highResCandidate =
    preferHighRes && isLinkedInMediaImage(previewSrc)
      ? linkedInImageHighRes(previewSrc)
      : previewSrc;

  const [activeSrc, setActiveSrc] = useState(previewSrc);
  const [isUpgrading, setIsUpgrading] = useState(false);

  useEffect(() => {
    setActiveSrc(previewSrc);

    if (!previewSrc) return;

    const neighbors = [
      images[(index - 1 + total) % total],
      images[(index + 1) % total],
      images[(index + 2) % total],
    ].filter(Boolean);
    preloadImageUrls([previewSrc, ...neighbors]);

    if (!preferHighRes || highResCandidate === previewSrc) return;

    setIsUpgrading(true);
    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      setActiveSrc(highResCandidate);
      setIsUpgrading(false);
    };
    img.onerror = () => {
      setActiveSrc(previewSrc);
      setIsUpgrading(false);
    };
    img.src = highResCandidate;
  }, [previewSrc, highResCandidate, preferHighRes, index, images, total]);

  const go = useCallback(
    (delta: number) => {
      onIndexChange((index + delta + total) % total);
    },
    [index, onIndexChange, total],
  );

  useEffect(() => {
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && total > 1) go(-1);
      if (e.key === "ArrowRight" && total > 1) go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [go, onClose, total]);

  if (!previewSrc) return null;

  const isLinkedIn = isLinkedInMediaImage(activeSrc);
  const isNative = isBlogNativeImageUrl(activeSrc);
  const useNativeImg = isLinkedIn || isNative;
  const fitClass =
    objectFit === "cover"
      ? "max-h-[min(85vh,960px)] max-w-full object-cover"
      : "max-h-[min(85vh,960px)] max-w-full object-contain";

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[80] flex items-center justify-center p-1 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.75rem,env(safe-area-inset-top))] sm:p-6"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        role="dialog"
        aria-modal="true"
        aria-label={blogCopy.galleryExpand[L]}
      >
        <button
          type="button"
          className="absolute inset-0 bg-black/90 backdrop-blur-sm"
          aria-label={blogCopy.galleryClose[L]}
          onClick={onClose}
        />

        <motion.div
          className="relative z-10 flex max-h-[94vh] w-full max-w-[min(96vw,1200px)] flex-col"
          initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
          animate={reduceMotion ? undefined : { opacity: 1, scale: 1 }}
          exit={reduceMotion ? undefined : { opacity: 0, scale: 0.96 }}
          transition={{ duration: 0.22 }}
        >
          <div className="mb-3 flex items-center justify-between gap-3 px-1">
            {total > 1 ? (
              <p className="font-mono text-xs text-steel/90">
                {index + 1} / {total}
                {isUpgrading ? (
                  <span className="ml-2 text-steel/50">· HD</span>
                ) : null}
              </p>
            ) : (
              <span />
            )}
            <button
              type="button"
              onClick={onClose}
              className="touch-manipulation rounded-full border border-onSurface/20 bg-void/80 p-2.5 text-frost backdrop-blur-md transition hover:border-accent/40 hover:text-accent-glow active:scale-95"
              aria-label={blogCopy.galleryClose[L]}
            >
              <X className="h-5 w-5" aria-hidden />
            </button>
          </div>

          <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden rounded-xl border border-onSurface/15 bg-void/60 shadow-2xl sm:rounded-2xl">
            <div className="flex min-h-[min(50vh,400px)] w-full items-center justify-center p-2 sm:min-h-[min(60vh,520px)] sm:p-4">
              {useNativeImg ? (
                // eslint-disable-next-line @next/next/no-img-element -- resolución nativa (LinkedIn / uploads locales)
                <img
                  key={activeSrc}
                  src={activeSrc}
                  alt=""
                  className={fitClass}
                  decoding="async"
                  fetchPriority="high"
                />
              ) : (
                <div className="relative h-[min(72vh,900px)] w-full max-w-full sm:h-[min(78vh,900px)]">
                  <Image
                    src={activeSrc}
                    alt=""
                    fill
                    className={
                      objectFit === "cover" ? "object-cover" : "object-contain"
                    }
                    sizes="100vw"
                    priority
                    unoptimized
                  />
                </div>
              )}
            </div>

            {total > 1 ? (
              <>
                <button
                  type="button"
                  onClick={() => go(-1)}
                  aria-label={blogCopy.galleryPrev[L]}
                  className="absolute left-1 top-1/2 flex h-11 w-11 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border border-onSurface/20 bg-void/80 text-frost backdrop-blur-md transition hover:border-accent/40 hover:text-accent-glow active:scale-95 sm:left-3 sm:h-11 sm:w-11"
                >
                  <ChevronLeft className="h-5 w-5" aria-hidden />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label={blogCopy.galleryNext[L]}
                  className="absolute right-1 top-1/2 flex h-11 w-11 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border border-onSurface/20 bg-void/80 text-frost backdrop-blur-md transition hover:border-accent/40 hover:text-accent-glow active:scale-95 sm:right-3 sm:h-11 sm:w-11"
                >
                  <ChevronRight className="h-5 w-5" aria-hidden />
                </button>
              </>
            ) : null}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
