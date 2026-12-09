"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { useAuth } from "@/contexts/auth-context";
import type { EcQuoteLine, EcShopProduct } from "@/data/ec-shop-types";
import { getEcProductById } from "@/lib/ec-shop-utils";
import { registerTmeProducts } from "@/lib/tme-product-cache";

const STORAGE_KEY = "htl-ec-quote";

export type ResolvedQuoteLine = {
  productId: string;
  qty: number;
  product: EcShopProduct;
};

type EcQuoteContextValue = {
  lines: EcQuoteLine[];
  resolved: ResolvedQuoteLine[];
  count: number; // productos distintos (líneas), no suma de unidades
  hydrated: boolean;
  addLine: (productId: string, qty?: number) => void;
  setQty: (productId: string, qty: number) => void;
  removeLine: (productId: string) => void;
  clear: () => void;
  hasProduct: (productId: string) => boolean;
  getQty: (productId: string) => number;
};

const EcQuoteContext = createContext<EcQuoteContextValue | null>(null);

export function resolveQuoteProduct(
  line: EcQuoteLine,
): EcShopProduct | undefined {
  const live = getEcProductById(line.productId);
  if (live) return live;
  if (line.snapshot) {
    if (line.snapshot.tmeSource) {
      registerTmeProducts([line.snapshot]);
    }
    return line.snapshot;
  }
  return undefined;
}

function normalizeStoredLine(raw: unknown): EcQuoteLine | null {
  if (!raw || typeof raw !== "object") return null;
  const l = raw as EcQuoteLine;
  if (typeof l.productId !== "string" || typeof l.qty !== "number" || l.qty <= 0) {
    return null;
  }
  const product = resolveQuoteProduct({
    productId: l.productId,
    qty: l.qty,
    snapshot: l.snapshot,
  });
  if (!product) return null;
  return {
    productId: l.productId,
    qty: l.qty,
    snapshot: l.snapshot ?? product,
  };
}

function readStorage(): EcQuoteLine[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalizeStoredLine)
      .filter((l): l is EcQuoteLine => Boolean(l));
  } catch {
    return [];
  }
}

export function EcQuoteProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const [lines, setLines] = useState<EcQuoteLine[]>([]);
  const [hydrated, setHydrated] = useState(false);
  /** `undefined` = aún no hidratamos el id de sesión (evitar borrar carrito de invitado al montar). */
  const prevUserIdRef = useRef<string | null | undefined>(undefined);

  useEffect(() => {
    setLines(readStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      /* ignore */
    }
  }, [lines, hydrated]);

  const clear = useCallback(() => {
    setLines([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  /** Al cerrar sesión no debe quedar el carrito de la cuenta. */
  useEffect(() => {
    if (authLoading) return;
    const nextId = user?.id ?? null;
    const prevId = prevUserIdRef.current;
    if (prevId === undefined) {
      prevUserIdRef.current = nextId;
      return;
    }
    if (prevId !== null && nextId === null) {
      clear();
    }
    prevUserIdRef.current = nextId;
  }, [authLoading, user?.id, clear]);

  const addLine = useCallback((productId: string, qty?: number) => {
    const product = getEcProductById(productId);
    if (!product) return;
    const addQty = Math.max(qty ?? product.minQty, product.minQty);
    setLines((prev) => {
      const idx = prev.findIndex((l) => l.productId === productId);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = {
          productId,
          qty: next[idx].qty + addQty,
          snapshot: product,
        };
        return next;
      }
      return [...prev, { productId, qty: addQty, snapshot: product }];
    });
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setLines((prev) =>
      prev.map((l) => {
        if (l.productId !== productId) return l;
        const product = resolveQuoteProduct(l);
        if (!product) return l;
        const safe = Math.max(
          product.minQty,
          Math.floor(qty) || product.minQty,
        );
        return { ...l, qty: safe, snapshot: product };
      }),
    );
  }, []);

  const removeLine = useCallback((productId: string) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId));
  }, []);

  const hasProduct = useCallback(
    (productId: string) => lines.some((l) => l.productId === productId),
    [lines],
  );

  const getQty = useCallback(
    (productId: string) =>
      lines.find((l) => l.productId === productId)?.qty ?? 0,
    [lines],
  );

  const resolved = useMemo(() => {
    return lines
      .map((l) => {
        const product = resolveQuoteProduct(l);
        return product
          ? { productId: l.productId, qty: l.qty, product }
          : null;
      })
      .filter((x): x is ResolvedQuoteLine => Boolean(x));
  }, [lines]);

  /** Productos distintos en el carrito (no suma de unidades). */
  const count = useMemo(() => resolved.length, [resolved]);

  const value = useMemo(
    () => ({
      lines,
      resolved,
      count,
      hydrated,
      addLine,
      setQty,
      removeLine,
      clear,
      hasProduct,
      getQty,
    }),
    [
      lines,
      resolved,
      count,
      hydrated,
      addLine,
      setQty,
      removeLine,
      clear,
      hasProduct,
      getQty,
    ],
  );

  return (
    <EcQuoteContext.Provider value={value}>{children}</EcQuoteContext.Provider>
  );
}

export function useEcQuote() {
  const ctx = useContext(EcQuoteContext);
  if (!ctx) {
    throw new Error("useEcQuote must be used within EcQuoteProvider");
  }
  return ctx;
}
