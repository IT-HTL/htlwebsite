"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef } from "react";

import { useLanguage } from "@/contexts/language-context";
import {
  partnerCarouselItems,
  partnerPath,
  partnerSlugFromHref,
} from "@/data/partner-showcase";
import type { Locale } from "@/data/navigation";
import { getPartnerCarouselThumbnail } from "@/lib/partner-page-media";

const easOut = [0.22, 1, 0.36, 1] as const;

type PartnerRelatedCarouselProps = {
  /** Slug actual (`teradyne-robotics`, `mir`, …) para excluirlo del carrusel. */
  currentSlug: string;
};

export function PartnerRelatedCarousel({
  currentSlug,
}: PartnerRelatedCarouselProps) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const L: Locale = locale === "es" ? "es" : "en";

  const scrollBy = useCallback((direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth =
      el.querySelector<HTMLElement>("[data-partner-carousel-card]")?.offsetWidth ??
      300;
    el.scrollBy({ left: direction * (cardWidth + 16), behavior: "smooth" });
  }, []);

  const related = partnerCarouselItems.filter((item) => {
    const slug = partnerSlugFromHref(item.href, item.navKey);
    return slug !== currentSlug && !item.disabled;
  });

  if (related.length === 0) return null;

  return (
    <section
      id="partner-related"
      aria-labelledby="partner-related-heading"
      className="scroll-mt-36 space-y-6 md:scroll-mt-40 md:space-y-8"
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-50px" }}
        transition={{ duration: 0.45, ease: easOut }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-accent-glow">
            {L === "es" ? "Ecosistema HTL" : "HTL ecosystem"}
          </p>
          <h2
            id="partner-related-heading"
            className="mt-2 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl"
          >
            {L === "es" ? "Explorar otros partners" : "Explore other partners"}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-steel sm:text-base">
            {L === "es"
              ? "Descubre el resto de marcas con las que HTL integra soluciones de automatización."
              : "Discover the other brands HTL integrates for automation solutions."}
          </p>
        </div>
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scrollBy(-1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-onSurface/10 bg-onSurface/4 text-frost transition hover:border-accent/30 hover:bg-accent/10"
            aria-label={L === "es" ? "Anterior" : "Previous"}
          >
            <ChevronLeft className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => scrollBy(1)}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-onSurface/10 bg-onSurface/4 text-frost transition hover:border-accent/30 hover:bg-accent/10"
            aria-label={L === "es" ? "Siguiente" : "Next"}
          >
            <ChevronRight className="h-5 w-5" aria-hidden />
          </button>
        </div>
      </motion.div>

      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {related.map((item, i) => {
          const slug = partnerSlugFromHref(item.href, item.navKey);
          const href = partnerPath(item.href, L);
          const thumbnail = getPartnerCarouselThumbnail(slug);

          return (
            <motion.div
              key={slug}
              data-partner-carousel-card
              initial={reduceMotion ? false : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4, delay: i * 0.05, ease: easOut }}
              className="w-[min(85vw,280px)] shrink-0 snap-start sm:w-[300px]"
            >
              <Link
                href={href}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/50 shadow-glass backdrop-blur-2xl transition hover:border-accent/30 hover:bg-graphite/65"
              >
                <div
                  className="relative aspect-[4/3] overflow-hidden"
                  style={{
                    backgroundColor: thumbnail?.backdrop ?? "#121820",
                  }}
                >
                  {thumbnail ? (
                    <>
                      <Image
                        src={thumbnail.src}
                        alt=""
                        fill
                        unoptimized
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        style={{ objectPosition: thumbnail.objectPosition }}
                        sizes="300px"
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-graphite/90 via-graphite/20 to-transparent"
                        aria-hidden
                      />
                      <div
                        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-void/50 via-transparent to-transparent"
                        aria-hidden
                      />
                    </>
                  ) : (
                    <div className="flex h-full items-center justify-center font-display text-lg font-semibold text-steel/60">
                      {item.label[L]}
                    </div>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-4 sm:p-5">
                  <h3 className="font-display text-lg font-semibold text-heading">
                    {item.label[L]}
                  </h3>
                  {item.description && (
                    <p className="mt-1 line-clamp-2 text-sm text-steel">
                      {item.description[L]}
                    </p>
                  )}
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent-glow transition group-hover:gap-2">
                    {L === "es" ? "Ver partner" : "View partner"}
                    <ArrowRight className="h-4 w-4" aria-hidden />
                  </span>
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
