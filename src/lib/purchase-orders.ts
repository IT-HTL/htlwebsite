/**
 * Órdenes de compra originadas en el carrito.
 * El borrador vive en este navegador hasta que el cliente inicia sesión
 * y lo reclama. No contiene secretos; las líneas se sanean al leer.
 */

import type { EcShopProduct } from "@/data/ec-shop-types";

export type PurchaseOrderStatus = "draft" | "quoted";

export type PurchaseOrder = {
  id: string;
  createdAt: string;
  status: PurchaseOrderStatus;
  lines: Array<{ qty: number; product: EcShopProduct }>;
  quotedAt?: string;
};

const PENDING_KEY = "htl-po-pending";
const AWAIT_FISCAL_KEY = "htl-po-await";
const GUIDE_PREFIX = "htl-po-guided:";
const MAX_ORDERS = 20;
const MAX_LINES = 40;

function ordersKey(userId: string) {
  return `htl-po:${userId}`;
}

function clip(value: unknown, max: number): string {
  return String(value ?? "").trim().slice(0, max);
}

function sanitizeProduct(raw: unknown): EcShopProduct | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as EcShopProduct;
  const mpn = clip(p.mpn, 120);
  const nameEs = clip(p.name?.es, 240);
  const nameEn = clip(p.name?.en, 240) || nameEs;
  if (!mpn || !nameEs || !p.id) return null;
  return {
    ...p,
    id: clip(p.id, 160),
    sku: clip(p.sku, 120),
    mpn,
    brand: clip(p.brand, 120),
    name: { es: nameEs, en: nameEn },
    summary: {
      es: clip(p.summary?.es, 400),
      en: clip(p.summary?.en, 400),
    },
    imageSrc: clip(p.imageSrc, 2000) || undefined,
    stockQuantity:
      typeof p.stockQuantity === "number" && Number.isFinite(p.stockQuantity)
        ? Math.max(0, Math.floor(p.stockQuantity))
        : null,
  };
}

function sanitizeOrder(raw: unknown): PurchaseOrder | null {
  if (!raw || typeof raw !== "object") return null;
  const row = raw as PurchaseOrder;
  const id = clip(row.id, 80);
  if (!id || !Array.isArray(row.lines) || row.lines.length === 0) return null;
  const lines = row.lines
    .slice(0, MAX_LINES)
    .map((line) => {
      const qty = Math.max(1, Math.min(99999, Math.floor(Number(line?.qty) || 0)));
      const product = sanitizeProduct(line?.product);
      if (!product || qty < 1) return null;
      return { qty, product };
    })
    .filter((line): line is { qty: number; product: EcShopProduct } => Boolean(line));
  if (lines.length === 0) return null;
  return {
    id,
    createdAt: clip(row.createdAt, 40) || new Date().toISOString(),
    status: row.status === "quoted" ? "quoted" : "draft",
    lines,
    quotedAt: row.quotedAt ? clip(row.quotedAt, 40) : undefined,
  };
}

function readList(key: string): PurchaseOrder[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(sanitizeOrder)
      .filter((order): order is PurchaseOrder => Boolean(order))
      .slice(0, MAX_ORDERS);
  } catch {
    return [];
  }
}

function writeList(key: string, orders: PurchaseOrder[]) {
  localStorage.setItem(key, JSON.stringify(orders.slice(0, MAX_ORDERS)));
}

export function stagePendingPurchaseOrder(
  lines: Array<{ qty: number; product: EcShopProduct }>,
): PurchaseOrder | null {
  const order = sanitizeOrder({
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `po-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: "draft",
    lines,
  });
  if (!order) return null;
  try {
    localStorage.setItem(PENDING_KEY, JSON.stringify(order));
  } catch {
    return null;
  }
  return order;
}

export function claimPendingPurchaseOrder(userId: string): PurchaseOrder | null {
  if (!userId) return null;
  try {
    const raw = localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const order = sanitizeOrder(JSON.parse(raw) as unknown);
    localStorage.removeItem(PENDING_KEY);
    if (!order) return null;
    const current = readList(ordersKey(userId));
    if (!current.some((item) => item.id === order.id)) {
      writeList(ordersKey(userId), [order, ...current]);
    }
    return order;
  } catch {
    return null;
  }
}

export function saveUserPurchaseOrder(
  userId: string,
  lines: Array<{ qty: number; product: EcShopProduct }>,
): PurchaseOrder | null {
  const order = sanitizeOrder({
    id:
      typeof crypto !== "undefined" && "randomUUID" in crypto
        ? crypto.randomUUID()
        : `po-${Date.now()}`,
    createdAt: new Date().toISOString(),
    status: "draft",
    lines,
  });
  if (!order) return null;
  const current = readList(ordersKey(userId));
  writeList(ordersKey(userId), [order, ...current]);
  return order;
}

export function listPurchaseOrders(userId: string): PurchaseOrder[] {
  return readList(ordersKey(userId));
}

export function removePurchaseOrder(userId: string, orderId: string) {
  if (!userId || !orderId) return;
  const current = readList(ordersKey(userId));
  writeList(
    ordersKey(userId),
    current.filter((order) => order.id !== orderId),
  );
}

const QTY_CAP = 99999;

function lineStep(minQty: number | undefined): number {
  const step = Math.floor(Number(minQty));
  return Number.isFinite(step) && step > 0 ? step : 1;
}

/** Ajusta las unidades de un producto en una solicitud que aún no se envía. */
export function setPurchaseOrderLineQty(
  userId: string,
  orderId: string,
  productId: string,
  qty: number,
): boolean {
  if (!userId || !orderId || !productId) return false;
  const current = readList(ordersKey(userId));
  const order = current.find((item) => item.id === orderId);
  if (!order || order.status !== "draft") return false;
  const line = order.lines.find((item) => item.product.id === productId);
  if (!line) return false;
  const step = lineStep(line.product.minQty);
  const requested = Math.floor(Number(qty));
  const safe = Math.min(
    QTY_CAP,
    Math.max(step, Number.isFinite(requested) ? requested : step),
  );
  if (safe === line.qty) return true;
  writeList(
    ordersKey(userId),
    current.map((item) =>
      item.id === orderId
        ? {
            ...item,
            lines: item.lines.map((entry) =>
              entry.product.id === productId ? { ...entry, qty: safe } : entry,
            ),
          }
        : item,
    ),
  );
  return true;
}

/** Quita el producto completo. Si era el único, cancela la solicitud. */
export function removePurchaseOrderLine(
  userId: string,
  orderId: string,
  productId: string,
): "line" | "order" | "missing" {
  if (!userId || !orderId || !productId) return "missing";
  const current = readList(ordersKey(userId));
  const order = current.find((item) => item.id === orderId);
  if (!order) return "missing";
  const lines = order.lines.filter((line) => line.product.id !== productId);
  if (lines.length === order.lines.length) return "missing";
  if (lines.length === 0) {
    writeList(
      ordersKey(userId),
      current.filter((item) => item.id !== orderId),
    );
    return "order";
  }
  writeList(
    ordersKey(userId),
    current.map((item) => (item.id === orderId ? { ...item, lines } : item)),
  );
  return "line";
}

export function markPurchaseOrderQuoted(userId: string, orderId: string) {
  const current = readList(ordersKey(userId));
  writeList(
    ordersKey(userId),
    current.map((order) =>
      order.id === orderId
        ? { ...order, status: "quoted", quotedAt: new Date().toISOString() }
        : order,
    ),
  );
}

export function rememberFiscalAwait(orderId: string) {
  sessionStorage.setItem(AWAIT_FISCAL_KEY, orderId.slice(0, 80));
}

export function takeFiscalAwait(): string | null {
  const value = sessionStorage.getItem(AWAIT_FISCAL_KEY);
  if (value) sessionStorage.removeItem(AWAIT_FISCAL_KEY);
  return value;
}

export function peekFiscalAwait(): string | null {
  return sessionStorage.getItem(AWAIT_FISCAL_KEY);
}

export function hasSeenOrderGuide(userId: string): boolean {
  return localStorage.getItem(GUIDE_PREFIX + userId) === "1";
}

export function markOrderGuideSeen(userId: string) {
  localStorage.setItem(GUIDE_PREFIX + userId, "1");
}
