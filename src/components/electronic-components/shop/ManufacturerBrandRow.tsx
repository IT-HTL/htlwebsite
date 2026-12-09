"use client";

import Link from "next/link";

import { BrandLogoThumb } from "@/components/electronic-components/shop/BrandLogoThumb";
import { useLanguage } from "@/contexts/language-context";
import type { Locale } from "@/data/navigation";
import { resolveShopBrandLanding } from "@/data/shop-brand-landings";

type Props = {
  brand: string;
  size?: "sm" | "md";
  /** Si true, muestra el enlace a la landing del fabricante/marca cuando exista. */
  showProductsLink?: boolean;
  className?: string;
};

/**
 * Logo + nombre de marca, con acceso opcional a la landing del fabricante
 * (TME) o de la marca partner (UR / MiR). Pensado para usarse fuera de un
 * `<button>` de la card (evita anidar enlaces).
 */
export function ManufacturerBrandRow({
  brand,
  size = "sm",
  showProductsLink = true,
  className = "",
}: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const brandLanding = showProductsLink
    ? resolveShopBrandLanding(brand, L)
    : undefined;

  return (
    <div className={`flex items-start gap-2.5 ${className}`}>
      <BrandLogoThumb brand={brand} size={size} />
      <div className="min-w-0">
        <p
          className={`font-mono font-medium uppercase tracking-wider text-accent-glow/90 ${
            size === "md"
              ? "text-[10px] font-semibold tracking-[0.2em] text-accent-glow"
              : "text-[10px]"
          }`}
        >
          {brand}
        </p>
        {brandLanding && (
          <Link
            href={brandLanding.href}
            className="mt-0.5 line-clamp-2 block text-[11px] font-semibold leading-snug text-accent-glow underline-offset-2 transition hover:underline"
            onClick={(e) => e.stopPropagation()}
          >
            {brandLanding.label[L]}
          </Link>
        )}
      </div>
    </div>
  );
}
