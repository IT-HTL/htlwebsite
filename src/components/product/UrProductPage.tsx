"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";

import {
  BrandProductPage,
  UR_CTA,
  UR_FEATURE_CARDS,
} from "@/components/product/BrandProductPage";
import { ProductRelatedCarousel } from "@/components/product/ProductRelatedCarousel";
import { UrESeriesLandingBody } from "@/components/product/UrESeriesLandingBody";
import { UrPredecessorToggle } from "@/components/product/UrPredecessorToggle";
import { useLanguage } from "@/contexts/language-context";
import type { UrPageContent } from "@/data/ur-product-pages";
import { getRelatedUrRobots } from "@/data/ur-product-pages";
import type { ShowcaseRobot } from "@/data/robots";
import {
  eSeriesPageFields,
  getESeriesLanding,
  urESeriesDatasheetHref,
  urQuoteHref,
  variantCtaCopy,
  variantToShowcaseRobot,
  type UrESeriesLandingBundle,
  type UrESeriesVariantContent,
} from "@/data/ur-e-series-content";
import {
  getUrSeriesLanding,
  urSeriesDatasheetHref,
} from "@/data/ur-series-content";
import { getUrGSeriesLanding } from "@/data/ur-g-series-content";
import {
  isUrPageSlug,
  urProductPath,
  type UrPageSlug,
} from "@/lib/ur-product-routes";
import { getUrHeroMedia } from "@/lib/ur-product-media";

type UrProductPageProps = {
  page: UrPageContent;
  robot: ShowcaseRobot;
};

function variantPage(
  base: UrPageContent,
  variant: UrESeriesVariantContent,
): UrPageContent {
  const fields = eSeriesPageFields(variant);
  return {
    ...base,
    seo: fields.seo,
    headline: fields.headline,
    subhead: fields.subhead,
    intro: fields.intro,
    heroHighlights: [...fields.heroHighlights],
    postAnchors: fields.postAnchors,
    cells: [],
  };
}

function UrValidatedProductPage({
  page,
  landing,
  series,
}: {
  page: UrPageContent;
  landing: UrESeriesLandingBundle;
  series: "e-series" | "ur-series" | "g-series";
}) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const predecessor = landing.predecessor;
  const [showPredecessor, setShowPredecessor] = useState(false);

  useEffect(() => {
    if (!predecessor) return;
    const applyHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      setShowPredecessor(hash === predecessor.id);
    };
    applyHash();
    window.addEventListener("hashchange", applyHash);
    return () => window.removeEventListener("hashchange", applyHash);
  }, [predecessor]);

  const selectVariant = useCallback(
    (nextPredecessor: boolean) => {
      setShowPredecessor(nextPredecessor);
      if (!predecessor) return;
      const url = new URL(window.location.href);
      url.hash = nextPredecessor ? predecessor.id : "";
      window.history.replaceState(null, "", url);
    },
    [predecessor],
  );

  const active = showPredecessor && predecessor ? predecessor : landing.current;
  const activePage = useMemo(() => variantPage(page, active), [page, active]);
  const activeRobot = useMemo(
    () => variantToShowcaseRobot(active, page.slug, series),
    [active, page.slug, series],
  );
  const heroMedia = isUrPageSlug(page.slug) ? getUrHeroMedia(page.slug) : null;
  const cta = variantCtaCopy(active);
  const quoteHref = urQuoteHref(L);
  const datasheetHref =
    series === "e-series"
      ? urESeriesDatasheetHref(page.slug, active, landing)
      : urSeriesDatasheetHref(page.slug);

  return (
    <BrandProductPage
      brand="ur"
      page={activePage}
      robot={activeRobot}
      relatedRobots={getRelatedUrRobots(page.slug)}
      getProductPath={(slug, loc) => urProductPath(slug as UrPageSlug, loc)}
      heroMedia={heroMedia}
      featureCards={UR_FEATURE_CARDS}
      cta={cta}
      datasheetHref={datasheetHref}
      heroTrailing={
        <div className="flex flex-col gap-5">
          {predecessor ? (
            <UrPredecessorToggle
              current={landing.current}
              predecessor={predecessor}
              showingPredecessor={showPredecessor}
              onSelect={selectVariant}
            />
          ) : null}
          <div>
            <Link
              href={quoteHref}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-void shadow-accent-glow transition duration-300 hover:bg-accent-glow"
            >
              {active.ctaLabel[L]}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      }
      afterGrid={
        <>
          <div className="relative left-1/2 mt-10 w-screen max-w-[100vw] -translate-x-1/2">
            <UrESeriesLandingBody
              variant={active}
              quoteHref={quoteHref}
              datasheetHref={datasheetHref}
            />
          </div>
          <ProductRelatedCarousel
            currentSlug={page.slug}
            robots={getRelatedUrRobots(page.slug)}
            getProductPath={(slug, loc) => urProductPath(slug as UrPageSlug, loc)}
            brandLabel={{
              es: "Familia Universal Robots",
              en: "Universal Robots family",
            }}
          />
        </>
      }
    />
  );
}

export function UrProductPage({ page, robot }: UrProductPageProps) {
  const eSeries = getESeriesLanding(page.slug);
  if (eSeries) {
    return (
      <UrValidatedProductPage
        page={page}
        landing={eSeries}
        series="e-series"
      />
    );
  }

  const urSeries = getUrSeriesLanding(page.slug);
  if (urSeries) {
    return (
      <UrValidatedProductPage
        page={page}
        landing={urSeries}
        series="ur-series"
      />
    );
  }

  const gSeries = getUrGSeriesLanding(page.slug);
  if (gSeries) {
    return (
      <UrValidatedProductPage
        page={page}
        landing={gSeries}
        series="g-series"
      />
    );
  }

  const heroMedia = isUrPageSlug(page.slug) ? getUrHeroMedia(page.slug) : null;

  return (
    <BrandProductPage
      brand="ur"
      page={page}
      robot={robot}
      relatedRobots={getRelatedUrRobots(page.slug)}
      getProductPath={(slug, locale) =>
        urProductPath(slug as UrPageSlug, locale)
      }
      heroMedia={heroMedia}
      featureCards={UR_FEATURE_CARDS}
      cta={UR_CTA}
    />
  );
}
