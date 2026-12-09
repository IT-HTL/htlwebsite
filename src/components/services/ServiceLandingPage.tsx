"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";

import { BentoPageSection } from "@/components/bento/BentoPageSection";
import { ProductHeroImage } from "@/components/product/ProductHeroImage";
import { ServiceRelatedSolutions } from "@/components/services/ServiceRelatedSolutions";
import { useLanguage } from "@/contexts/language-context";
import type { ServiceLandingPageContent } from "@/data/service-landing-pages";
import { getServiceHeroImageConfig } from "@/lib/service-page-media";
import {
  UR_HERO_MIN_HEIGHT,
  UR_HERO_MIN_HEIGHT_SM,
} from "@/lib/ur-product-media";
import type { Locale } from "@/data/navigation";

const easOut = [0.22, 1, 0.36, 1] as const;

type Props = {
  page: ServiceLandingPageContent;
};

function ServiceClosingCta({
  title,
  body,
  button,
  href,
}: {
  title: Record<Locale, string>;
  body: Record<Locale, string>;
  button: Record<Locale, string>;
  href: string;
}) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <motion.aside
      id="servicio-cta"
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: easOut }}
      className="mt-14 overflow-hidden rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/10 via-night/85 to-void/90 p-6 shadow-glass sm:mt-16 sm:p-8"
    >
      <h2 className="font-display text-xl font-semibold text-heading sm:text-2xl">
        {title[L]}
      </h2>
      <p className="mt-3 text-sm leading-relaxed text-steel sm:text-base">
        {body[L]}
      </p>
      <Link
        href={href}
        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent/20 px-5 py-3 text-sm font-semibold text-accent-glow ring-1 ring-accent/35 transition hover:bg-accent/30 sm:w-auto"
      >
        {button[L]}
        <ArrowUpRight className="h-4 w-4" aria-hidden />
      </Link>
    </motion.aside>
  );
}

export function ServiceLandingPage({ page }: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const heroConfig = getServiceHeroImageConfig(page.slug);
  const contactHref = L === "en" ? "/en/contact" : "/contacto";

  const heroBanner = <ProductHeroImage config={heroConfig} />;

  return (
    <BentoPageSection
      heroBanner={heroBanner}
      heroBannerMinHeight={UR_HERO_MIN_HEIGHT}
      heroBannerMinHeightSm={UR_HERO_MIN_HEIGHT_SM}
      eyebrow={{ es: "Servicios", en: "Services" }}
      headline={page.headline}
      subhead={page.subhead}
      intro={page.intro}
      cells={page.cells}
      heroHighlights={page.heroHighlights}
      stickyProcessNav
      subheadMarquee
      processesSectionLabel={{
        es: "Ventajas",
        en: "Benefits",
      }}
      preProcessAnchors={page.preAnchors}
      postProcessAnchors={page.postAnchors}
      afterBentoGrid={
        <>
          <ServiceRelatedSolutions
            currentSlug={page.slug}
            items={page.relatedSolutions}
            sectionTitle={page.relatedSectionTitle}
          />
          <ServiceClosingCta
            title={page.closingCta.title}
            body={page.closingCta.body}
            button={page.closingCta.button}
            href={contactHref}
          />
        </>
      }
    />
  );
}
