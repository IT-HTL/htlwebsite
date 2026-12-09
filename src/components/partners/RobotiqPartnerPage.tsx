"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { BentoPageSection } from "@/components/bento/BentoPageSection";
import { PartnerRelatedCarousel } from "@/components/partners/PartnerRelatedCarousel";
import { RobotiqFamilyLandingBody } from "@/components/partners/RobotiqFamilyLandingBody";
import { ProductHeroImage } from "@/components/product/ProductHeroImage";
import { useLanguage } from "@/contexts/language-context";
import { ROBOTIQ_FAMILY_LANDING, robotiqQuoteHref } from "@/data/robotiq-landing-content";
import { getRobotiqFamilyHeroConfig } from "@/lib/robotiq-product-media";
import {
  UR_HERO_MIN_HEIGHT,
  UR_HERO_MIN_HEIGHT_SM,
} from "@/lib/ur-product-media";

export function RobotiqPartnerPage() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const family = ROBOTIQ_FAMILY_LANDING;
  const heroBanner = <ProductHeroImage config={getRobotiqFamilyHeroConfig()} />;
  const quoteHref = robotiqQuoteHref(L);

  return (
    <BentoPageSection
      heroBanner={heroBanner}
      heroBannerMinHeight={UR_HERO_MIN_HEIGHT}
      heroBannerMinHeightSm={UR_HERO_MIN_HEIGHT_SM}
      eyebrow={{ es: "Partners · Robotiq", en: "Partners · Robotiq" }}
      headline={family.headline}
      subhead={family.subhead}
      intro={family.intro}
      cells={[]}
      heroHighlights={[...family.heroHighlights]}
      stickyProcessNav
      subheadMarquee
      preProcessAnchors={[
        {
          id: "robotiq-lineup",
          label: { es: "Selección", en: "Selection" },
        },
      ]}
      postProcessAnchors={[
        {
          id: "partner-families",
          label: { es: "Familias", en: "Families" },
        },
        {
          id: "robotiq-integration",
          label: { es: "Integración", en: "Integration" },
        },
        {
          id: "partner-related",
          label: { es: "Partners", en: "Partners" },
        },
      ]}
      heroTrailing={
        <div>
          <Link
            href={quoteHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-void shadow-accent-glow transition duration-300 hover:bg-accent-glow"
          >
            {family.ctaLabel[L]}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      }
      afterBentoGrid={
        <>
          <RobotiqFamilyLandingBody />
          <div className="mt-14 sm:mt-16" id="partner-related">
            <PartnerRelatedCarousel currentSlug="robotiq" />
          </div>
        </>
      }
    />
  );
}
