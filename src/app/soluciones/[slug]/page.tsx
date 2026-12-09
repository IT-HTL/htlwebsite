import dynamic from "next/dynamic";
import Link from "next/link";
import { notFound } from "next/navigation";

const BentoPageSection = dynamic(
  () =>
    import("@/components/bento/BentoPageSection").then((mod) => ({
      default: mod.BentoPageSection,
    })),
  { loading: () => <div className="min-h-[60vh]" aria-hidden /> },
);
const SolutionHubPage = dynamic(
  () =>
    import("@/components/solutions/SolutionHubPage").then((mod) => ({
      default: mod.SolutionHubPage,
    })),
  { loading: () => <div className="min-h-[60vh]" aria-hidden /> },
);
const ServiceLandingPage = dynamic(
  () =>
    import("@/components/services/ServiceLandingPage").then((mod) => ({
      default: mod.ServiceLandingPage,
    })),
  { loading: () => <div className="min-h-[60vh]" aria-hidden /> },
);
const PalletizerSolutionPage = dynamic(
  () =>
    import("@/components/services/palletizer-solution/PalletizerSolutionPage").then(
      (mod) => ({
        default: mod.PalletizerSolutionPage,
      }),
    ),
  { loading: () => <div className="min-h-[60vh] bg-void" aria-hidden /> },
);
import {
  RoboDKAfterProcessGrid,
  RoboDKBeforeProcessGrid,
} from "@/components/robodk/RoboDKScrollSections";
import {
  robodkCells,
  robodkHeroHighlights,
  robodkIntro,
  robodkPostAnchors,
  robodkPreAnchors,
} from "@/data/robodk-content";
import { getServiceLandingPage } from "@/data/service-landing-pages";
import { getSolucionHubPage } from "@/data/solucion-hub-pages";
import {
  SERVICE_LANDING_SLUGS,
  isServiceLandingSlug,
} from "@/lib/service-landing-routes";
import { SOLUCION_HUB_SLUGS, isSolucionHubSlug } from "@/lib/mir-solution-routes";
import { canonicalAlternatesForSlug } from "@/lib/seo";

const LEGACY_SLUGS = ["robodk"] as const;

const titles: Record<string, { es: string; en: string }> = {
  robodk: {
    es: "RoboDK",
    en: "RoboDK",
  },
};

export async function generateStaticParams() {
  return [
    ...SOLUCION_HUB_SLUGS.map((slug) => ({ slug })),
    ...SERVICE_LANDING_SLUGS.map((slug) => ({ slug })),
    ...LEGACY_SLUGS.map((slug) => ({ slug })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const service = getServiceLandingPage(slug);
  if (service) {
    return {
      title: service.seo.title.es,
      description: service.seo.description.es,
      ...(service.seo.keywords?.es?.length
        ? { keywords: [...service.seo.keywords.es] }
        : {}),
      alternates: canonicalAlternatesForSlug("soluciones", slug, "es"),
    };
  }

  const hub = getSolucionHubPage(slug);
  if (hub) {
    return {
      title: hub.seo.title.es,
      description: hub.seo.description.es,
      alternates: canonicalAlternatesForSlug("soluciones", slug, "es"),
    };
  }

  const safe = (s: unknown) => (typeof s === "string" ? s.replace(/-/g, " ") : "");
  const meta = titles[slug] ?? { es: safe(slug), en: safe(slug) };

  return {
    title: `${meta.es} | Soluciones · HTL Electronics`,
    description: meta.en,
    alternates: canonicalAlternatesForSlug("soluciones", slug, "es"),
  };
}

export default async function SolucionSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  if (isServiceLandingSlug(slug)) {
    if (slug === "paletizadores") {
      return <PalletizerSolutionPage />;
    }
    const service = getServiceLandingPage(slug);
    if (!service) notFound();
    return <ServiceLandingPage page={service} />;
  }

  if (isSolucionHubSlug(slug)) {
    const hub = getSolucionHubPage(slug);
    if (!hub) notFound();
    return <SolutionHubPage page={hub} />;
  }

  const meta = titles[slug] ?? {
    es: slug.replace(/-/g, " "),
    en: slug.replace(/-/g, " "),
  };

  if (slug === "robodk") {
    return (
      <BentoPageSection
        eyebrow={{ es: "Servicios", en: "Services" }}
        headline={meta}
        subhead={{
          es: "Simulación · Programación fuera de línea · Validación de celda",
          en: "Simulation · Offline programming · Cell validation",
        }}
        intro={robodkIntro}
        cells={robodkCells}
        heroHighlights={robodkHeroHighlights}
        stickyProcessNav
        processesSectionLabel={{
          es: "Capacidades",
          en: "Capabilities",
        }}
        preProcessAnchors={[...robodkPreAnchors]}
        postProcessAnchors={[...robodkPostAnchors]}
        betweenNavAndGrid={<RoboDKBeforeProcessGrid key="robodk-pre-grid" />}
        afterBentoGrid={<RoboDKAfterProcessGrid key="robodk-post-grid" />}
        subheadMarquee
      />
    );
  }

  return (
    <div className="mx-auto min-w-0 max-w-3xl flex-1 px-3 py-14 sm:px-4 sm:py-20 md:py-24">
      <p className="font-mono text-[10px] uppercase tracking-widest text-accent-glow sm:text-xs">
        Soluciones
      </p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-heading sm:text-3xl md:text-4xl">
        {meta.es}
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">
        {meta.en}
      </p>
      <p className="mt-6 text-sm text-steel/90">
        Contenido detallado disponible próximamente.
      </p>
      <Link
        href="/"
        className="mt-10 inline-flex text-sm font-medium text-accent-glow hover:underline"
      >
        ← Inicio
      </Link>
    </div>
  );
}
