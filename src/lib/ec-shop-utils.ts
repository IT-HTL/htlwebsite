import { ecShopCatalog } from "@/data/ec-shop-catalog";
import type {
  EcMirMcFamily,
  EcMirProductKind,
  EcShopCategoryId,
  EcShopLineFilter,
  EcShopProduct,
  EcStockStatus,
} from "@/data/ec-shop-types";
import type { EcShopSpec } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import { CONTACT_EMAIL } from "@/lib/constants";
import { getTmeCachedProduct } from "@/lib/tme-product-cache";

const BILINGUAL_SPEC_SEP = " · ";

const SUPERSCRIPT_DIGITS: Record<string, string> = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "+": "⁺",
  "-": "⁻",
};

const SUBSCRIPT_DIGITS: Record<string, string> = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
  "+": "₊",
  "-": "₋",
};

function mapIndexedChars(
  text: string,
  map: Record<string, string>,
): string {
  return [...text].map((ch) => map[ch] ?? ch).join("");
}

/**
 * TME a veces envía HTML en parámetros (`mm<sup>2</sup>`).
 * Lo convierte a texto plano seguro para UI (sin tags visibles).
 */
export function formatTmeRichText(raw: string): string {
  return raw
    .replace(/<sup>([\s\S]*?)<\/sup>/gi, (_, inner: string) =>
      mapIndexedChars(String(inner).replace(/<[^>]+>/g, ""), SUPERSCRIPT_DIGITS),
    )
    .replace(/<sub>([\s\S]*?)<\/sub>/gi, (_, inner: string) =>
      mapIndexedChars(String(inner).replace(/<[^>]+>/g, ""), SUBSCRIPT_DIGITS),
    )
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<\/?[^>]+>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/** Texto de spec en el idioma activo (soporta `value` por locale o legacy `es · en`). */
export function localizedSpecValue(
  value: EcShopSpec["value"],
  locale: Locale,
): string {
  const raw =
    typeof value !== "string"
      ? value[locale]
      : (() => {
          const parts = value.split(BILINGUAL_SPEC_SEP);
          if (parts.length === 2) {
            return locale === "es" ? parts[0].trim() : parts[1].trim();
          }
          return value;
        })();
  return formatTmeRichText(raw);
}

/** Clave estable para listas React de filas de especificación. */
export function ecSpecRowKey(spec: EcShopSpec, index: number): string {
  const label = `${spec.label.es}|${spec.label.en}`;
  const value =
    typeof spec.value === "string"
      ? spec.value
      : `${spec.value.es}|${spec.value.en}`;
  return `${label}::${value}::${index}`;
}

export type EcShopSort = "relevance" | "brand" | "lead";

export type EcMirSubFilter = "all" | EcMirProductKind;
export type EcMirMcCategoryFilter = "all" | EcMirMcFamily;

export type EcShopFilters = {
  q: string;
  line: EcShopLineFilter;
  category: EcShopCategoryId | "all";
  brand: string | "all";
  stock: EcStockStatus | "all";
  sort: EcShopSort;
  /** Solo aplica con línea MiR. */
  mirSub: EcMirSubFilter;
  /** Solo aplica con mirSub === mc. */
  mirMcCategory: EcMirMcCategoryFilter;
};

export const defaultShopFilters: EcShopFilters = {
  q: "",
  line: "all",
  category: "all",
  brand: "all",
  stock: "all",
  sort: "relevance",
  mirSub: "all",
  mirMcCategory: "all",
};

function scoreProduct(product: EcShopProduct, q: string): number {
  if (!q.trim()) return 1;
  const needle = q.trim().toLowerCase();
  const hay = [
    product.sku,
    product.mpn,
    product.brand,
    product.name.es,
    product.name.en,
    product.summary.es,
    product.summary.en,
    ...product.tags,
    product.urSeries ?? "",
    product.mirLine ? "mir" : "",
  ]
    .join(" ")
    .toLowerCase();
  if (hay === needle) return 100;
  if (product.mpn.toLowerCase() === needle || product.sku.toLowerCase() === needle)
    return 90;
  if (hay.includes(needle)) return 50 + needle.length;
  return 0;
}

export function filterEcShopProducts(
  filters: EcShopFilters,
): EcShopProduct[] {
  let list = [...ecShopCatalog];

  if (filters.line === "components") {
    list = list.filter((p) => !p.urSeries && !p.mirLine);
  } else if (filters.line === "e-series") {
    list = list.filter((p) => p.urSeries === "e-series");
  } else if (filters.line === "ur-series") {
    list = list.filter((p) => p.urSeries === "ur-series");
  } else if (filters.line === "g-series") {
    list = list.filter((p) => p.urSeries === "g-series");
  } else if (filters.line === "mir") {
    list = list.filter((p) => p.mirLine);
    if (filters.mirSub !== "all") {
      list = list.filter((p) => p.mirKind === filters.mirSub);
    }
    if (filters.mirSub === "mc" && filters.mirMcCategory !== "all") {
      list = list.filter((p) => p.mirMcFamily === filters.mirMcCategory);
    }
  }

  if (filters.category !== "all") {
    list = list.filter((p) => p.category === filters.category);
  }
  if (filters.brand !== "all") {
    list = list.filter((p) => p.brand === filters.brand);
  }
  if (filters.stock !== "all") {
    list = list.filter((p) => p.stock === filters.stock);
  }

  const q = filters.q.trim();
  if (q) {
    list = list
      .map((p) => ({ p, score: scoreProduct(p, q) }))
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((x) => x.p);
  } else if (filters.sort === "brand") {
    list.sort((a, b) => a.brand.localeCompare(b.brand));
  } else if (filters.sort === "lead") {
    list.sort((a, b) => {
      const la = a.leadTimeDays ?? 999;
      const lb = b.leadTimeDays ?? 999;
      return la - lb;
    });
  }

  if (q && filters.sort === "brand") {
    list.sort((a, b) => a.brand.localeCompare(b.brand));
  }
  if (q && filters.sort === "lead") {
    list.sort((a, b) => {
      const la = a.leadTimeDays ?? 999;
      const lb = b.leadTimeDays ?? 999;
      return la - lb;
    });
  }

  return list;
}

export function getEcProductById(id: string): EcShopProduct | undefined {
  return ecShopCatalog.find((p) => p.id === id) ?? getTmeCachedProduct(id);
}

export function buildSingleProductQuoteMailto(
  product: EcShopProduct,
  locale: Locale,
  options?: {
    qty?: number;
    variantNote?: string;
    discounts?: { label: string; percent: number }[];
  },
): string {
  return buildQuoteMailto(
    [{ product, qty: options?.qty ?? 1 }],
    locale,
    options?.variantNote,
    options?.discounts,
  );
}

export function buildQuoteMailto(
  lines: { product: EcShopProduct; qty: number }[],
  locale: Locale,
  variantNote?: string,
  discounts?: { label: string; percent: number }[],
): string {
  const intro =
    locale === "es"
      ? "Hola HTL, solicito cotización de las siguientes partidas:\n\n"
      : "Hello HTL, please quote the following line items:\n\n";
  const body = lines
    .map((l, i) => {
      const line = `${i + 1}. ${l.product.brand} · ${l.product.mpn} (${l.product.sku})\n   ${l.product.name[locale]} — ${l.qty} ${l.product.unit[locale]}`;
      return variantNote && lines.length === 1
        ? `${line}\n   ${variantNote}`
        : line;
    })
    .join("\n\n");

  let discountBlock = "";
  if (discounts && discounts.length > 0) {
    discountBlock =
      locale === "es"
        ? `\n\n---\nDescuento(s) activo(s) en esta cotización:\n${discounts
            .map((d) => `• ${d.label}: ${d.percent}%`)
            .join("\n")}\nPor favor apliquen estos porcentajes al elaborar la cotización.`
        : `\n\n---\nActive discount(s) for this quote:\n${discounts
            .map((d) => `• ${d.label}: ${d.percent}%`)
            .join("\n")}\nPlease apply these percentages when preparing the quote.`;
  }

  const footer =
    locale === "es"
      ? "\n\n— Enviado desde HTL Marketplace"
      : "\n\n— Sent from HTL Marketplace";
  const subject =
    locale === "es"
      ? "Solicitud de cotización — HTL Marketplace"
      : "Quote request — HTL Marketplace";
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(intro + body + discountBlock + footer)}`;
}
