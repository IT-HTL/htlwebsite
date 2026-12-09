/**
 * Icono de carrito en el navbar (badge con cantidad de productos).
 * Al hacer clic guarda el catálogo actual para “Seguir explorando”.
 */

"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import { useEcQuote } from "@/contexts/ec-quote-context";
import { useLanguage } from "@/contexts/language-context";
import {
  cartHrefWithReturn,
  rememberShopBrowseFromLocation,
  resolveShopBrowseFromHref,
} from "@/lib/shop-browse-return";

export function NavbarCartLink() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const { count } = useEcQuote();
  const pathname = usePathname();
  const router = useRouter();

  const label =
    L === "es"
      ? count > 0
        ? `Carrito (${count})`
        : "Carrito"
      : count > 0
        ? `Cart (${count})`
        : "Cart";

  return (
    <Link
      href="/cuenta/carrito"
      onClick={(e) => {
        const search =
          typeof window !== "undefined"
            ? window.location.search.replace(/^\?/, "")
            : "";
        rememberShopBrowseFromLocation(pathname, search);
        const loc = search ? `${pathname}?${search}` : pathname;
        const resolved = resolveShopBrowseFromHref(loc);
        if (!resolved) return;
        e.preventDefault();
        router.push(cartHrefWithReturn(resolved.href));
      }}
      className="relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-onSurface/12 bg-onSurface/6 text-frost transition hover:border-accent/40 hover:bg-accent/10 hover:text-accent-glow"
      aria-label={label}
      title={label}
    >
      <ShoppingCart className="h-4 w-4" />
      {count > 0 ? (
        <span className="absolute -right-1 -top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-accent px-1 font-mono text-[10px] font-bold leading-none text-void">
          {count > 99 ? "99+" : count}
        </span>
      ) : null}
    </Link>
  );
}
