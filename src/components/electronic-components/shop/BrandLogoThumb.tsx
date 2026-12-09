"use client";

import { useMemo } from "react";

import { resolveBrandLogoUrl } from "@/lib/brand-logo";

type Props = {
  brand: string;
  size?: "sm" | "md";
  className?: string;
};

export function BrandLogoThumb({
  brand,
  size = "sm",
  className = "",
}: Props) {
  const px = size === "md" ? 40 : 32;
  const dim = size === "md" ? "h-10 w-10" : "h-8 w-8";
  const logoUrl = useMemo(
    () => resolveBrandLogoUrl(brand, size === "md" ? 128 : 64),
    [brand, size],
  );

  return (
    <span
      className={`relative inline-flex ${dim} shrink-0 items-center justify-center overflow-hidden rounded-lg border border-onSurface/12 bg-white p-1 shadow-sm ${className}`}
      title={brand}
    >
      {/* Proxy interno: siempre responde (CDN en cascada o monograma). */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={logoUrl}
        alt=""
        width={px}
        height={px}
        className="h-full w-full object-contain"
        loading="lazy"
        decoding="async"
      />
    </span>
  );
}
