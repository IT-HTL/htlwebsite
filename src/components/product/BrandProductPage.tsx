"use client";

import { Battery, Monitor, ShieldCheck, Users } from "lucide-react";

import { BentoPageSection } from "@/components/bento/BentoPageSection";
import { MirProductHeroVideo } from "@/components/product/MirProductHeroVideo";
import { ProductHeroImage } from "@/components/product/ProductHeroImage";
import { ProductRelatedCarousel } from "@/components/product/ProductRelatedCarousel";
import {
  ProductHeroPanel,
  ProductSpecsSection,
  type ProductCtaCopy,
  type ProductFeatureCard,
} from "@/components/product/ProductScrollSections";
import type { Locale } from "@/data/navigation";
import type { BentoCell } from "@/data/training-center-content";
import type { ShowcaseRobot } from "@/data/robots";
import type { MirAmrHeroVideoConfig } from "@/lib/mir-product-media";
import { MIR_AMR_HERO_VIDEO_DEFAULTS } from "@/lib/mir-product-media";
import type { ReactNode } from "react";
import type { UrHeroMedia } from "@/lib/ur-product-media";
import type { UrHeroImageConfig } from "@/lib/ur-product-media";
import { getUrProductDatasheetHref } from "@/lib/ur-product-datasheets";
import {
  getUrHeroImageConfig,
  UR_HERO_IMAGE_DEFAULTS,
  UR_HERO_MIN_HEIGHT,
  UR_HERO_MIN_HEIGHT_SM,
} from "@/lib/ur-product-media";

export type BrandProductPageContent = {
  slug: string;
  headline: Record<Locale, string>;
  subhead: Record<Locale, string>;
  intro: Record<Locale, string>;
  heroHighlights: Record<Locale, string>[];
  cells: BentoCell[];
  preAnchors: { id: string; label: Record<Locale, string> }[];
  postAnchors: { id: string; label: Record<Locale, string> }[];
};

type BrandProductPageProps = {
  brand: "mir" | "ur" | "mir-solution" | "robotiq";
  page: BrandProductPageContent;
  robot: ShowcaseRobot;
  relatedRobots: ShowcaseRobot[];
  getProductPath: (slug: string, locale: Locale) => string;
  heroVideoConfig?: (MirAmrHeroVideoConfig & typeof MIR_AMR_HERO_VIDEO_DEFAULTS) | null;
  heroMedia?: UrHeroMedia | null;
  solutionHeroImage?: (UrHeroImageConfig & typeof UR_HERO_IMAGE_DEFAULTS) | null;
  solutionHeroVideo?: (MirAmrHeroVideoConfig & typeof MIR_AMR_HERO_VIDEO_DEFAULTS) | null;
  featureCards: ProductFeatureCard[];
  cta: ProductCtaCopy;
  heroTrailing?: ReactNode;
  /** `undefined` usa el datasheet por marca; `null` lo oculta. */
  datasheetHref?: string | null;
  specsLeading?: ReactNode;
  afterSpecs?: ReactNode;
  /** Si se pasa, sustituye specs + carousel por este contenido. */
  afterGrid?: ReactNode;
};

export function BrandProductPage({
  brand,
  page,
  robot,
  relatedRobots,
  getProductPath,
  heroVideoConfig,
  heroMedia,
  solutionHeroImage,
  solutionHeroVideo,
  featureCards,
  cta,
  heroTrailing,
  datasheetHref,
  specsLeading,
  afterSpecs,
  afterGrid,
}: BrandProductPageProps) {
  const eyebrow =
    brand === "mir"
      ? { es: "Productos · MiR", en: "Products · MiR" }
      : brand === "ur"
        ? { es: "Productos · Universal Robots", en: "Products · Universal Robots" }
        : brand === "robotiq"
          ? { es: "Productos · Robotiq", en: "Products · Robotiq" }
          : { es: "Productos · Soluciones MiR", en: "Products · MiR Solutions" };

  const brandCarouselLabel =
    brand === "mir"
      ? { es: "Familia MiR AMR", en: "MiR AMR family" }
      : brand === "ur"
        ? { es: "Familia Universal Robots", en: "Universal Robots family" }
        : brand === "robotiq"
          ? { es: "Familia Robotiq", en: "Robotiq family" }
          : { es: "Soluciones relacionadas", en: "Related solutions" };

  const resolvedDatasheet =
    datasheetHref !== undefined
      ? datasheetHref
      : brand === "ur"
        ? getUrProductDatasheetHref(page.slug)
        : null;

  let heroBanner: ReactNode | undefined;
  let heroMinHeight: string | undefined;
  let heroMinHeightSm: string | undefined;

  if (heroVideoConfig) {
    heroBanner = <MirProductHeroVideo config={heroVideoConfig} />;
    heroMinHeight = heroVideoConfig.minHeight;
    heroMinHeightSm = heroVideoConfig.minHeightSm;
  } else if (solutionHeroVideo) {
    heroBanner = <MirProductHeroVideo config={solutionHeroVideo} />;
    heroMinHeight = solutionHeroVideo.minHeight;
    heroMinHeightSm = solutionHeroVideo.minHeightSm;
  } else if (solutionHeroImage) {
    heroBanner = <ProductHeroImage config={solutionHeroImage} />;
    heroMinHeight = UR_HERO_MIN_HEIGHT;
    heroMinHeightSm = UR_HERO_MIN_HEIGHT_SM;
  } else if (heroMedia?.kind === "video") {
    heroBanner = (
      <MirProductHeroVideo
        config={{
          ...MIR_AMR_HERO_VIDEO_DEFAULTS,
          src: heroMedia.src,
          objectPosition: heroMedia.objectPosition ?? MIR_AMR_HERO_VIDEO_DEFAULTS.objectPosition,
        }}
      />
    );
    heroMinHeight = UR_HERO_MIN_HEIGHT;
    heroMinHeightSm = UR_HERO_MIN_HEIGHT_SM;
  } else if (heroMedia?.kind === "image") {
    const imageConfig = getUrHeroImageConfig(page.slug);
    if (imageConfig) {
      heroBanner = <ProductHeroImage config={imageConfig} />;
    }
    heroMinHeight = UR_HERO_MIN_HEIGHT;
    heroMinHeightSm = UR_HERO_MIN_HEIGHT_SM;
  }

  return (
    <BentoPageSection
      heroBanner={heroBanner}
      heroBannerMinHeight={heroMinHeight}
      heroBannerMinHeightSm={heroMinHeightSm}
      eyebrow={eyebrow}
      headline={page.headline}
      subhead={page.subhead}
      intro={page.intro}
      cells={page.cells}
      heroHighlights={page.heroHighlights}
      heroTrailing={heroTrailing}
      stickyProcessNav
      subheadMarquee
      processesSectionLabel={{
        es: "Ventajas",
        en: "Benefits",
      }}
      preProcessAnchors={page.preAnchors}
      postProcessAnchors={page.postAnchors}
      betweenNavAndGrid={
        <ProductHeroPanel
          robot={robot}
          featureCards={featureCards}
          datasheetHref={resolvedDatasheet}
        />
      }
      afterBentoGrid={
        afterGrid ?? (
          <>
            <ProductSpecsSection
              robot={robot}
              cta={cta}
              leadingContent={specsLeading}
            />
            {afterSpecs}
            <ProductRelatedCarousel
              currentSlug={page.slug}
              robots={relatedRobots}
              getProductPath={getProductPath}
              brandLabel={brandCarouselLabel}
            />
          </>
        )
      }
    />
  );
}

export const MIR_FEATURE_CARDS: ProductFeatureCard[] = [
  {
    icon: Battery,
    title: { es: "Energía", en: "Power" },
    description: {
      es: "Li-ion con recarga automática MiR",
      en: "Li-ion with MiR automatic charging",
    },
  },
  {
    icon: ShieldCheck,
    title: { es: "Seguridad", en: "Safety" },
    description: {
      es: "ISO 13849-1 · navegación segura",
      en: "ISO 13849-1 · safe navigation",
    },
  },
];

export const UR_FEATURE_CARDS: ProductFeatureCard[] = [
  {
    icon: Users,
    title: { es: "Colaboración", en: "Collaboration" },
    description: {
      es: "Trabajo seguro junto a operadores",
      en: "Safe work alongside operators",
    },
  },
  {
    icon: Monitor,
    title: { es: "PolyScope", en: "PolyScope" },
    description: {
      es: "Programación guiada e intuitiva",
      en: "Guided, intuitive programming",
    },
  },
];

export const MIR_CTA: ProductCtaCopy = {
  title: {
    es: "¿Listo para automatizar su logística interna?",
    en: "Ready to automate your internal logistics?",
  },
  description: {
    es: "Solicite una evaluación sin compromiso. HTL dimensiona flota, simula layout y entrega implementación MiR de punta a punta.",
    en: "Request a no-obligation assessment. HTL sizes the fleet, simulates layout and delivers end-to-end MiR deployment.",
  },
};

export const MIR_SOLUTION_CTA: ProductCtaCopy = {
  title: {
    es: "¿Listo para integrar esta solución MiR?",
    en: "Ready to integrate this MiR solution?",
  },
  description: {
    es: "HTL evalúa su layout, dimensiona la solución y entrega implementación con soporte post-arranque.",
    en: "HTL assesses your layout, sizes the solution and delivers deployment with post-startup support.",
  },
};

export const MIR_SOLUTION_FEATURE_CARDS: ProductFeatureCard[] = [
  {
    icon: Battery,
    title: { es: "Autonomía", en: "Runtime" },
    description: {
      es: "Operación prolongada con recarga automática MiR",
      en: "Extended operation with MiR automatic charging",
    },
  },
  {
    icon: ShieldCheck,
    title: { es: "Seguridad", en: "Safety" },
    description: {
      es: "Navegación autónoma certificada",
      en: "Certified autonomous navigation",
    },
  },
];

export const UR_CTA: ProductCtaCopy = {
  title: {
    es: "¿Listo para automatizar con cobots?",
    en: "Ready to automate with cobots?",
  },
  description: {
    es: "Solicite una evaluación sin compromiso. HTL selecciona el modelo UR, diseña la celda y entrega implementación de punta a punta.",
    en: "Request a no-obligation assessment. HTL selects the UR model, designs the cell and delivers end-to-end deployment.",
  },
};
