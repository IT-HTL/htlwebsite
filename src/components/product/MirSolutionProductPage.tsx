"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import {
  BrandProductPage,
  MIR_SOLUTION_CTA,
  MIR_SOLUTION_FEATURE_CARDS,
} from "@/components/product/BrandProductPage";
import { ProductRelatedCarousel } from "@/components/product/ProductRelatedCarousel";
import { UrESeriesLandingBody } from "@/components/product/UrESeriesLandingBody";
import { useLanguage } from "@/contexts/language-context";
import {
  getMcLanding,
  mcLandingCtaCopy,
  mcLandingPageFields,
  mcQuoteHref,
  variantToMcShowcaseRobot,
} from "@/data/mc-landing-content";
import {
  getMirLanding,
  mirLandingCtaCopy,
  mirLandingPageFields,
  mirQuoteHref,
  variantToMirShowcaseRobot,
  type MirLandingVariant,
} from "@/data/mir-landing-content";
import type { MirSolutionPageContent } from "@/data/mir-solution-pages";
import { getRelatedMirSolutionRobots } from "@/data/mir-solution-pages";
import { PARTNER_MIR_HREF } from "@/data/navigation";
import type { ShowcaseRobot } from "@/data/robots";
import { getMirSolutionHeroMedia } from "@/lib/mir-solution-media";
import {
  isMirSolutionProductSlug,
  mirSolutionProductPath,
  solucionHubPath,
  type MirSolutionProductSlug,
} from "@/lib/mir-solution-routes";
import type { McLandingVariant } from "@/data/mc-landing-content";

type MirSolutionProductPageProps = {
  page: MirSolutionPageContent;
  robot: ShowcaseRobot;
};

type ValidatedLanding = MirLandingVariant | McLandingVariant;

export function MirSolutionProductPage({
  page,
  robot,
}: MirSolutionProductPageProps) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const mirLanding = getMirLanding(page.slug);
  const mcLanding = getMcLanding(page.slug);
  const landing: ValidatedLanding | null = mirLanding ?? mcLanding;
  const isMc = Boolean(mcLanding) && !mirLanding;
  const heroMedia = isMirSolutionProductSlug(page.slug)
    ? getMirSolutionHeroMedia(page.slug)
    : null;

  const activePage = useMemo(() => {
    if (!landing) return page;
    const fields = isMc
      ? mcLandingPageFields(landing)
      : mirLandingPageFields(landing);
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
  }, [isMc, landing, page]);

  const activeRobot = useMemo(() => {
    if (!landing) return robot;
    if (isMc) return variantToMcShowcaseRobot(landing, page.slug);
    return variantToMirShowcaseRobot(landing, page.slug, "solution");
  }, [isMc, landing, page.slug, robot]);

  const related = getRelatedMirSolutionRobots(page.slug, page.family);
  const getPath = (slug: string, loc: "es" | "en") =>
    mirSolutionProductPath(slug as MirSolutionProductSlug, loc);

  if (!landing) {
    return (
      <BrandProductPage
        brand="mir-solution"
        page={page}
        robot={robot}
        relatedRobots={related}
        getProductPath={getPath}
        solutionHeroImage={
          heroMedia?.kind === "image" ? heroMedia.config : null
        }
        solutionHeroVideo={
          heroMedia?.kind === "video" ? heroMedia.config : null
        }
        featureCards={MIR_SOLUTION_FEATURE_CARDS}
        cta={MIR_SOLUTION_CTA}
      />
    );
  }

  const quoteHref = isMc ? mcQuoteHref(L) : mirQuoteHref(L);
  const cta = isMc ? mcLandingCtaCopy(landing) : mirLandingCtaCopy(landing);
  const catalogHref = isMc
    ? solucionHubPath("mobile-cobots")
    : PARTNER_MIR_HREF;
  const catalogLabel = isMc
    ? { es: "Familia Mobile Cobots →", en: "Mobile Cobots family →" }
    : { es: "Catálogo MiR →", en: "MiR catalog →" };
  const brandLabel = isMc
    ? { es: "Familia Mobile Cobots", en: "Mobile Cobots family" }
    : { es: "Soluciones relacionadas", en: "Related solutions" };

  return (
    <BrandProductPage
      brand="mir-solution"
      page={activePage}
      robot={activeRobot}
      relatedRobots={related}
      getProductPath={getPath}
      solutionHeroImage={heroMedia?.kind === "image" ? heroMedia.config : null}
      solutionHeroVideo={heroMedia?.kind === "video" ? heroMedia.config : null}
      featureCards={MIR_SOLUTION_FEATURE_CARDS}
      cta={cta}
      datasheetHref={null}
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
              variant={landing}
              quoteHref={quoteHref}
              catalogHref={catalogHref}
              catalogLabel={catalogLabel}
            />
          </div>
          <ProductRelatedCarousel
            currentSlug={page.slug}
            robots={related}
            getProductPath={getPath}
            brandLabel={brandLabel}
          />
        </>
      }
    />
  );
}
