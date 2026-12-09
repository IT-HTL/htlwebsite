/**
 * Persiste el catálogo/landing actual para “Seguir explorando” en el carrito.
 */

"use client";

import { useEffect } from "react";

import {
  rememberShopBrowse,
  type ShopBrowseKind,
} from "@/lib/shop-browse-return";

export function useRememberShopBrowse(opts: {
  href: string;
  kind: ShopBrowseKind;
  labelEs: string;
  labelEn: string;
  /** Si es false, no escribe (p. ej. aún hidratando). */
  enabled?: boolean;
}) {
  const { href, kind, labelEs, labelEn, enabled = true } = opts;

  useEffect(() => {
    if (!enabled || !href) return;
    rememberShopBrowse({ href, kind, labelEs, labelEn });
  }, [enabled, href, kind, labelEs, labelEn]);
}
