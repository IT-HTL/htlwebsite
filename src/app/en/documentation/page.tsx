import type { Metadata } from "next";
import Link from "next/link";

import { canonicalAlternatesBilingual } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Documentation",
  description: "HTL Electronics documentation hub (in development).",
  alternates: canonicalAlternatesBilingual(
    "/documentacion",
    "/en/documentation",
    "en",
  ),
};

export default function EnDocumentationPage() {
  return (
    <div className="mx-auto min-w-0 max-w-3xl flex-1 px-3 py-14 sm:px-4 sm:py-20 md:py-24">
      <p className="font-mono text-[10px] uppercase tracking-widest text-accent-glow sm:text-xs">
        Documentation
      </p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-heading sm:text-3xl md:text-4xl">
        Documentation
      </h1>
      <span className="mt-4 inline-block rounded-full border border-ember/35 bg-ember/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ember">
        In development
      </span>
      <p className="mt-6 text-sm leading-relaxed text-steel sm:text-base">
        We are working on a documentation panel to centralize manuals, guides
        and technical resources. If you need specific material, write to us via
        contact.
      </p>
      <Link
        href="/en/contact"
        className="mt-8 inline-flex rounded-full border border-accent/35 bg-accent/10 px-5 py-2.5 text-sm font-semibold text-accent-glow transition hover:bg-accent/20"
      >
        Go to contact →
      </Link>
      <div className="mt-10">
        <Link href="/en/" className="text-sm text-steel hover:text-accent-glow">
          ← Home
        </Link>
      </div>
    </div>
  );
}
