"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useRef } from "react";

import { WishlistHeartButton } from "@/components/account/WishlistHeartButton";
import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import type { ShowcaseRobot } from "@/data/robots";

const easOut = [0.22, 1, 0.36, 1] as const;

type ProductRelatedCarouselProps = {
  currentSlug: string;
  robots: ShowcaseRobot[];
  getProductPath: (slug: string, locale: Locale) => string;
  brandLabel: Record<Locale, string>;
};

export function ProductRelatedCarousel({
  currentSlug,
  robots,
  getProductPath,
  brandLabel,
}: ProductRelatedCarouselProps) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const L: Locale = locale === "es" ? "es" : "en";

  const scrollBy = useCallback((direction: -1 | 1) => {
    const el = scrollRef.current;
    if (!el) return;
    const cardWidth = el.querySelector<HTMLElement>("[data-carousel-card]")?.offsetWidth ?? 280;
    el.scrollBy({ left: direction * (cardWidth + 16), behavior: "smooth" });
  }, []);

  const related = robots.filter((r) => r.slug !== currentSlug);
  if (related.length === 0) return null;

  return (
    <section
      id="product-related"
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
            {brandLabel[L]}
          </p>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
            {L === "es" ? "Explorar otros modelos" : "Explore other models"}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-steel sm:text-base">
            {L === "es"
              ? "Compare capacidades y acceda a la ficha dedicada de cada modelo."
              : "Compare capabilities and open each model's dedicated page."}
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
        {related.map((robot, i) => (
          <motion.div
            key={robot.slug}
            data-carousel-card
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, delay: i * 0.05, ease: easOut }}
            className="w-[min(85vw,280px)] shrink-0 snap-start sm:w-[300px]"
          >
            <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/50 shadow-glass backdrop-blur-2xl transition hover:border-accent/30 hover:bg-graphite/65">
              <WishlistHeartButton
                className="absolute right-3 top-3 z-10"
                size="sm"
                product={{
                  source: "htl",
                  productId: robot.slug,
                  name: robot.name,
                  image: robot.imageSrc,
                  url: getProductPath(robot.slug, L),
                }}
              />
              <Link
                href={getProductPath(robot.slug, L)}
                className="group flex h-full flex-col"
              >
              <div className="relative aspect-[4/3] bg-onSurface/4">
                {robot.imageSrc ? (
                  <Image
                    src={robot.imageSrc}
                    alt={robot.name}
                    fill
                    className="object-contain p-4 transition-transform duration-300 group-hover:scale-[1.03]"
                    sizes="300px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-steel/50">
                    {robot.name}
                  </div>
                )}
              </div>
              <div className="flex flex-1 flex-col p-4 sm:p-5">
                <h3 className="font-display text-lg font-semibold text-heading">
                  {robot.name}
                </h3>
                <p className="mt-1 line-clamp-2 text-sm text-accent-glow/90">
                  {robot.tagline[L]}
                </p>
                {robot.bars.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {robot.bars.slice(0, 2).map((bar) => (
                      <span
                        key={bar.id}
                        className="rounded-full border border-onSurface/8 bg-onSurface/4 px-2 py-0.5 text-[10px] font-medium text-steel"
                      >
                        {bar.label[L]}
                      </span>
                    ))}
                  </div>
                )}
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-accent-glow transition group-hover:gap-2">
                  {L === "es" ? "Ver modelo" : "View model"}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </div>
              </Link>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
