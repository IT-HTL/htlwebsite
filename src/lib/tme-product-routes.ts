/**
 * Rutas y resolución de búsqueda TME (navbar → manufacturer / ficha MPN).
 */

import {
  getAllTmeManufacturerPages,
  tmeManufacturerHref,
  type TmeManufacturerPageContent,
} from "@/data/tme-manufacturers";

export const TME_PRODUCT_BASE_PATH =
  "/electronic-components/tme/producto" as const;

function normalizeKey(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/** Href canónico de ficha de producto TME por símbolo/MPN. */
export function tmeProductHref(symbol: string): string {
  const trimmed = symbol.trim();
  return `${TME_PRODUCT_BASE_PATH}/${encodeURIComponent(trimmed)}`;
}

/** Decodifica el segmento dinámico de la ruta de producto. */
export function decodeTmeProductSymbolParam(param: string): string {
  try {
    return decodeURIComponent(param).trim();
  } catch {
    return param.trim();
  }
}

/**
 * Match exacto de manufacturer (slug, nombre, aliases).
 * Usado por el navbar al pulsar Enter o sugerir destino.
 */
export function resolveTmeManufacturerPageByQuery(
  query: string,
): TmeManufacturerPageContent | undefined {
  const key = normalizeKey(query);
  if (!key) return undefined;

  return getAllTmeManufacturerPages().find((page) => {
    if (normalizeKey(page.slug) === key) return true;
    if (normalizeKey(page.displayName) === key) return true;
    if (normalizeKey(page.tmeSearchName) === key) return true;
    return page.brandAliases.some((alias) => normalizeKey(alias) === key);
  });
}

const MPN_TOKEN = /^[A-Za-z0-9][A-Za-z0-9._+\-/]*$/;

/**
 * Heurística: parece un MPN/símbolo TME (no una frase de navegación).
 * Acepta códigos de fabricante con espacios, p. ej. `GKS-075 297 064 A 2000 C`.
 */
export function looksLikeTmeMpn(query: string): boolean {
  const t = query.trim();
  if (t.length < 2 || t.length > 96) return false;
  if (resolveTmeManufacturerPageByQuery(t)) return false;

  const words = t.split(/\s+/).filter(Boolean);
  if (words.length > 10) return false;

  // MPN partido en varios tokens (número de pieza del fabricante).
  if (words.length > 3) {
    if (!/\d/.test(t)) return false;
    return words.every((word) => {
      if (!MPN_TOKEN.test(word)) return false;
      const lettersOnly = /^[A-Za-z]+$/.test(word);
      return !lettersOnly || word.length <= 6;
    });
  }

  // Códigos con dígitos (1N4148, 02043.0-10, LM358N, …)
  if (/\d/.test(t)) return true;

  // Token corto alfanumérico tipo símbolo
  if (words.length === 1 && MPN_TOKEN.test(t) && t.length <= 40) {
    return true;
  }

  return false;
}

/**
 * Destino preferido al confirmar búsqueda desde el navbar.
 * 1) Manufacturer exacto → landing fabricante
 * 2) Parece MPN y no hay match fuerte HTL → ficha TME
 * 3) null → SiteSearch usa el hit del índice (UR/MiR/tienda/…)
 */
export function resolveNavbarTmeDestination(
  query: string,
  options?: { hasStrongSiteMatch?: boolean },
): { href: string; kind: "manufacturer" | "product" } | null {
  const trimmed = query.trim();
  if (!trimmed) return null;

  const manufacturer = resolveTmeManufacturerPageByQuery(trimmed);
  if (manufacturer) {
    return {
      href: tmeManufacturerHref(manufacturer.slug),
      kind: "manufacturer",
    };
  }

  if (options?.hasStrongSiteMatch) return null;

  if (looksLikeTmeMpn(trimmed)) {
    return { href: tmeProductHref(trimmed), kind: "product" };
  }

  return null;
}
