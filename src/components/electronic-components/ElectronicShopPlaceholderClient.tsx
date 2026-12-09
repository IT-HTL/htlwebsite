"use client";

import Link from "next/link";

import { useLanguage } from "@/contexts/language-context";

const copy = {
  eyebrow: { es: "HTL Electronics", en: "HTL Electronics" },
  title: { es: "Tienda en línea", en: "Online store" },
  p1: {
    es: "Esta sección está en desarrollo. Aquí encontrarás pronto inventario disponible y canales rápidos de contacto para componentes electrónicos.",
    en: "This section is under development. Soon you’ll find stock availability and quick contact channels for electronic components.",
  },
  p2Intro: {
    es: "Mientras tanto, podemos cotizar por correo con importación incluida y entrega en México desde",
    en: "In the meantime, we can quote by email—including import—for delivery in Mexico from",
  },
  ecLink: { es: "componentes electrónicos", en: "electronic components" },
  contactWord: { es: "contacto", en: "contact" },
  trailing: {
    es: ".",
    en: ".",
  },
  primaryCta: { es: "Contactar", en: "Contact" },
  secondary: {
    es: "Volver al servicio",
    en: "Back to service",
  },
} as const;

export function ElectronicShopPlaceholderClient() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";

  return (
    <div className="mx-auto max-w-xl flex-1 px-3 py-16 sm:px-4 sm:py-24 md:py-28">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.2em] text-accent-glow sm:text-xs">
        {copy.eyebrow[L]}
      </p>
      <h1 className="mt-4 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl md:text-4xl">
        {copy.title[L]}
      </h1>
      <p className="mt-6 text-sm leading-relaxed text-steel sm:text-base">
        {copy.p1[L]}
      </p>
      <p className="mt-4 text-sm leading-relaxed text-steel sm:text-base">
        {copy.p2Intro[L]}{" "}
        <Link
          href="/electronic-components"
          className="text-accent-glow hover:underline"
        >
          {copy.ecLink[L]}
        </Link>{" "}
        {L === "es" ? "o en" : "or via"}{" "}
        <Link href="/contacto" className="text-accent-glow hover:underline">
          {copy.contactWord[L]}
        </Link>
        {copy.trailing[L]}
      </p>
      <div className="mt-12 flex w-full max-w-md flex-col gap-3 sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-4">
        <Link
          href="/contacto"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full bg-accent px-6 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow sm:w-auto"
        >
          {copy.primaryCta[L]}
        </Link>
        <Link
          href="/electronic-components"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-onSurface/15 bg-onSurface/5 px-6 py-3 text-sm font-semibold text-frost backdrop-blur-sm transition-colors hover:border-accent/40 hover:text-frost sm:w-auto"
        >
          {copy.secondary[L]}
        </Link>
      </div>
    </div>
  );
}
