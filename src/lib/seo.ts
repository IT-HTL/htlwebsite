import type { Metadata } from "next";

import { SITE_URL } from "@/lib/constants";

/**
 * URL canónica absoluta y consistente (sin barra final salvo en la raíz).
 */
export function canonicalUrl(pathname = "/"): string {
  const base = SITE_URL.replace(/\/$/, "");
  const path = pathname.startsWith("/") ? pathname : `/${pathname}`;
  if (path === "/" || path === "") return `${base}/`;
  return `${base}${path.replace(/\/$/, "")}`;
}

type PageAlternates = NonNullable<Metadata["alternates"]>;

/** Una sola URL canónica (p. ej. tienda EC sin par EN). */
export function canonicalOnly(pathname: string): PageAlternates {
  return { canonical: canonicalUrl(pathname) };
}

/**
 * Par ES/EN: `canonical` = idioma principal de la página; `languages` = ambas variantes.
 */
export function canonicalAlternatesBilingual(
  esPath: string,
  enPath: string,
  primary: "es" | "en",
): PageAlternates {
  const es = canonicalUrl(esPath);
  const en = canonicalUrl(enPath);
  return {
    canonical: primary === "es" ? es : en,
    languages: { es, en },
  };
}

/** Rutas dinámicas con slug (servicios, soluciones, partners). */
export function canonicalAlternatesForSlug(
  segment: "servicios" | "soluciones" | "partners",
  slug: string,
  primary: "es" | "en",
): PageAlternates {
  return canonicalAlternatesBilingual(
    `/${segment}/${slug}`,
    `/en/${segment}/${slug}`,
    primary,
  );
}

/** Páginas de producto MiR AMR (`/productos/[slug]`). */
export function canonicalAlternatesForProductSlug(
  slug: string,
  primary: "es" | "en",
): PageAlternates {
  return canonicalAlternatesBilingual(
    `/productos/${slug}`,
    `/en/productos/${slug}`,
    primary,
  );
}
