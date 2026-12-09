"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";

import {
  BrandProductPage,
  MIR_CTA,
  MIR_FEATURE_CARDS,
} from "@/components/product/BrandProductPage";
import { ProductRelatedCarousel } from "@/components/product/ProductRelatedCarousel";
import { UrESeriesLandingBody } from "@/components/product/UrESeriesLandingBody";
import { useLanguage } from "@/contexts/language-context";
import type { MirAmrPageContent } from "@/data/mir-amr-pages";
import { getRelatedMirRobots } from "@/data/mir-amr-pages";
import {
  getMirLanding,
  mirLandingCtaCopy,
  mirLandingPageFields,
  mirQuoteHref,
  variantToMirShowcaseRobot,
} from "@/data/mir-landing-content";
import { PARTNER_MIR_HREF } from "@/data/navigation";
import type { ShowcaseRobot } from "@/data/robots";
import {
  isMirAmrPageSlug,
  mirAmrProductPath,
  type MirAmrPageSlug,
} from "@/lib/mir-amr-routes";
import { getMirAmrHeroVideoConfig } from "@/lib/mir-product-media";

type MirAmrProductPageProps = {
  page: MirAmrPageContent;
  robot: ShowcaseRobot;
};

export function MirAmrProductPage({ page, robot }: MirAmrProductPageProps) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const landing = getMirLanding(page.slug);
  const heroVideoConfig = isMirAmrPageSlug(page.slug)
    ? getMirAmrHeroVideoConfig(page.slug)
    : null;

  const activePage = useMemo(() => {
    if (!landing) return page;
    const fields = mirLandingPageFields(landing);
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

  const activeRobot = useMemo(
    () =>
      landing
        ? variantToMirShowcaseRobot(landing, page.slug, "amr")
        : robot,
    [landing, page.slug, robot],
  );

  if (!landing) {
    return (
      <BrandProductPage
        brand="mir"
        page={page}
        robot={robot}
        relatedRobots={getRelatedMirRobots(page.slug)}
        getProductPath={(slug, loc) =>
          mirAmrProductPath(slug as MirAmrPageSlug, loc)
        }
        heroVideoConfig={heroVideoConfig}
        featureCards={MIR_FEATURE_CARDS}
        cta={MIR_CTA}
      />
    );
  }

  const quoteHref = mirQuoteHref(L);
  const cta = mirLandingCtaCopy(landing);

  return (
    <BrandProductPage
      brand="mir"
      page={activePage}
      robot={activeRobot}
      relatedRobots={getRelatedMirRobots(page.slug)}
      getProductPath={(slug, loc) =>
        mirAmrProductPath(slug as MirAmrPageSlug, loc)
      }
      heroVideoConfig={heroVideoConfig}
      featureCards={MIR_FEATURE_CARDS}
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
              catalogHref={PARTNER_MIR_HREF}
              catalogLabel={{
                es: "Catálogo MiR →",
                en: "MiR catalog →",
              }}
            />
          </div>
          <ProductRelatedCarousel
            currentSlug={page.slug}
            robots={getRelatedMirRobots(page.slug)}
            getProductPath={(slug, loc) =>
              mirAmrProductPath(slug as MirAmrPageSlug, loc)
            }
            brandLabel={{
              es: "Familia MiR AMR",
              en: "MiR AMR family",
            }}
          />
        </>
      }
    />
  );
}
