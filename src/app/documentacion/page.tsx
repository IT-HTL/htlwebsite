import type { Metadata } from "next";
import Link from "next/link";

import { canonicalAlternatesBilingual } from "@/lib/seo";

/**
 * Roadmap: hub de PDFs/enlaces; badge "en desarrollo" alineado con entrada nav correspondiente.
 */

export const metadata: Metadata = {
  title: "Documentación",
  description:
    "Centro de documentación técnica HTL Electronics (en desarrollo).",
  alternates: canonicalAlternatesBilingual(
    "/documentacion",
    "/en/documentation",
    "es",
  ),
};

export default function DocumentacionPage() {
  return (
    <div className="mx-auto min-w-0 max-w-3xl flex-1 px-3 py-14 sm:px-4 sm:py-20 md:py-24">
      <p className="font-mono text-[10px] uppercase tracking-widest text-accent-glow sm:text-xs">
        Documentación
      </p>
      <h1 className="mt-2 font-display text-2xl font-semibold text-heading sm:text-3xl md:text-4xl">
        Documentación
      </h1>
      <span className="mt-4 inline-block rounded-full border border-ember/35 bg-ember/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-ember">
        En desarrollo
      </span>
      <p className="mt-6 text-sm leading-relaxed text-steel sm:text-base">
        Estamos trabajando en el panel de documentación para centralizar
        manuales, guías y recursos técnicos. Si necesita material específico,
        escríbanos desde contacto.
      </p>
      <Link
        href="/contacto"
        className="mt-8 inline-flex rounded-full border border-accent/35 bg-accent/10 px-5 py-2.5 text-sm font-semibold text-accent-glow transition hover:bg-accent/20"
      >
        Ir a contacto →
      </Link>
      <div className="mt-10">
        <Link href="/" className="text-sm text-steel hover:text-accent-glow">
          ← Inicio
        </Link>
      </div>
    </div>
  );
}
