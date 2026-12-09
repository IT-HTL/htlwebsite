"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { BlogGalleryImage } from "@/components/blog/BlogGalleryImage";
import { BlogImageLightbox } from "@/components/blog/BlogImageLightbox";
import { useLanguage } from "@/contexts/language-context";
import { blogCopy } from "@/data/blog-content";
import type { BlogPost } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";
import {
  isBlogNativeImageUrl,
  isLinkedInMediaImage,
  linkedInImagePreview,
  linkedInImageVariants,
  preloadImageUrls,
} from "@/lib/blog-utils";

const easOut = [0.22, 1, 0.36, 1] as const;

/** LinkedIn: carrusel con muchas fotos. Local: desde 2 imágenes (como feed multi-foto). */
export const BLOG_GALLERY_CAROUSEL_THRESHOLD_LINKEDIN = 4;
export const BLOG_GALLERY_CAROUSEL_THRESHOLD_LOCAL = 2;

function preferCarouselLayout(
  count: number,
  postSource: BlogPost["source"],
): boolean {
  if (count < 2) return false;
  if (postSource === "local") return count >= BLOG_GALLERY_CAROUSEL_THRESHOLD_LOCAL;
  return count >= BLOG_GALLERY_CAROUSEL_THRESHOLD_LINKEDIN;
}

type Props = {
  images: string[];
  postSource: BlogPost["source"];
  label: string;
};

export function BlogGalleryCarousel({ images, postSource, label }: Props) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const total = images.length;
  const go = useCallback(
    (delta: number) => {
      setIndex((i) => (i + delta + total) % total);
    },
    [total],
  );

  useEffect(() => {
    if (lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") go(-1);
      if (e.key === "ArrowRight") go(1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, lightboxOpen]);

  const isLinkedIn = postSource === "linkedin";
  const displayImages = isLinkedIn
    ? images.map(linkedInImagePreview)
    : images;

  useEffect(() => {
    if (lightboxOpen) return;
    const allCandidates = isLinkedIn
      ? images.flatMap((url) => linkedInImageVariants(url))
      : displayImages;
    preloadImageUrls(allCandidates);
  }, [displayImages, images, isLinkedIn, lightboxOpen]);

  useEffect(() => {
    if (lightboxOpen) return;
    const neighbors = [
      displayImages[index],
      displayImages[(index + 1) % total],
      displayImages[(index + 2) % total],
    ].filter(Boolean);
    preloadImageUrls(neighbors);
  }, [displayImages, index, lightboxOpen, total]);

  useEffect(() => {
    if (!lightboxOpen) return;
    preloadImageUrls(displayImages);
  }, [displayImages, lightboxOpen]);

  const nativeImage = isBlogNativeImageUrl(displayImages[index] ?? "");
  const objectClass =
    postSource === "local" || isLinkedInMediaImage(displayImages[index] ?? "")
      ? "object-cover"
      : "object-contain p-4";
  const lightboxObjectFit: "contain" | "cover" =
    nativeImage || postSource === "local"
      ? "contain"
      : isLinkedInMediaImage(displayImages[index] ?? "")
        ? "cover"
        : "contain";
  const lightboxPreferHighRes = isLinkedIn || nativeImage;

  const openLightbox = (atIndex: number) => {
    setIndex(atIndex);
    preloadImageUrls([
      displayImages[atIndex],
      displayImages[(atIndex + 1) % total],
      displayImages[(atIndex - 1 + total) % total],
    ].filter(Boolean));
    setLightboxOpen(true);
  };

  return (
    <>
      <div className="overflow-hidden rounded-xl border border-onSurface/10 bg-night/60 shadow-glass sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-onSurface/8 px-3 py-2 sm:px-4">
          <p className="font-mono text-[10px] uppercase tracking-wider text-steel">
            {label} · {total}
          </p>
          <p className="font-mono text-[10px] text-steel/80">
            {index + 1} / {total}
          </p>
        </div>

        <div className="group relative aspect-[4/3] bg-void/80 sm:aspect-[16/10]">
          <AnimatePresence initial={false}>
            <motion.div
              key={displayImages[index]}
              initial={reduceMotion ? false : { opacity: 0 }}
              animate={reduceMotion ? undefined : { opacity: 1 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.18, ease: easOut }}
              className="absolute inset-0"
            >
              <button
                type="button"
                onClick={() => openLightbox(index)}
                className="relative h-full w-full cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                aria-label={blogCopy.galleryExpand[L]}
              >
                <BlogGalleryImage
                  src={images[index]}
                  isLinkedIn={isLinkedIn}
                  className={objectClass}
                  sizes="(max-width: 768px) 100vw, 896px"
                  priority
                  preferHighRes={isLinkedIn}
                />
                <span className="pointer-events-none absolute bottom-2 right-2 flex items-center gap-1 rounded-full border border-onSurface/20 bg-void/75 px-2 py-0.5 font-mono text-[10px] text-steel opacity-90 backdrop-blur-md sm:bottom-3 sm:right-3 sm:px-2.5 sm:py-1 sm:opacity-0 sm:transition sm:group-hover:opacity-100">
                  <ZoomIn className="h-3.5 w-3.5" aria-hidden />
                  {blogCopy.galleryExpand[L]}
                </span>
              </button>
            </motion.div>
          </AnimatePresence>

          {total > 1 ? (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={blogCopy.galleryPrev[L]}
                className="absolute left-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border border-onSurface/15 bg-void/70 text-frost shadow-glass backdrop-blur-md transition hover:border-accent/35 hover:text-accent-glow active:scale-95 sm:left-3 sm:h-10 sm:w-10"
              >
                <ChevronLeft className="h-5 w-5" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={blogCopy.galleryNext[L]}
                className="absolute right-1 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 touch-manipulation items-center justify-center rounded-full border border-onSurface/15 bg-void/70 text-frost shadow-glass backdrop-blur-md transition hover:border-accent/35 hover:text-accent-glow active:scale-95 sm:right-3 sm:h-10 sm:w-10"
              >
                <ChevronRight className="h-5 w-5" aria-hidden />
              </button>
            </>
          ) : null}
        </div>

        {total > 1 ? (
          <div className="border-t border-onSurface/8 p-2 sm:p-3">
            <div className="flex gap-1.5 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-2 [&::-webkit-scrollbar]:hidden">
              {displayImages.map((src, i) => (
                <button
                  key={`${src}-${i}`}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={`${blogCopy.galleryPhoto[L]} ${i + 1}`}
                  aria-current={i === index ? "true" : undefined}
                  className={`relative h-14 w-[4.5rem] shrink-0 cursor-pointer overflow-hidden rounded-lg border transition touch-manipulation sm:h-14 sm:w-20 ${
                    i === index
                      ? "border-accent/50 ring-2 ring-accent/30"
                      : "border-onSurface/12 opacity-70 hover:opacity-100"
                  }`}
                >
                  <BlogGalleryImage
                    src={images[i]}
                    isLinkedIn={isLinkedIn}
                    className="object-cover"
                    sizes="80px"
                    preferHighRes={isLinkedIn}
                  />
                </button>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {lightboxOpen ? (
        <BlogImageLightbox
          images={images}
          index={index}
          onClose={() => setLightboxOpen(false)}
          onIndexChange={setIndex}
          preferHighRes={lightboxPreferHighRes}
          objectFit={lightboxObjectFit}
        />
      ) : null}
    </>
  );
}

type GalleryProps = {
  images: string[];
  postSource: BlogPost["source"];
  locale: Locale;
};

function GalleryImageButton({
  src,
  postSource,
  images,
  index,
  locale: L,
  className,
  sizes,
}: {
  src: string;
  postSource: BlogPost["source"];
  images: string[];
  index: number;
  locale: Locale;
  className?: string;
  sizes: string;
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(index);
  const objectClass =
    isLinkedInMediaImage(src) || postSource === "local"
      ? "object-cover"
      : "object-contain p-6";

  const isLinkedIn = postSource === "linkedin";
  const displayImages = isLinkedIn
    ? images.map(linkedInImagePreview)
    : images;
  const nativeImage = isBlogNativeImageUrl(displayImages[index] ?? "");
  const lightboxObjectFit: "contain" | "cover" =
    nativeImage || postSource === "local"
      ? "contain"
      : isLinkedInMediaImage(displayImages[index] ?? "")
        ? "cover"
        : "contain";

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setLightboxIndex(index);
          preloadImageUrls(
            isLinkedIn ? images.flatMap(linkedInImageVariants) : displayImages,
          );
          setLightboxOpen(true);
        }}
        className={`group relative block w-full cursor-zoom-in overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${className ?? ""}`}
        aria-label={blogCopy.galleryExpand[L]}
      >
        <BlogGalleryImage
          src={images[index]}
          isLinkedIn={isLinkedIn}
          className={objectClass}
          sizes={sizes}
          priority
          preferHighRes={isLinkedIn}
        />
        <span className="pointer-events-none absolute bottom-2 right-2 rounded-full border border-onSurface/20 bg-void/75 p-1.5 text-steel opacity-0 backdrop-blur-md transition group-hover:opacity-100">
          <ZoomIn className="h-3.5 w-3.5" aria-hidden />
        </span>
      </button>
      {lightboxOpen ? (
        <BlogImageLightbox
          images={images}
          index={lightboxIndex}
          onClose={() => setLightboxOpen(false)}
          onIndexChange={setLightboxIndex}
          preferHighRes={isLinkedIn || nativeImage}
          objectFit={lightboxObjectFit}
        />
      ) : null}
    </>
  );
}

export function BlogPostGallery({ images, postSource, locale: L }: GalleryProps) {
  if (images.length === 0) return null;

  const label = blogCopy.gallery[L];

  if (preferCarouselLayout(images.length, postSource)) {
    return (
      <div className="mt-8">
        <BlogGalleryCarousel
          images={images}
          postSource={postSource}
          label={label}
        />
      </div>
    );
  }

  if (images.length === 1) {
    return (
      <div className="mt-8 overflow-hidden rounded-2xl border border-onSurface/10">
        <div className="relative aspect-[16/10] bg-night/60">
          <GalleryImageButton
            src={images[0]}
            postSource={postSource}
            images={images}
            index={0}
            locale={L}
            className="h-full"
            sizes="(max-width: 768px) 100vw, 896px"
          />
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-wider text-steel">
        {label} · {images.length}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        {images.map((src, i) => (
          <div
            key={src}
            className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-onSurface/10 bg-night/60"
          >
            <GalleryImageButton
              src={src}
              postSource={postSource}
              images={images}
              index={i}
              locale={L}
              className="h-full"
              sizes="(max-width: 768px) 100vw, 448px"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
