/**
 * Toasts flotantes al añadir al carrito o a favoritos.
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Heart, Package, ShoppingCart, X } from "lucide-react";
import Image from "next/image";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useLanguage } from "@/contexts/language-context";

export type ProductActionToastKind = "cart" | "wishlist";

type ToastItem = {
  id: number;
  kind: ProductActionToastKind;
  productName: string;
  imageSrc?: string;
  qty?: number;
  unit?: string;
};

type PushToastInput = {
  kind: ProductActionToastKind;
  productName: string;
  imageSrc?: string;
  qty?: number;
  unit?: string;
};

type ProductActionToastContextValue = {
  pushToast: (input: PushToastInput) => void;
};

const ProductActionToastContext =
  createContext<ProductActionToastContextValue | null>(null);

const TOAST_MS = 4200;

export function ProductActionToastProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const seq = useRef(0);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (input: PushToastInput) => {
      const id = ++seq.current;
      setToasts((prev) => {
        const next = [...prev, { id, ...input }];
        return next.slice(-3);
      });
      window.setTimeout(() => dismiss(id), TOAST_MS);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  return (
    <ProductActionToastContext.Provider value={value}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[190] flex flex-col items-center gap-2 px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:items-end sm:px-0 sm:pb-0"
        aria-live="polite"
      >
        <AnimatePresence initial={false}>
          {toasts.map((toast) => {
            const isCart = toast.kind === "cart";
            const label = isCart
              ? L === "es"
                ? "Añadido al carrito"
                : "Added to cart"
              : L === "es"
                ? "Añadido a favoritos"
                : "Added to favorites";
            const qtyLabel =
              isCart && toast.qty != null && toast.qty > 0
                ? L === "es"
                  ? `${toast.qty} ${toast.unit ?? "und"}`
                  : `${toast.qty} ${toast.unit ?? "pcs"}`
                : null;
            const imageIsRemote = Boolean(toast.imageSrc?.startsWith("http"));

            return (
              <motion.div
                key={toast.id}
                role="status"
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 16, scale: 0.96 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 10, scale: 0.98 }
                }
                transition={{ duration: reduceMotion ? 0.12 : 0.28 }}
                className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-onSurface/12 bg-graphite/95 px-3.5 py-3 shadow-glass backdrop-blur-xl sm:w-[24rem]"
              >
                {isCart ? (
                  <span className="relative mt-0.5 h-12 w-12 shrink-0 overflow-hidden rounded-xl border border-onSurface/12 bg-onSurface/[0.04]">
                    {toast.imageSrc ? (
                      <Image
                        src={toast.imageSrc}
                        alt=""
                        fill
                        unoptimized={imageIsRemote}
                        className="object-contain p-1"
                        sizes="48px"
                      />
                    ) : (
                      <span className="flex h-full items-center justify-center text-accent-glow">
                        <Package className="h-5 w-5" strokeWidth={1.35} />
                      </span>
                    )}
                  </span>
                ) : (
                  <span
                    className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-ember/35 bg-ember/15 text-ember"
                    aria-hidden
                  >
                    <Heart className="h-4 w-4 fill-current" />
                  </span>
                )}
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-steel">
                    {label}
                  </p>
                  <p className="mt-0.5 line-clamp-2 font-display text-sm font-semibold leading-snug text-heading">
                    {toast.productName}
                  </p>
                  {qtyLabel ? (
                    <p className="mt-1 inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-accent-glow">
                      <ShoppingCart className="h-3 w-3" aria-hidden />
                      {qtyLabel}
                    </p>
                  ) : null}
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  className="rounded-lg p-1 text-steel transition hover:bg-onSurface/8 hover:text-frost"
                  aria-label={L === "es" ? "Cerrar" : "Dismiss"}
                >
                  <X className="h-4 w-4" />
                </button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ProductActionToastContext.Provider>
  );
}

export function useProductActionToast() {
  const ctx = useContext(ProductActionToastContext);
  if (!ctx) {
    throw new Error(
      "useProductActionToast must be used within ProductActionToastProvider",
    );
  }
  return ctx;
}
