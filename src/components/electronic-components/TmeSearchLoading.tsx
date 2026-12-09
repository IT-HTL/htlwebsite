"use client";

import { useReducedMotion } from "framer-motion";
import Image from "next/image";

import { tmeLandingPaths } from "@/data/tme-landing-content";

type Props = {
  label: string;
  /** Compacto para sticky / espacios estrechos. */
  size?: "sm" | "md";
  className?: string;
};

/**
 * Indicador de búsqueda TME: bloque centrado, logo grande + anillo + texto.
 */
export function TmeSearchLoading({
  label,
  size = "md",
  className = "",
}: Props) {
  const reduceMotion = useReducedMotion();
  const isSm = size === "sm";
  const logoW = isSm ? 120 : 200;
  const logoH = isSm ? 48 : 80;

  return (
    <div
      className={`flex w-full justify-center ${className}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
    >
      <div
        className={`flex w-full max-w-md flex-col items-center justify-center border border-onSurface/10 bg-graphite shadow-[0_16px_48px_rgba(15,21,32,0.06)] ${
          isSm
            ? "gap-2 rounded-xl px-4 py-3"
            : "gap-3 rounded-2xl px-5 py-4 sm:gap-3.5 sm:px-6 sm:py-5"
        }`}
      >
        <div
          className={`relative flex items-center justify-center ${
            isSm ? "h-16 w-16" : "h-20 w-20 sm:h-24 sm:w-24"
          }`}
        >
          <span
            className={`absolute inset-0 rounded-full border-[3px] border-accent/20 border-t-accent border-r-accent-glow/80 ${
              reduceMotion ? "" : "animate-spin"
            }`}
            style={reduceMotion ? undefined : { animationDuration: "0.85s" }}
            aria-hidden
          />
          <span
            className={`absolute inset-[6px] rounded-full border border-dashed border-accent/35 ${
              reduceMotion ? "" : "animate-pulse"
            }`}
            aria-hidden
          />
          <Image
            src={tmeLandingPaths.brandLogo}
            alt=""
            width={logoW}
            height={logoH}
            unoptimized
            className={`relative z-[1] rounded-sm object-contain ${
              isSm ? "h-8 w-12" : "h-10 w-16 sm:h-12 sm:w-20"
            } ${reduceMotion ? "" : "animate-pulse"}`}
          />
        </div>

        <div className="flex flex-col items-center gap-1.5 text-center">
          <p
            className={`font-display font-semibold text-heading ${
              isSm ? "text-sm" : "text-sm sm:text-base"
            }`}
          >
            {label}
          </p>
          <span
            className="h-1 w-24 overflow-hidden rounded-full bg-onSurface/10 sm:w-28"
            aria-hidden
          >
            <span
              className={`block h-full w-1/2 rounded-full bg-accent ${
                reduceMotion ? "ml-[25%]" : "animate-[tme-load-bar_1.1s_ease-in-out_infinite]"
              }`}
            />
          </span>
        </div>
      </div>
    </div>
  );
}
