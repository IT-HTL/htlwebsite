"use client";

import Image from "next/image";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import { tmeLandingCopy, tmeLandingPaths } from "@/data/tme-landing-content";

type Props = {
  /** Variante visual: landing full o franja de catálogo. */
  variant?: "landing" | "catalog";
  className?: string;
};

function AllianceLogos({
  size,
}: {
  size: "hero" | "catalog";
}) {
  const box =
    size === "hero"
      ? "h-24 w-44 sm:h-28 sm:w-56 lg:h-[7.5rem] lg:w-64"
      : "h-10 w-28 sm:h-12 sm:w-32";

  return (
    <div className="flex items-center justify-center gap-4 sm:gap-6">
      <div className={`flex items-center justify-center ${box}`}>
        <Image
          src={tmeLandingPaths.htlAllianceLogo}
          alt=""
          width={220}
          height={233}
          priority={size === "hero"}
          unoptimized
          className="h-full w-auto max-w-full object-contain"
        />
      </div>
      <span className="font-display text-2xl font-semibold tracking-[0.2em] text-white/55 sm:text-3xl">
        ×
      </span>
      <div className={`flex items-center justify-center ${box}`}>
        <Image
          src={tmeLandingPaths.heroImage}
          alt=""
          width={640}
          height={320}
          priority
          unoptimized
          className="h-auto w-full max-h-full object-contain"
          sizes={size === "hero" ? "(max-width: 1024px) 40vw, 320px" : "160px"}
        />
      </div>
    </div>
  );
}

/**
 * Atmósfera TME: azul de marca, retícula industrial y panel de alianza
 * (escritorio). El copy interactivo vive en `TmeLandingHero`.
 */
export function TmeHeroVisual({
  variant = "landing",
  className = "",
}: Props) {
  const isLanding = variant === "landing";
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <div
      className={`pointer-events-none absolute inset-0 z-0 overflow-hidden ${className}`}
      aria-hidden
    >
      <div className="absolute inset-0 bg-[#001531]" />
      <div className="absolute inset-0 bg-gradient-to-br from-[#003a86] via-[#00285f] to-[#00102a]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_85%_20%,rgba(26,111,212,0.45),transparent_58%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_50%_at_10%_90%,rgba(0,60,140,0.35),transparent_55%)]" />
      <div
        className="absolute inset-0 opacity-[0.11]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.09) 1px, transparent 1px)",
          backgroundSize: "56px 56px",
        }}
      />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent" />

      {isLanding ? (
        <div className="absolute inset-y-0 right-0 hidden w-[46%] items-center justify-center pr-6 lg:flex xl:w-[48%] xl:pr-12">
          <div className="relative w-full max-w-[32rem] xl:max-w-[36rem]">
            <div className="absolute -inset-20 rounded-full bg-[#1a6fd4]/25 blur-3xl" />
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/16 bg-white/[0.06] shadow-[0_28px_80px_rgba(0,16,48,0.45)] backdrop-blur-xl">
              <div className="pointer-events-none absolute left-6 top-8 h-5 w-5 border-l border-t border-white/35" />
              <div className="pointer-events-none absolute right-6 top-8 h-5 w-5 border-r border-t border-white/35" />
              <div className="pointer-events-none absolute bottom-8 left-6 h-5 w-5 border-b border-l border-white/35" />
              <div className="pointer-events-none absolute bottom-8 right-6 h-5 w-5 border-b border-r border-white/35" />
              <div className="px-12 pb-16 pt-14 sm:px-14 sm:pb-20 sm:pt-16">
                <p className="text-center font-mono text-[13px] font-semibold uppercase tracking-[0.22em] text-white/55 sm:text-sm">
                  {tmeLandingCopy.heroAllianceCaption[L]}
                </p>
                <div className="mt-12 sm:mt-14">
                  <AllianceLogos size="hero" />
                </div>
                <div className="mx-auto mt-12 h-px w-32 bg-gradient-to-r from-transparent via-white/30 to-transparent sm:mt-14 sm:w-36" />
                <p className="mt-10 text-center text-sm font-medium leading-relaxed tracking-wide text-white/50">
                  HTL Electronics · TME
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="absolute inset-y-0 right-0 flex w-full items-center justify-center px-6 sm:w-[42%] sm:px-8">
          <div className="relative w-full max-w-[min(100%,320px)]">
            <div className="absolute -inset-8 rounded-[2rem] bg-[#1a6fd4]/22 blur-3xl" />
            <div className="relative rounded-2xl border border-white/14 bg-white/[0.06] px-5 py-5 shadow-[0_16px_48px_rgba(0,16,48,0.4)] backdrop-blur-md sm:px-6 sm:py-6">
              <AllianceLogos size="catalog" />
            </div>
          </div>
        </div>
      )}

      <div
        className={
          isLanding
            ? "absolute inset-0 bg-gradient-to-r from-[#00102a] from-0% via-[#00102a]/88 via-[48%] to-transparent to-[82%] lg:via-[#00102a]/80"
            : "absolute inset-0 bg-gradient-to-r from-[#00102a] via-[#00102a]/85 via-[40%] to-transparent to-[88%]"
        }
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#00102a]/40 via-transparent to-transparent" />
      <div
        className={`pointer-events-none absolute inset-x-0 bottom-0 ${
          isLanding ? "h-36 sm:h-44" : "h-20 sm:h-24"
        } bg-gradient-to-b from-transparent via-[color-mix(in_srgb,var(--color-void)_22%,transparent)] to-[var(--color-void)]`}
      />
    </div>
  );
}
