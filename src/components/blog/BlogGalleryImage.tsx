"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";

import {
  isLinkedInMediaImage,
  linkedInImageHighRes,
  linkedInImageVariants,
} from "@/lib/blog-utils";

type Props = {
  src: string;
  isLinkedIn: boolean;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Vista principal: intenta high-res en segundo plano como el lightbox. */
  preferHighRes?: boolean;
};

export function BlogGalleryImage({
  src,
  isLinkedIn,
  className = "",
  sizes,
  priority = false,
  preferHighRes = false,
}: Props) {
  const variants = useMemo(
    () => (isLinkedIn ? linkedInImageVariants(src) : [src.replace(/&amp;/g, "&")]),
    [isLinkedIn, src],
  );

  const [variantIndex, setVariantIndex] = useState(0);
  const activeSrc = variants[variantIndex] ?? variants[0] ?? src;

  useEffect(() => {
    setVariantIndex(0);
  }, [src, variants]);

  useEffect(() => {
    if (!isLinkedIn || !preferHighRes) return;

    const highRes = linkedInImageHighRes(src);
    const preview = variants[0];
    if (!preview || highRes === preview) return;

    const img = new window.Image();
    img.decoding = "async";
    img.onload = () => {
      const idx = variants.indexOf(highRes);
      if (idx >= 0) setVariantIndex(idx);
    };
    img.onerror = () => {};
    img.src = highRes;
  }, [isLinkedIn, preferHighRes, src, variants]);

  const handleError = () => {
    setVariantIndex((current) =>
      current + 1 < variants.length ? current + 1 : current,
    );
  };

  const fillClass = "absolute inset-0 h-full w-full";

  if (isLinkedIn) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- CDN LinkedIn, cadena de fallback
      <img
        key={activeSrc}
        src={activeSrc}
        alt=""
        decoding="async"
        loading={priority ? "eager" : "eager"}
        fetchPriority={priority ? "high" : "auto"}
        onError={handleError}
        className={`${fillClass} ${className}`}
      />
    );
  }

  return (
    <Image
      key={activeSrc}
      src={activeSrc}
      alt=""
      fill
      className={className}
      sizes={sizes}
      priority={priority}
      onError={handleError}
    />
  );
}
