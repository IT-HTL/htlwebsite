import { notFound } from "next/navigation";

import { MirAmrProductPage } from "@/components/product/MirAmrProductPage";
import { MirSolutionProductPage } from "@/components/product/MirSolutionProductPage";
import { RobotiqProductPage } from "@/components/product/RobotiqProductPage";
import { UrProductPage } from "@/components/product/UrProductPage";
import {
  getMirAmrPage,
  getMirAmrShowcaseRobot,
} from "@/data/mir-amr-pages";
import {
  getMirSolutionPage,
  getMirSolutionShowcaseRobot,
} from "@/data/mir-solution-pages";
import { urESeriesJsonLdGraph } from "@/data/ur-e-series-content";
import { urSeriesJsonLdGraph } from "@/data/ur-series-content";
import { urGSeriesJsonLdGraph } from "@/data/ur-g-series-content";
import { mirLandingJsonLdGraph } from "@/data/mir-landing-content";
import { mcLandingJsonLdGraph } from "@/data/mc-landing-content";
import { robotiqLandingJsonLdGraph } from "@/data/robotiq-landing-content";
import {
  getRobotiqProductPage,
  getRobotiqShowcaseRobot,
} from "@/data/robotiq-product-pages";
import {
  getUrPage,
  getUrShowcaseRobot,
} from "@/data/ur-product-pages";
import { ALL_PRODUCT_PAGE_SLUGS } from "@/lib/product-routes";
import { isMirAmrPageSlug } from "@/lib/mir-amr-routes";
import { isMirSolutionProductSlug } from "@/lib/mir-solution-routes";
import { isRobotiqProductSlug } from "@/lib/robotiq-product-routes";
import { isUrPageSlug } from "@/lib/ur-product-routes";
import { canonicalAlternatesForProductSlug } from "@/lib/seo";

export async function generateStaticParams() {
  return ALL_PRODUCT_PAGE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page =
    getMirAmrPage(slug) ??
    getUrPage(slug) ??
    getMirSolutionPage(slug) ??
    getRobotiqProductPage(slug);
  if (!page) return { title: "Product | HTL Electronics" };

  return {
    title: page.seo.title.en,
    description: page.seo.description.en,
    alternates: canonicalAlternatesForProductSlug(slug, "en"),
  };
}

export default async function ProductoPageEn({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (isMirAmrPageSlug(slug)) {
    const page = getMirAmrPage(slug);
    const robot = getMirAmrShowcaseRobot(slug);
    if (!page || !robot) notFound();
    const jsonLd = mirLandingJsonLdGraph(slug, "en");
    return (
      <>
        {jsonLd.map((node, i) => (
          <script
            key={`mir-jsonld-${i}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(node) }}
          />
        ))}
        <MirAmrProductPage page={page} robot={robot} />
      </>
    );
  }

  if (isUrPageSlug(slug)) {
    const page = getUrPage(slug);
    const robot = getUrShowcaseRobot(slug);
    if (!page || !robot) notFound();
    const jsonLd = [
      ...urESeriesJsonLdGraph(slug, "en"),
      ...urSeriesJsonLdGraph(slug, "en"),
      ...urGSeriesJsonLdGraph(slug, "en"),
    ];
    return (
      <>
        {jsonLd.map((node, i) => (
          <script
            key={`ur-jsonld-${i}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(node) }}
          />
        ))}
        <UrProductPage page={page} robot={robot} />
      </>
    );
  }

  if (isMirSolutionProductSlug(slug)) {
    const page = getMirSolutionPage(slug);
    const robot = getMirSolutionShowcaseRobot(slug);
    if (!page || !robot) notFound();
    const jsonLd = [
      ...mirLandingJsonLdGraph(slug, "en"),
      ...mcLandingJsonLdGraph(slug, "en"),
    ];
    return (
      <>
        {jsonLd.map((node, i) => (
          <script
            key={`mir-jsonld-${i}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(node) }}
          />
        ))}
        <MirSolutionProductPage page={page} robot={robot} />
      </>
    );
  }

  if (isRobotiqProductSlug(slug)) {
    const page = getRobotiqProductPage(slug);
    const robot = getRobotiqShowcaseRobot(slug);
    if (!page || !robot) notFound();
    const jsonLd = robotiqLandingJsonLdGraph(slug, "en");
    return (
      <>
        {jsonLd.map((node, i) => (
          <script
            key={`robotiq-jsonld-${i}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(node) }}
          />
        ))}
        <RobotiqProductPage page={page} robot={robot} />
      </>
    );
  }

  notFound();
}
