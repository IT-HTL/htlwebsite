"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { BentoPageSection } from "@/components/bento/BentoPageSection";
import { ProductHeroImage } from "@/components/product/ProductHeroImage";
import { McFamilyLandingBody } from "@/components/solutions/McFamilyLandingBody";
import { ProductCatalogGrid } from "@/components/solutions/ProductCatalogGrid";
import { SolutionFeaturedProduct } from "@/components/solutions/SolutionFeaturedProduct";
import { useLanguage } from "@/contexts/language-context";
import { MC_FAMILY_LANDING, mcQuoteHref } from "@/data/mc-landing-content";
import type { SolucionHubPageContent } from "@/data/solucion-hub-pages";
import { getSolucionHubCatalogRobots } from "@/data/solucion-hub-pages";
import { getSolucionHubHeroImage } from "@/lib/mir-solution-media";
import { mirAmrProductPath } from "@/lib/mir-amr-routes";
import {
  mirSolutionProductPath,
  type MirSolutionProductSlug,
} from "@/lib/mir-solution-routes";
import {
  UR_HERO_MIN_HEIGHT,
  UR_HERO_MIN_HEIGHT_SM,
} from "@/lib/ur-product-media";

type SolutionHubPageProps = {
  page: SolucionHubPageContent;
};

export function SolutionHubPage({ page }: SolutionHubPageProps) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const heroConfig = getSolucionHubHeroImage(page.slug);
  const catalogRobots = getSolucionHubCatalogRobots(page.catalogSlugs);
  const isMcFamily = Boolean(page.validatedMcFamily);

  const heroBanner = <ProductHeroImage config={heroConfig} />;

  if (page.comingSoon) {
    return (
      <BentoPageSection
        heroBanner={heroBanner}
        heroBannerMinHeight={UR_HERO_MIN_HEIGHT}
        heroBannerMinHeightSm={UR_HERO_MIN_HEIGHT_SM}
        eyebrow={{ es: "Productos · Soluciones", en: "Products · Solutions" }}
        headline={page.headline}
        subhead={page.subhead}
        intro={page.intro}
        cells={page.cells}
        heroHighlights={page.heroHighlights}
      />
    );
  }

  const quoteHref = isMcFamily ? mcQuoteHref(L) : null;

  return (
    <BentoPageSection
      heroBanner={heroBanner}
      heroBannerMinHeight={UR_HERO_MIN_HEIGHT}
      heroBannerMinHeightSm={UR_HERO_MIN_HEIGHT_SM}
      eyebrow={{ es: "Productos · Soluciones", en: "Products · Solutions" }}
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
      heroTrailing={
        quoteHref ? (
          <div>
            <Link
              href={quoteHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-void shadow-accent-glow transition duration-300 hover:bg-accent-glow"
            >
              {MC_FAMILY_LANDING.ctaLabel[L]}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        ) : undefined
      }
      betweenNavAndGrid={
        isMcFamily ? undefined : (
          <>
            {page.featuredProduct && (
              <SolutionFeaturedProduct
                slug={page.featuredProduct.slug}
                getHref={(loc) =>
                  page.featuredProduct!.slug === "mir-1200-palletjack"
                    ? mirAmrProductPath("mir-1200-palletjack", loc)
                    : `/productos/${page.featuredProduct!.slug}`
                }
                title={page.featuredProduct.title}
                description={page.featuredProduct.description}
              />
            )}
            {catalogRobots.length > 0 && (
              <ProductCatalogGrid
                robots={catalogRobots}
                getProductPath={(slug, loc) =>
                  mirSolutionProductPath(slug as MirSolutionProductSlug, loc)
                }
                title={{
                  es: "Catálogo de modelos",
                  en: "Model catalog",
                }}
                description={{
                  es: "Seleccione un modelo para ver especificaciones, ventajas y ficha técnica completa.",
                  en: "Select a model to view specifications, benefits and the full product page.",
                }}
              />
            )}
          </>
        )
      }
      afterBentoGrid={
        isMcFamily ? (
          <div className="relative left-1/2 mt-10 w-screen max-w-[100vw] -translate-x-1/2">
            <McFamilyLandingBody catalogRobots={catalogRobots} />
          </div>
        ) : undefined
      }
    />
  );
}
