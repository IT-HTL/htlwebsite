"use client";

/**
 * Carrusel horizontal de tarjetas partner (columna nav id `partners`).
 * Map `brandAccent` / `partnerLogos`: clave = slug sin `/partners/`.
 */

import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useRef } from "react";

import { useLanguage } from "@/contexts/language-context";
import { homeCopy } from "@/data/home-content";
import { navigation } from "@/data/navigation";
import {
  partnerBrandAccent,
  partnerLogoDimensions,
  partnerLogos,
  partnerPath,
  partnerSlugFromHref,
} from "@/data/partner-showcase";

const brandAccent = partnerBrandAccent;

export function PartnersShowcase() {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L = locale === "es" ? "es" : "en";
  const partnersCol =
    navigation.find((c) => c.id === "partners") ?? navigation[2];
  const partners = partnersCol.items;
  const scrollRef = useRef<HTMLDivElement>(null);

  const t = homeCopy.partners;

  const scrollBy = useCallback((dir: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      const amount = Math.min(el.clientWidth * 0.85, 420) * dir;
      el.scrollBy({ left: amount, behavior: "smooth" });
    });
  }, []);

  return (
    <section className="relative overflow-x-clip overflow-hidden border-t border-onSurface/6 py-14 sm:py-20 md:py-28 [content-visibility:auto] [contain-intrinsic-size:auto_640px]">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-night/40 via-void to-night/60" />

      <div className="relative mx-auto max-w-7xl min-w-0 px-3 sm:px-4 lg:px-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <p className="font-mono text-xs uppercase tracking-[0.25em] text-accent-glow">
              {partnersCol.label[L]}
            </p>
            <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl md:text-4xl">
              {t.title[L]}
            </h2>
            <p className="mt-4 text-base text-steel sm:text-lg">{t.subtitle[L]}</p>
          </motion.div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => scrollBy(-1)}
              className="rounded-xl border border-onSurface/10 bg-onSurface/4 p-2.5 text-frost transition hover:border-accent/35 hover:text-frost"
              aria-label={L === "es" ? "Anterior" : "Previous"}
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollBy(1)}
              className="rounded-xl border border-onSurface/10 bg-onSurface/4 p-2.5 text-frost transition hover:border-accent/35 hover:text-frost"
              aria-label={L === "es" ? "Siguiente" : "Next"}
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        <p className="mt-4 text-right text-[11px] uppercase tracking-widest text-steel/70 sm:hidden">
          {t.dragHint[L]}
        </p>

        <div className="relative mt-10">
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-void to-transparent sm:w-20"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-void to-transparent sm:w-20"
            aria-hidden
          />

          <div
            ref={scrollRef}
            className="-mx-3 flex snap-x snap-mandatory gap-4 overflow-x-auto px-3 pb-3 [scrollbar-width:none] sm:-mx-4 sm:gap-5 sm:px-4 [&::-webkit-scrollbar]:hidden"
          >
            {partners.map((p, i) => {
              const slug = partnerSlugFromHref(p.href, p.navKey);
              const grad = brandAccent[slug] ?? "from-accent/15 to-ember/10";
              const logoSrc = partnerLogos[slug];
              const initials = logoSrc
                ? ""
                : p.label.en
                    .replace(/[^A-Za-z]/g, " ")
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 3)
                    .map((w) => w[0])
                    .join("")
                    .slice(0, 3)
                    .toUpperCase();

              const cardInner = (
                <motion.div
                  whileHover={
                    reduceMotion || p.disabled ? undefined : { y: -6, scale: 1.01 }
                  }
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 24,
                  }}
                  className={`relative flex h-full min-h-[240px] flex-col overflow-hidden rounded-2xl border border-onSurface/9 bg-gradient-to-br ${grad} p-6 shadow-glass backdrop-blur-xl transition-colors ${p.disabled ? "" : "group-hover:border-accent/35"}`}
                >
                  <div
                    className={`absolute inset-0 bg-graphite/45 transition-opacity ${p.disabled ? "" : "group-hover:bg-graphite/35"}`}
                  />
                  <div className="relative flex flex-1 flex-col">
                    {logoSrc ? (
                      <div className="flex h-14 w-full max-w-[200px] items-center justify-start rounded-2xl border border-onSurface/15 bg-onSurface/6 px-3 shadow-inner">
                        {/* eslint-disable-next-line @next/next/no-img-element -- logos raster locales conocidos */}
                        <img
                          src={logoSrc}
                          alt=""
                          aria-hidden
                          width={partnerLogoDimensions[slug]?.width ?? 200}
                          height={partnerLogoDimensions[slug]?.height ?? 64}
                          className="max-h-[2.5rem] w-auto max-w-full object-contain object-left opacity-95"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    ) : (
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl border border-onSurface/15 bg-onSurface/6 font-display text-lg font-bold text-heading shadow-inner">
                        {initials}
                      </span>
                    )}
                    <h3 className="mt-6 font-display text-xl font-semibold text-heading">
                      {p.label[L]}
                    </h3>
                    {p.description && (
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-steel">
                        {p.description[L]}
                      </p>
                    )}
                    {p.disabled ? (
                      <span className="mt-6 text-sm font-semibold text-steel">
                        {p.badge
                          ? p.badge[L]
                          : L === "es"
                            ? "Próximamente"
                            : "Coming soon"}
                      </span>
                    ) : (
                      <span className="mt-6 text-sm font-semibold text-accent-glow">
                        {L === "es" ? "Ver partner →" : "View partner →"}
                      </span>
                    )}
                  </div>
                </motion.div>
              );

              return (
                <motion.div
                  key={slug}
                  initial={reduceMotion ? false : { opacity: 0, x: 40 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{
                    delay: i * 0.06,
                    duration: 0.45,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="w-[min(85vw,340px)] shrink-0 snap-center sm:w-[300px]"
                >
                  {p.disabled ? (
                    <div className="block h-full cursor-not-allowed">
                      {cardInner}
                    </div>
                  ) : (
                    <Link href={partnerPath(p.href, L)} className="group block h-full">
                      {cardInner}
                    </Link>
                  )}
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
