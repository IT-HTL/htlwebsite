"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import type { ShowcaseRobot } from "@/data/robots";

const easOut = [0.22, 1, 0.36, 1] as const;

type ProductCatalogGridProps = {
  id?: string;
  robots: ShowcaseRobot[];
  getProductPath: (slug: string, locale: Locale) => string;
  title?: Record<Locale, string>;
  description?: Record<Locale, string>;
};

export function ProductCatalogGrid({
  id = "solucion-catalog",
  robots,
  getProductPath,
  title,
  description,
}: ProductCatalogGridProps) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  if (robots.length === 0) return null;

  return (
    <section id={id} className="scroll-mt-36 space-y-8 md:scroll-mt-40">
      {(title || description) && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.45, ease: easOut }}
          className="max-w-3xl"
        >
          {title && (
            <h2 className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
              {title[L]}
            </h2>
          )}
          {description && (
            <p className="mt-3 text-sm leading-relaxed text-steel sm:text-base">
              {description[L]}
            </p>
          )}
        </motion.div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {robots.map((robot, i) => (
          <motion.div
            key={robot.slug}
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-30px" }}
            transition={{ duration: 0.4, delay: i * 0.05, ease: easOut }}
          >
            <Link
              href={getProductPath(robot.slug, L)}
              className="group flex h-full flex-col overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/50 shadow-glass backdrop-blur-2xl transition hover:border-accent/30 hover:bg-graphite/65"
            >
              <div className="relative aspect-[4/3] bg-onSurface/4">
                {robot.imageSrc ? (
                  <Image
                    src={robot.imageSrc}
                    alt={robot.name}
                    fill
                    className="object-contain p-4 transition-transform duration-300 group-hover:scale-[1.03]"
                    sizes="(max-width: 768px) 100vw, 33vw"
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
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-steel">
                  {robot.overview[L]}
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
                  {L === "es" ? "Ver ficha del producto" : "View product page"}
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </span>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
