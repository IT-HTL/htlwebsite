"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import Link from "next/link";

import { BentoPageSection } from "@/components/bento/BentoPageSection";
import {
  PartnerExecutionsSection,
  PartnerValuesSection,
} from "@/components/partners/PartnerScrollSections";
import { PartnerRelatedCarousel } from "@/components/partners/PartnerRelatedCarousel";
import { ProductHeroImage } from "@/components/product/ProductHeroImage";
import { useLanguage } from "@/contexts/language-context";
import type { PartnerBrandPageContent } from "@/data/partner-brand-pages";
import type { Locale } from "@/data/navigation";
import { getPartnerHeroImageConfig } from "@/lib/partner-page-media";
import {
  UR_HERO_MIN_HEIGHT,
  UR_HERO_MIN_HEIGHT_SM,
} from "@/lib/ur-product-media";

const easOut = [0.22, 1, 0.36, 1] as const;

const partnerBtnClass =
  "group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-accent/35 bg-accent/10 px-5 py-3 text-center text-sm font-semibold text-accent-glow shadow-glass transition duration-300 hover:-translate-y-0.5 hover:border-accent/50 hover:bg-accent/[0.18] hover:shadow-[0_8px_32px_rgba(var(--accent-rgb)/0.12)] sm:w-auto sm:min-w-[220px]";

const externalBtnClass =
  "group inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-onSurface/12 bg-transparent px-5 py-2.5 text-sm font-medium text-steel transition duration-300 hover:-translate-y-0.5 hover:border-accent/30 hover:bg-accent/[0.06] hover:text-accent-glow";

type Props = {
  page: PartnerBrandPageContent;
};

function PartnerSolutionFamilies({
  families,
}: {
  families: PartnerBrandPageContent["solutionFamilies"];
}) {
  const { label, links } = families;
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <motion.section
      id="partner-families"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.5, ease: easOut }}
      className="scroll-mt-28"
    >
      <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-steel/80 sm:text-xs">
        {label[L]}
      </p>
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
        {links.map((link, i) => {
          const isExternal = link.href.startsWith("http");
          const className = partnerBtnClass;
          const key = `${link.label.es}|${link.label.en}|${i}`;

          if (isExternal) {
            return (
              <a
                key={key}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className={className}
              >
                {link.label[L]}
              </a>
            );
          }

          return (
            <Link key={key} href={link.href} className={className}>
              {link.label[L]}
            </Link>
          );
        })}
      </div>
    </motion.section>
  );
}

function PartnerLemaBanner({
  headline,
  body,
}: PartnerBrandPageContent["lema"]) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <motion.section
      id="partner-lema"
      aria-labelledby="partner-lema-heading"
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: easOut }}
      className="relative left-1/2 mt-14 w-screen max-w-[100vw] -translate-x-1/2 scroll-mt-28 sm:mt-20"
    >
      <div className="relative overflow-hidden border-y border-onSurface/8 bg-gradient-to-br from-accent/[0.06] via-graphite/20 to-accent/[0.04] px-4 py-12 sm:px-6 sm:py-16 lg:py-20">
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_0%,rgba(var(--accent-rgb)/0.12),transparent_70%)]"
          aria-hidden
        />
        <div className="relative mx-auto max-w-4xl text-center">
          <h2
            id="partner-lema-heading"
            className="font-display text-xl font-semibold leading-snug tracking-tight text-heading sm:text-2xl md:text-3xl lg:text-4xl"
          >
            {headline[L]}
          </h2>
          <p className="mx-auto mt-5 max-w-3xl text-sm leading-relaxed text-steel sm:mt-6 sm:text-base md:text-lg">
            {body[L]}
          </p>
        </div>
      </div>
    </motion.section>
  );
}

function PartnerExternalCta({
  title,
  body,
  button,
  url,
}: PartnerBrandPageContent["externalCta"]) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L: Locale = locale === "es" ? "es" : "en";

  return (
    <motion.section
      id="partner-cta"
      aria-labelledby="partner-cta-heading"
      initial={reduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={reduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.55, ease: easOut }}
      className="mt-14 scroll-mt-28 rounded-2xl border border-onSurface/10 bg-graphite/20 p-6 text-center backdrop-blur-xl sm:mt-16 sm:p-8"
    >
      <h2
        id="partner-cta-heading"
        className="font-display text-lg font-semibold text-heading sm:text-xl"
      >
        {title[L]}
      </h2>
      <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-steel sm:text-base">
        {body[L]}
      </p>
      <div className="mt-6 flex justify-center">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className={externalBtnClass}
        >
          {button[L]}
          <ExternalLink
            className="h-4 w-4 opacity-70 transition group-hover:opacity-100"
            aria-hidden
          />
        </a>
      </div>
    </motion.section>
  );
}

export function PartnerBrandPage({ page }: Props) {
  const heroConfig = getPartnerHeroImageConfig(page.slug);
  const heroBanner = <ProductHeroImage config={heroConfig} />;

  return (
    <BentoPageSection
      heroBanner={heroBanner}
      heroBannerMinHeight={UR_HERO_MIN_HEIGHT}
      heroBannerMinHeightSm={UR_HERO_MIN_HEIGHT_SM}
      eyebrow={{ es: "Partners", en: "Partners" }}
      headline={page.headline}
      subhead={page.subhead}
      intro={page.intro}
      cells={[]}
      heroHighlights={page.heroHighlights}
      stickyProcessNav
      subheadMarquee
      preProcessAnchors={[
        {
          id: "partner-families",
          label: page.solutionFamilies.shortLabel,
        },
        {
          id: "partner-values",
          label: { es: "Valores", en: "Values" },
        },
      ]}
      postProcessAnchors={[
        { id: "partner-lema", label: { es: "Visión", en: "Vision" } },
        {
          id: "partner-executions",
          label: { es: "Ejecuciones", en: "Delivery" },
        },
        { id: "partner-cta", label: { es: "Más info", en: "Learn more" } },
        {
          id: "partner-related",
          label: { es: "Partners", en: "Partners" },
        },
      ]}
      betweenNavAndGrid={
        <div className="space-y-12 sm:space-y-16">
          <PartnerSolutionFamilies families={page.solutionFamilies} />
          <PartnerValuesSection values={page.values} />
        </div>
      }
      afterBentoGrid={
        <>
          <PartnerLemaBanner
            headline={page.lema.headline}
            body={page.lema.body}
          />
          <PartnerExecutionsSection executions={page.executions} />
          <PartnerExternalCta
            title={page.externalCta.title}
            body={page.externalCta.body}
            button={page.externalCta.button}
            url={page.externalCta.url}
          />
          <div className="mt-14 sm:mt-16">
            <PartnerRelatedCarousel currentSlug={page.slug} />
          </div>
        </>
      }
    />
  );
}
