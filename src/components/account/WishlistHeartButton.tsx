/**
 * Ícono de favoritos (corazón) para tarjetas de producto HTL y TME.
 */

"use client";

import { Heart } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuth } from "@/contexts/auth-context";
import { useProductActionToast } from "@/contexts/product-action-toast-context";
import { toggleWishlistItem } from "@/lib/account-service";
import { createClient } from "@/lib/supabase/client";
import type { ProductSource } from "@/types/user-management";
import { cx } from "@/components/account/account-styles";

export type WishlistHeartProduct = {
  source: ProductSource;
  productId: string;
  name: string;
  sku?: string | null;
  brand?: string | null;
  image?: string | null;
  mpn?: string | null;
  url?: string | null;
};

type Props = {
  product: WishlistHeartProduct;
  className?: string;
  size?: "sm" | "md";
};

export function WishlistHeartButton({ product, className, size = "md" }: Props) {
  const { user, isInWishlist, refreshWishlist, configured } = useAuth();
  const { pushToast } = useProductActionToast();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const active = user ? isInWishlist(product.source, product.productId) : false;

  async function onToggle(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (!configured) return;
    if (!user) {
      router.push("/cuenta/login");
      return;
    }
    const supabase = createClient();
    if (!supabase) return;
    setBusy(true);
    try {
      const result = await toggleWishlistItem(supabase, user.id, {
        product_source: product.source,
        product_id: product.productId,
        product_sku: product.sku ?? null,
        product_name: product.name,
        product_brand: product.brand ?? null,
        product_image: product.image ?? null,
        product_mpn: product.mpn ?? null,
        product_url: product.url ?? null,
      });
      await refreshWishlist();
      if (result.added) {
        pushToast({ kind: "wishlist", productName: product.name });
      }
    } finally {
      setBusy(false);
    }
  }

  const dim = size === "sm" ? "h-8 w-8" : "h-9 w-9";
  const icon = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";

  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={busy}
      aria-pressed={active}
      aria-label={active ? "Quitar de favoritos" : "Añadir a favoritos"}
      className={cx(
        "inline-flex items-center justify-center rounded-full border transition",
        dim,
        active
          ? "border-accent/50 bg-accent/20 text-accent-glow"
          : "border-onSurface/15 bg-void/70 text-frost/80 backdrop-blur-sm hover:border-accent/40 hover:text-accent-glow",
        className,
      )}
    >
      <Heart className={cx(icon, active && "fill-current")} />
    </button>
  );
}
