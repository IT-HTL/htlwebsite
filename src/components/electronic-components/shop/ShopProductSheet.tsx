"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";

import { ManufacturerBrandRow } from "@/components/electronic-components/shop/ManufacturerBrandRow";
import { ShopProductActions } from "@/components/electronic-components/shop/ShopProductActions";
import { WishlistHeartButton } from "@/components/account/WishlistHeartButton";
import { useLanguage } from "@/contexts/language-context";
import { ecShopCopy, ecShopUrSeriesLabels } from "@/data/ec-shop-content";
import type { EcShopProduct, EcShopSpecSection } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import {
  getTmeStatusDescription,
  tmeStockTypeLabels,
} from "@/data/tme-product-status";
import { tmeShopCopy } from "@/data/tme-shop-content";
import { TmeImportLeadNote } from "@/components/electronic-components/shop/TmeImportLeadNote";
import { ecSpecRowKey, localizedSpecValue } from "@/lib/ec-shop-utils";
import { formatTmeUnitPrice } from "@/lib/tme-mapper";

type Props = {
  product: EcShopProduct | null;
  onClose: () => void;
  /** Ocultar CTA de landing de marca cuando ya estás en esa landing. */
  showBrandLandingLink?: boolean;
  /** Solo “Agregar a lista” (flujos TME). */
  hideQuote?: boolean;
  addLabel?: string;
};

export function ShopProductSheet({
  product,
  onClose,
  showBrandLandingLink = true,
  hideQuote = false,
  addLabel,
}: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();
  const [esdVariant, setEsdVariant] = useState(false);

  useEffect(() => {
    if (!product) return;
    setEsdVariant(false);
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [product, onClose]);

  const showEsdToggle = Boolean(product?.imageEsdSrc);
  const imageIsRemote = Boolean(
    (product?.imageSrc?.startsWith("http") ||
      product?.imageEsdSrc?.startsWith("http")) ??
      false,
  );
  const esdVariantNote =
    product && esdVariant
      ? L === "es"
        ? "Variante: ESD"
        : "Variant: ESD"
      : undefined;
  const imageSrc =
    product && esdVariant && product.imageEsdSrc
      ? product.imageEsdSrc
      : product?.imageSrc;

  return (
    <AnimatePresence>
      {product && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/75 backdrop-blur-md"
            aria-label={ecShopCopy.close[L]}
            onClick={onClose}
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="shop-product-title"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 40, scale: 0.98 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.98 }
            }
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-3 max-h-[min(92vh,720px)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto rounded-t-2xl border border-onSurface/10 bg-graphite shadow-2xl sm:mx-0 sm:w-full sm:max-w-xl sm:rounded-2xl"
          >
            {imageSrc && (
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-t-2xl border-b border-onSurface/10 bg-gradient-to-b from-night/90 to-void/50 sm:rounded-t-2xl">
                <Image
                  src={imageSrc}
                  alt=""
                  fill
                  unoptimized={imageIsRemote}
                  className="object-contain p-6"
                  sizes="512px"
                  priority
                />
              </div>
            )}

            <div className="p-6 sm:p-8">
              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 z-10 rounded-lg border border-onSurface/10 bg-void/70 p-2 text-steel backdrop-blur-sm hover:text-frost"
                aria-label={ecShopCopy.close[L]}
              >
                <X className="h-5 w-5" />
              </button>
              <WishlistHeartButton
                className="absolute right-16 top-4 z-10"
                product={{
                  source: product.tmeSource ? "tme" : "htl",
                  productId: product.id,
                  name: product.name[L],
                  sku: product.sku,
                  brand: product.brand,
                  image: product.imageSrc,
                  mpn: product.mpn,
                }}
              />

              {showEsdToggle && (
                <div
                  className="mb-4 inline-flex rounded-full border border-onSurface/12 bg-onSurface/4 p-0.5"
                  role="group"
                  aria-label={
                    L === "es" ? "Variante del producto" : "Product variant"
                  }
                >
                  <button
                    type="button"
                    onClick={() => setEsdVariant(false)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      !esdVariant
                        ? "bg-accent/20 text-accent-glow"
                        : "text-steel hover:text-frost"
                    }`}
                  >
                    {ecShopCopy.variantStandard[L]}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEsdVariant(true)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      esdVariant
                        ? "bg-accent/20 text-accent-glow"
                        : "text-steel hover:text-frost"
                    }`}
                  >
                    {ecShopCopy.variantEsd[L]}
                  </button>
                </div>
              )}

              <div className="pr-12">
                <ManufacturerBrandRow
                  brand={product.brand}
                  size="md"
                  showProductsLink={showBrandLandingLink}
                />
              </div>
              <h2
                id="shop-product-title"
                className="mt-2 break-words pr-12 font-display text-xl font-semibold text-heading sm:pr-14 sm:text-2xl"
              >
                {product.name[L]}
                {esdVariant ? " · ESD" : ""}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-steel">
                {product.summary[L]}
              </p>

              {product.tmeSource && (
                <div className="mt-4 rounded-xl border border-accent/25 bg-accent/[0.06] px-4 py-3">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                    {tmeShopCopy.priceLabel[L]}
                  </p>
                  {product.tmeUnitPrice != null && product.tmeCurrency ? (
                    <>
                      <p className="mt-1 font-display text-xl font-semibold text-heading">
                        {formatTmeUnitPrice(
                          product.tmeUnitPrice,
                          product.tmeCurrency,
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-steel">
                        {tmeShopCopy.pricePerUnit[L]}
                        {" · "}
                        {tmeShopCopy.priceForQty[L](
                          product.tmePriceBreakAmount ?? 1,
                        )}
                      </p>
                    </>
                  ) : (
                    <p className="mt-1 text-sm text-steel">
                      {tmeShopCopy.priceUnavailable[L]}
                    </p>
                  )}

                  {(product.tmePriceTiers?.length ?? 0) > 1 && (
                    <div className="mt-3 border-t border-accent/15 pt-3">
                      <p className="font-mono text-[9px] font-semibold uppercase tracking-wider text-steel/80">
                        {tmeShopCopy.priceTiersLabel[L]}
                      </p>
                      <div className="mt-2 max-h-36 overflow-y-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="text-[10px] uppercase tracking-wider text-steel/70">
                              <th className="pb-1 font-medium">
                                {tmeShopCopy.priceTierQty[L]}
                              </th>
                              <th className="pb-1 font-medium">
                                {tmeShopCopy.priceTierUnit[L]}
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {product.tmePriceTiers!.map((tier) => (
                              <tr
                                key={tier.amount}
                                className={
                                  tier.amount ===
                                  (product.tmePriceBreakAmount ?? 1)
                                    ? "text-heading"
                                    : "text-steel"
                                }
                              >
                                <td className="py-0.5 font-mono">
                                  {tier.amount.toLocaleString(
                                    L === "es" ? "es-MX" : "en-US",
                                  )}
                                  +
                                </td>
                                <td className="py-0.5 font-mono">
                                  {formatTmeUnitPrice(
                                    tier.price,
                                    product.tmeCurrency!,
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  <TmeImportLeadNote
                    className="mt-3 w-full"
                    stockQuantity={product.stockQuantity}
                  />
                </div>
              )}

              <div className="mt-5 flex flex-wrap gap-2">
                <span className="rounded-full border border-accent/30 bg-accent/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-accent-glow">
                  {ecShopCopy.importBadge[L]}
                </span>
                {product.urSeries && (
                  <span className="rounded-full border border-accent/35 bg-accent/5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-accent-glow">
                    {ecShopUrSeriesLabels[product.urSeries][L]}
                  </span>
                )}
                {product.mirLine && (
                  <span className="rounded-full border border-accent/35 bg-accent/5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-accent-glow">
                    MiR
                  </span>
                )}
              </div>

              <div className="mt-6 rounded-xl border border-success/25 bg-success/[0.06] p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-success">
                  {ecShopCopy.stockSection[L]}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide ${
                      product.stock === "in_stock"
                        ? "border-success/40 bg-success/15 text-success"
                        : product.stock === "low_stock"
                          ? "border-ember/40 bg-ember/15 text-ember"
                          : "border-accent/30 bg-accent/10 text-accent-glow"
                    }`}
                  >
                    {ecShopCopy.stock[product.stock][L]}
                  </span>
                  {product.tmeSource && product.tmeStockType && (
                    <span className="rounded-full border border-onSurface/15 bg-onSurface/5 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wide text-frost">
                      {tmeStockTypeLabels[product.tmeStockType][L]}
                    </span>
                  )}
                  {product.tmeSource && (
                    <span className="font-mono text-[10px] uppercase tracking-wider text-steel">
                      {ecShopCopy.stockLiveHint[L]}
                    </span>
                  )}
                </div>
                <p className="mt-3 font-display text-lg font-semibold text-heading">
                  {product.stockQuantity != null
                    ? ecShopCopy.stockUnits[L](product.stockQuantity)
                    : ecShopCopy.stockUnknownQty[L]}
                </p>
                {product.leadTimeDays != null && (
                  <p className="mt-1.5 text-xs text-steel">
                    {ecShopCopy.leadDays[L](product.leadTimeDays)}
                  </p>
                )}
              </div>

              {product.tmeSource && (product.tmeStatuses?.length ?? 0) > 0 && (
                <div className="mt-4 rounded-xl border border-onSurface/10 bg-onSurface/3 p-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                    {tmeShopCopy.productStatusLabel[L]}
                  </p>
                  <ul className="mt-2.5 space-y-2">
                    {product.tmeStatuses!.map((code) => (
                      <li
                        key={code}
                        className="text-sm leading-snug text-steel"
                      >
                        {getTmeStatusDescription(code, L)}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <dl className="mt-4 space-y-3 rounded-xl border border-onSurface/10 bg-onSurface/3 p-4">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                  {ecShopCopy.specs[L]}
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-steel">
                      {product.urSeries || product.mirLine
                        ? locale === "es"
                          ? "Modelo"
                          : "Model"
                        : "MPN"}
                    </dt>
                    <dd className="break-all font-mono text-sm text-frost">
                      {product.mpn}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[10px] uppercase tracking-wider text-steel">
                      SKU
                    </dt>
                    <dd className="break-all font-mono text-sm text-frost">
                      {product.sku}
                      {esdVariant ? "-ESD" : ""}
                    </dd>
                  </div>
                  {product.specs.map((s, i) => (
                    <div key={ecSpecRowKey(s, i)}>
                      <dt className="text-[10px] uppercase tracking-wider text-steel">
                        {s.label[L]}
                      </dt>
                      <dd className="text-sm text-frost">
                        {localizedSpecValue(s.value, L)}
                      </dd>
                    </div>
                  ))}
                </div>
              </dl>

              {product.specSections?.map((section) => (
                <CollapsibleSpecSection
                  key={section.id}
                  section={section}
                  locale={L}
                />
              ))}

              {product.applications && product.applications[L].length > 0 && (
                <div className="mt-6 rounded-xl border border-onSurface/10 bg-onSurface/3 p-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                    {ecShopCopy.applications[L]}
                  </p>
                  <ul className="mt-3 grid gap-1.5 sm:grid-cols-2">
                    {product.applications[L].map((item) => (
                      <li key={item} className="text-sm text-steel">
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {product.advantages && product.advantages[L].length > 0 && (
                <div className="mt-4 rounded-xl border border-accent/20 bg-accent/[0.06] p-4">
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
                    {ecShopCopy.advantages[L]}
                  </p>
                  <ul className="mt-3 space-y-2">
                    {product.advantages[L].map((item) => (
                      <li
                        key={item}
                        className="text-sm leading-relaxed text-frost"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <ShopProductActions
                product={product}
                size="sheet"
                variantNote={esdVariantNote}
                hideQuote={hideQuote}
                addLabel={addLabel}
                className="mt-6"
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function CollapsibleSpecSection({
  section,
  locale,
}: {
  section: EcShopSpecSection;
  locale: Locale;
}) {
  const [open, setOpen] = useState(!section.defaultCollapsed);

  return (
    <div className="mt-4 overflow-hidden rounded-xl border border-onSurface/10 bg-onSurface/3">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent-glow">
          {section.title[locale]}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-steel transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <dl className="grid gap-2 border-t border-onSurface/8 px-4 pb-4 pt-2 sm:grid-cols-2">
          {section.specs.map((s, i) => (
            <div key={ecSpecRowKey(s, i)}>
              <dt className="text-[10px] uppercase tracking-wider text-steel">
                {s.label[locale]}
              </dt>
              <dd className="text-sm text-frost">
                {localizedSpecValue(s.value, locale)}
              </dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}
