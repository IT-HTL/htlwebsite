"use client";

import Image from "next/image";

import { ecPagePaths } from "@/data/electronic-components-page-content";

type Props = {
  className?: string;
};

/**
 * Hero visual HTL Components con el SVG oficial.
 */
export function EcHeroVisual({ className = "" }: Props) {
  return (
    <div
      className={`relative mx-auto w-full max-w-[min(100%,420px)] sm:max-w-[min(100%,460px)] ${className}`}
      aria-hidden
    >
      <div className="absolute -inset-8 rounded-[2rem] bg-accent/[0.12] blur-2xl" />
      <div className="relative rounded-2xl border border-onSurface/10 bg-gradient-to-b from-white/[0.06] to-transparent px-6 py-7 shadow-glass backdrop-blur-sm sm:px-8 sm:py-9">
        <Image
          src={ecPagePaths.heroImage}
          alt=""
          width={382}
          height={272}
          className="relative h-auto w-full object-contain"
          priority
        />
      </div>
    </div>
  );
}
