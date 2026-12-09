"use client";

import { ArrowRight, Gauge, Package, ShieldCheck, Wrench } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import {
  BrandProductPage,
  type BrandProductPageContent,
} from "@/components/product/BrandProductPage";
import { ProductRelatedCarousel } from "@/components/product/ProductRelatedCarousel";
import { UrESeriesLandingBody } from "@/components/product/UrESeriesLandingBody";
import type { ProductFeatureCard } from "@/components/product/ProductScrollSections";
import { useLanguage } from "@/contexts/language-context";
import {
  getRobotiqLanding,
  robotiqLandingCtaCopy,
  robotiqLandingPageFields,
  robotiqPartnerPath,
  robotiqQuoteHref,
  variantToRobotiqShowcaseRobot,
  type RobotiqLandingVariant,
} from "@/data/robotiq-landing-content";
import {
  getRelatedRobotiqRobots,
  type RobotiqProductPageContent,
} from "@/data/robotiq-product-pages";
import type { ShowcaseRobot } from "@/data/robots";
import { getRobotiqProductDatasheetHref } from "@/lib/robotiq-product-datasheets";
import { getRobotiqHeroImageConfig } from "@/lib/robotiq-product-media";
import {
  robotiqProductPath,
  type RobotiqProductSlug,
} from "@/lib/robotiq-product-routes";
import type { CollaborativeLandingVariant } from "@/data/ur-e-series-content";

export const ROBOTIQ_FEATURE_CARDS: ProductFeatureCard[] = [
  {
    icon: Wrench,
    title: { es: "Plug + Play", en: "Plug + Play" },
    description: {
      es: "Integración rápida con cobots Universal Robots",
      en: "Fast integration with Universal Robots cobots",
    },
  },
  {
    icon: Package,
    title: { es: "EOAT validado", en: "Validated EOAT" },
    description: {
      es: "Grippers, vacío y soluciones de aplicación",
      en: "Grippers, vacuum and application solutions",
    },
  },
  {
    icon: Gauge,
    title: { es: "Specs publicadas", en: "Published specs" },
    description: {
      es: "Ficha técnica y P/N de configuración estándar",
      en: "Datasheet and standard-configuration P/N",
    },
  },
  {
    icon: ShieldCheck,
    title: { es: "Expert Partner", en: "Expert Partner" },
    description: {
      es: "HTL · Robotiq Expert Partner 2026",
      en: "HTL · Robotiq Expert Partner 2026",
    },
  },
];

type RobotiqProductPageProps = {
  page: RobotiqProductPageContent;
  robot: ShowcaseRobot;
};

function bodyVariantFromLanding(
  landing: RobotiqLandingVariant,
): CollaborativeLandingVariant {
  const extraRows =
    landing.secondarySpecs?.flatMap((block) => [
      {
        label: block.title,
        value: { es: "—", en: "—" },
      },
      ...block.rows,
    ]) ?? [];

  return {
    id: landing.id,
    name: landing.name,
    standardConfig: landing.standardConfig,
    whenToSelect: landing.whenToSelect,
    applications: landing.applications,
    specs: [...landing.specs, ...extraRows],
    joints: landing.joints,
    htlIntegration: landing.htlIntegration,
    imageSrc: landing.imageSrc,
    ctaLabel: landing.ctaLabel,
    selectionCriteria: landing.selectionCriteria,
    availabilityNote: landing.partNumberNote,
    relatedSolutions: landing.decisiveData
      ? {
          es: landing.decisiveData.es,
          en: landing.decisiveData.en,
        }
      : undefined,
  };
}

export function RobotiqProductPage({ page, robot }: RobotiqProductPageProps) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const landing = getRobotiqLanding(page.slug);
  const heroConfig = getRobotiqHeroImageConfig(page.slug);
  const datasheetHref = getRobotiqProductDatasheetHref(page.slug);
  const related = getRelatedRobotiqRobots(page.slug);
  const getPath = (slug: string, loc: "es" | "en") =>
    robotiqProductPath(slug as RobotiqProductSlug, loc);

  const activePage: BrandProductPageContent = useMemo(() => {
    if (!landing) return page;
    const fields = robotiqLandingPageFields(landing);
    return {
      ...page,
      seo: fields.seo,
      headline: fields.headline,
      subhead: fields.subhead,
      intro: fields.intro,
      heroHighlights: [...fields.heroHighlights],
      postAnchors: [...fields.postAnchors],
      cells: [],
    };
  }, [landing, page]);

  const activeRobot = useMemo(() => {
    if (!landing) return robot;
    return variantToRobotiqShowcaseRobot(landing, page.slug);
  }, [landing, page.slug, robot]);

  if (!landing || !heroConfig) {
    return null;
  }

  const quoteHref = robotiqQuoteHref(L);
  const cta = robotiqLandingCtaCopy(landing);
  const bodyVariant = bodyVariantFromLanding(landing);

  return (
    <BrandProductPage
      brand="robotiq"
      page={activePage}
      robot={activeRobot}
      relatedRobots={related}
      getProductPath={getPath}
      solutionHeroImage={heroConfig}
      featureCards={ROBOTIQ_FEATURE_CARDS}
      cta={cta}
      datasheetHref={datasheetHref}
      heroTrailing={
        <div>
          <Link
            href={quoteHref}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-void shadow-accent-glow transition duration-300 hover:bg-accent-glow"
          >
            {landing.ctaLabel[L]}
            <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      }
      afterGrid={
        <>
          <div className="relative left-1/2 mt-10 w-screen max-w-[100vw] -translate-x-1/2">
            <UrESeriesLandingBody
              variant={bodyVariant}
              quoteHref={quoteHref}
              catalogHref={robotiqPartnerPath(L)}
              catalogLabel={{
                es: "Familia Robotiq →",
                en: "Robotiq family →",
              }}
              datasheetHref={datasheetHref}
            />
          </div>
          <ProductRelatedCarousel
            currentSlug={page.slug}
            robots={related}
            getProductPath={getPath}
            brandLabel={{
              es: "Familia Robotiq",
              en: "Robotiq family",
            }}
          />
        </>
      }
    />
  );
}
