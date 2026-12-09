import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound } from "next/navigation";

import { RobotShowcase } from "@/components/showcase/RobotShowcase";
import { getPartnerBrandPage } from "@/data/partner-brand-pages";
import { ROBOTIQ_FAMILY_LANDING } from "@/data/robotiq-landing-content";
import { PARTNER_TERADYNE_HREF } from "@/data/navigation";
import { getRobotCatalogForPartner } from "@/data/robots";
import {
  ALL_PARTNER_SLUGS,
  isPartnerBrandSlug,
} from "@/lib/partner-routes";
import { canonicalAlternatesForSlug } from "@/lib/seo";

const PartnerBrandPage = dynamic(
  () =>
    import("@/components/partners/PartnerBrandPage").then((mod) => ({
      default: mod.PartnerBrandPage,
    })),
  { loading: () => <div className="min-h-[60vh]" aria-hidden /> },
);

const RobotiqPartnerPage = dynamic(
  () =>
    import("@/components/partners/RobotiqPartnerPage").then((mod) => ({
      default: mod.RobotiqPartnerPage,
    })),
  { loading: () => <div className="min-h-[60vh]" aria-hidden /> },
);

const PartnerRelatedCarousel = dynamic(
  () =>
    import("@/components/partners/PartnerRelatedCarousel").then((mod) => ({
      default: mod.PartnerRelatedCarousel,
    })),
  { loading: () => <div className="min-h-[200px]" aria-hidden /> },
);

/**
 * Partner: SSG por `slug`.
 * Marcas informativas → `PartnerBrandPage`. MiR / UR → `RobotShowcase`.
 * Robotiq → landing validada §4.1.
 */

const catalogTitles: Record<string, { es: string; en: string }> = {
  mir: {
    es: "MiR",
    en: "Intralogística autónoma integrada por HTL",
  },
  "universal-robots": {
    es: "Universal Robots",
    en: "Collaborative arms for flexible automation.",
  },
};

export async function generateStaticParams() {
  return ALL_PARTNER_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (slug === "robotiq") {
    return {
      title: ROBOTIQ_FAMILY_LANDING.seoTitle.es,
      description: ROBOTIQ_FAMILY_LANDING.seoDescription.es,
      alternates: canonicalAlternatesForSlug("partners", slug, "es"),
    };
  }

  const brand = getPartnerBrandPage(slug);
  if (brand) {
    return {
      title: brand.seo.title.es,
      description: brand.seo.description.es,
      alternates: canonicalAlternatesForSlug("partners", slug, "es"),
    };
  }

  const meta = catalogTitles[slug];
  if (!meta) return { title: "Partners | HTL Electronics" };

  return {
    title: `${meta.es} | Partners · HTL Electronics`,
    description: meta.en,
    alternates: canonicalAlternatesForSlug("partners", slug, "es"),
  };
}

export default async function PartnerSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (slug === "robotiq") {
    return <RobotiqPartnerPage />;
  }

  if (isPartnerBrandSlug(slug)) {
    const page = getPartnerBrandPage(slug);
    if (!page) notFound();
    return <PartnerBrandPage page={page} />;
  }

  const meta = catalogTitles[slug];
  if (!meta) notFound();

  const catalog = getRobotCatalogForPartner(slug);
  const catalogFamily = slug === "mir" || slug === "universal-robots";

  return (
    <div className="relative flex-1">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[min(60vh,420px)] w-[min(90vw,720px)] -translate-x-1/2 rounded-full bg-accent/10 blur-[100px]" />

      <div className="relative mx-auto min-w-0 max-w-6xl px-3 py-14 sm:px-4 sm:py-20 lg:px-8 lg:py-24">
        <p className="font-mono text-[10px] uppercase tracking-widest text-accent-glow sm:text-xs">
          Partners
        </p>

        <h1 className="mt-2 max-w-3xl break-words font-display text-2xl font-semibold tracking-tight text-heading sm:text-4xl md:text-5xl">
          {meta.es}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-steel sm:text-lg">
          {meta.en}
        </p>

        {catalogFamily && (
          <p className="mt-4">
            <Link
              href={PARTNER_TERADYNE_HREF}
              className="text-sm font-medium text-steel transition hover:text-accent-glow"
            >
              ← Teradyne Robotics
            </Link>
          </p>
        )}

        {catalog ? (
          <div className="mt-10 sm:mt-14">
            <RobotShowcase catalog={catalog} />
          </div>
        ) : null}

        <div className="mt-14 sm:mt-16">
          <PartnerRelatedCarousel currentSlug={slug} />
        </div>

        <Link
          href="/"
          className="mt-12 inline-flex text-sm font-medium text-steel transition hover:text-accent-glow"
        >
          ← Inicio
        </Link>
      </div>
    </div>
  );
}
