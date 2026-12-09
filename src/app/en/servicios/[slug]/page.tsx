import Link from "next/link";

import { BentoPageSection } from "@/components/bento/BentoPageSection";
import { trainingCenterCells, trainingIntro } from "@/data/training-center-content";
import { canonicalAlternatesForSlug } from "@/lib/seo";

const titles: Record<string, { es: string; en: string }> = {
  "htl-expert-services": { es: "HTL Expert Services", en: "HTL Expert Services" },
  gsi: { es: "GSI — Global System Integration", en: "GSI — Global System Integration" },
  "simulations-capability": { es: "Simulations / Capability", en: "Simulations / Capability" },
  "training-center": { es: "Training Center", en: "Training Center" },
};

export async function generateStaticParams() {
  return Object.keys(titles).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const safe = (s: unknown) => (typeof s === "string" ? s.replace(/-/g, " ") : "");
  const meta = titles[slug] ?? { es: safe(slug), en: safe(slug) };
  return {
    title: `${meta.en} | Services · HTL Electronics`,
    description: meta.en,
    alternates: canonicalAlternatesForSlug("servicios", slug, "en"),
  };
}

export default async function ServicioSlugPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const safe = (s: unknown) => (typeof s === "string" ? s.replace(/-/g, " ") : "");
  const meta = titles[slug] ?? { es: safe(slug), en: safe(slug) };

  if (slug === "training-center") {
    return (
      <BentoPageSection
        eyebrow="Resources"
        headline={meta}
        subhead={{ es: "Core & Service · Advanced · Troubleshoot", en: "Core & service · Advanced · Troubleshoot" }}
        intro={trainingIntro}
        cells={trainingCenterCells}
      />
    );
  }

  return (
    <div className="mx-auto min-w-0 max-w-3xl flex-1 px-3 py-14 sm:px-4 sm:py-20 md:py-24">
      <p className="font-mono text-[10px] uppercase tracking-widest text-accent-glow sm:text-xs">Resources</p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-heading sm:text-3xl md:text-4xl">{meta.en}</h1>
      <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">{meta.en}</p>
      <p className="mt-6 text-sm text-steel/90">Detailed content available soon.</p>
      <Link href="/en/" className="mt-10 inline-flex text-sm font-medium text-accent-glow hover:underline">← Home</Link>
    </div>
  );
}
