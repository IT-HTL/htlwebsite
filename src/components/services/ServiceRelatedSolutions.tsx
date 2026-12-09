"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";
import type { ServiceLandingSlug } from "@/lib/service-landing-routes";
import { serviceLandingPath } from "@/lib/service-landing-routes";
import { getServiceLandingImage } from "@/lib/service-page-media";
import type { Locale } from "@/data/navigation";

const easOut = [0.22, 1, 0.36, 1] as const;

type RelatedItem = {
  slug: ServiceLandingSlug;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  cta: Record<Locale, string>;
};

type Props = {
  currentSlug: ServiceLandingSlug;
  items: RelatedItem[];
  sectionTitle: Record<Locale, string>;
};

export function ServiceRelatedSolutions({
  currentSlug,
  items,
  sectionTitle,
}: Props) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  const related = items.filter((item) => item.slug !== currentSlug);
  if (related.length === 0) return null;

  return (
    <section
      id="servicio-relacionados"
      className="scroll-mt-36 mt-16 border-t border-onSurface/10 pt-14 sm:mt-20 sm:pt-16 md:scroll-mt-40"
    >
      <motion.div
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-60px" }}
        transition={{ duration: 0.5, ease: easOut }}
      >
        <h2 className="font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl">
          {sectionTitle[L]}
        </h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {related.map((item, index) => (
            <motion.div
              key={item.slug}
              initial={reduceMotion ? false : { opacity: 0, y: 14 }}
              whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: index * 0.06, ease: easOut }}
            >
              <Link
                href={serviceLandingPath(item.slug, L)}
                className="group flex h-full flex-col overflow-hidden rounded-2xl border border-onSurface/12 bg-graphite/35 shadow-glass backdrop-blur-xl transition hover:border-accent/30 hover:shadow-[0_0_32px_rgba(56,189,248,0.08)]"
              >
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-onSurface/10 bg-night/60">
                  <Image
                    src={getServiceLandingImage(item.slug)}
                    alt=""
                    fill
                    unoptimized
                    className="object-cover object-[78%_center] transition duration-500 group-hover:scale-[1.03]"
                    sizes="(max-width: 640px) 100vw, 50vw"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-graphite/80 via-transparent to-transparent" />
                </div>
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <h3 className="font-display text-lg font-semibold text-heading group-hover:text-accent-glow">
                    {item.title[L]}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-steel">
                    {item.description[L]}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-glow">
                    {item.cta[L]}
                    <ArrowUpRight
                      className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden
                    />
                  </span>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </section>
  );
}
