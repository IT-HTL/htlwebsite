/**
 * Cotizaciones y compras persistidas. Escritura con service role.
 */

import { createHash, randomBytes } from "crypto";

import type { SupabaseClient } from "@supabase/supabase-js";

import { isQuoteExpired } from "@/lib/quote-validity";
import { createServiceClient } from "@/lib/supabase/service-client";
import type { QuoteEmailLine, QuoteEmailShipping } from "@/lib/tme-quote-email";

export type QuoteStatus = "pending" | "attended" | "converted";
export type PurchaseStatus = "pending_payment" | "verifying" | "in_delivery";
export type FulfillmentStage = "warehouse" | "in_transit" | "delivered";
export type LineAvailability = "available" | "unavailable";

export type QuotationLine = {
  id: string;
  position: number;
  name: string;
  mpn: string;
  sku: string;
  brand: string;
  qty: number;
  tmeSource: boolean;
  imageUrl: string | null;
  unitPrice: number | null;
  currency: string;
  availability: LineAvailability | null;
  adminNote: string | null;
};

export type QuotationRecord = {
  id: string;
  publicCode: string;
  userId: string;
  customerEmail: string;
  customerName: string | null;
  customerMessage: string;
  locale: "es" | "en";
  status: QuoteStatus;
  shipping: QuoteEmailShipping | null;
  respondedBy: string | null;
  respondedByEmail: string | null;
  respondedByName: string | null;
  respondedAt: string | null;
  createdAt: string;
  lines: QuotationLine[];
};

export type PurchaseRecord = {
  id: string;
  quotationId: string;
  publicCode: string;
  userId: string;
  status: PurchaseStatus;
  createdAt: string;
  paidAt: string | null;
  receiptFilename: string | null;
  receiptUploadedAt: string | null;
  fulfillmentStage: FulfillmentStage;
  fulfillmentCarrier: string | null;
  fulfillmentTracking: string | null;
  fulfillmentEta: string | null;
  fulfillmentNote: string | null;
  fulfillmentUpdatedAt: string | null;
  quotation: QuotationRecord | null;
};

type QuoteRow = {
  id: string;
  public_code: string;
  user_id: string;
  customer_email: string;
  customer_name: string | null;
  customer_message: string;
  locale: string;
  status: QuoteStatus;
  shipping: QuoteEmailShipping | null;
  responded_by: string | null;
  responded_by_email: string | null;
  responded_by_name: string | null;
  responded_at: string | null;
  created_at: string;
  customer_quotation_lines?: LineRow[];
};

type LineRow = {
  id: string;
  position: number;
  name: string;
  mpn: string;
  sku: string;
  brand: string;
  qty: number;
  tme_source: boolean;
  image_url: string | null;
  unit_price: number | string | null;
  currency: string;
  availability: LineAvailability | null;
  admin_note: string | null;
};

function money(value: number | string | null): number | null {
  if (value == null || value === "") return null;
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}

function mapLine(row: LineRow): QuotationLine {
  return {
    id: row.id,
    position: row.position,
    name: row.name,
    mpn: row.mpn,
    sku: row.sku,
    brand: row.brand,
    qty: row.qty,
    tmeSource: row.tme_source,
    imageUrl: row.image_url,
    unitPrice: money(row.unit_price),
    currency: row.currency || "USD",
    availability: row.availability,
    adminNote: row.admin_note,
  };
}

function mapQuote(row: QuoteRow): QuotationRecord {
  const lines = (row.customer_quotation_lines ?? [])
    .slice()
    .sort((a, b) => a.position - b.position)
    .map(mapLine);
  return {
    id: row.id,
    publicCode: row.public_code,
    userId: row.user_id,
    customerEmail: row.customer_email,
    customerName: row.customer_name,
    customerMessage: row.customer_message,
    locale: row.locale === "en" ? "en" : "es",
    status: row.status,
    shipping: row.shipping,
    respondedBy: row.responded_by,
    respondedByEmail: row.responded_by_email,
    respondedByName: row.responded_by_name,
    respondedAt: row.responded_at,
    createdAt: row.created_at,
    lines,
  };
}

const QUOTE_SELECT =
  "id, public_code, user_id, customer_email, customer_name, customer_message, locale, status, shipping, responded_by, responded_by_email, responded_by_name, responded_at, created_at, customer_quotation_lines(id, position, name, mpn, sku, brand, qty, tme_source, image_url, unit_price, currency, availability, admin_note)";

function code(prefix: "CQ" | "CP"): string {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `${prefix}-${day}-${randomBytes(3).toString("hex").toUpperCase()}`;
}

export function getCommerceService(): SupabaseClient | null {
  return createServiceClient();
}

export async function insertCustomerQuotation(input: {
  userId: string;
  customerEmail: string;
  customerName: string | null;
  customerMessage: string;
  locale: "es" | "en";
  shipping: QuoteEmailShipping | null;
  lines: QuoteEmailLine[];
}): Promise<{ ok: true; quote: QuotationRecord } | { ok: false; error: string }> {
  const db = getCommerceService();
  if (!db) return { ok: false, error: "config" };

  for (let attempt = 0; attempt < 3; attempt += 1) {
    const publicCode = code("CQ");
    const { data, error } = await db
      .from("customer_quotations")
      .insert({
        public_code: publicCode,
        user_id: input.userId,
        customer_email: input.customerEmail,
        customer_name: input.customerName,
        customer_message: input.customerMessage,
        locale: input.locale,
        shipping: input.shipping,
      })
      .select("id")
      .single();
    if (error || !data?.id) {
      if (attempt < 2) continue;
      console.error("[commerce] insert quote", error);
      return { ok: false, error: "save_failed" };
    }
    const lineRows = input.lines.map((line, position) => ({
      quotation_id: data.id,
      position,
      name: line.name,
      mpn: line.mpn,
      sku: line.sku,
      brand: line.brand,
      qty: line.qty,
      tme_source: line.tmeSource,
      image_url: line.imageUrl,
    }));
    const { error: lineError } = await db
      .from("customer_quotation_lines")
      .insert(lineRows);
    if (lineError) {
      await db.from("customer_quotations").delete().eq("id", data.id);
      console.error("[commerce] insert lines", lineError);
      return { ok: false, error: "save_failed" };
    }
    const quote = await getQuotationById(db, data.id);
    if (!quote) return { ok: false, error: "save_failed" };
    return { ok: true, quote };
  }
  return { ok: false, error: "save_failed" };
}

export async function getQuotationById(
  db: SupabaseClient,
  id: string,
): Promise<QuotationRecord | null> {
  const { data, error } = await db
    .from("customer_quotations")
    .select(QUOTE_SELECT)
    .eq("id", id)
    .maybeSingle();
  if (error || !data) return null;
  return mapQuote(data as QuoteRow);
}

export async function listQuotationsForUser(
  db: SupabaseClient,
  userId: string,
): Promise<QuotationRecord[]> {
  const { data, error } = await db
    .from("customer_quotations")
    .select(QUOTE_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !data) return [];
  return (data as QuoteRow[]).map(mapQuote);
}

export async function listQuotationsForStaff(
  db: SupabaseClient,
): Promise<QuotationRecord[]> {
  const { data, error } = await db
    .from("customer_quotations")
    .select(QUOTE_SELECT)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error || !data) return [];
  return (data as QuoteRow[]).map(mapQuote);
}

export type RespondLineInput = {
  id: string;
  unitPrice: number | null;
  availability: LineAvailability;
  adminNote: string;
};

export async function respondToQuotation(input: {
  quotationId: string;
  staffId: string;
  staffEmail: string;
  staffName: string | null;
  lines: RespondLineInput[];
}): Promise<{ ok: true; quote: QuotationRecord } | { ok: false; error: string }> {
  const db = getCommerceService();
  if (!db) return { ok: false, error: "config" };
  const current = await getQuotationById(db, input.quotationId);
  if (!current) return { ok: false, error: "not_found" };
  if (current.status !== "pending") {
    return {
      ok: false,
      error: current.status === "converted" ? "already_purchased" : "already_answered",
    };
  }
  if (input.lines.length !== current.lines.length) {
    return { ok: false, error: "lines_mismatch" };
  }
  const byId = new Map(current.lines.map((line) => [line.id, line]));
  for (const line of input.lines) {
    if (!byId.has(line.id)) return { ok: false, error: "lines_mismatch" };
    if (line.availability !== "available" && line.availability !== "unavailable") {
      return { ok: false, error: "invalid_availability" };
    }
    if (line.availability === "available") {
      if (
        line.unitPrice == null ||
        !Number.isFinite(line.unitPrice) ||
        line.unitPrice < 0 ||
        line.unitPrice > 99_999_999
      ) {
        return { ok: false, error: "invalid_price" };
      }
    }
    if (line.adminNote.length > 500) return { ok: false, error: "note_too_long" };
  }

  for (const line of input.lines) {
    const { error } = await db
      .from("customer_quotation_lines")
      .update({
        unit_price:
          line.availability === "available" ? Math.round(line.unitPrice! * 100) / 100 : null,
        availability: line.availability,
        admin_note: line.adminNote.trim() || null,
      })
      .eq("id", line.id)
      .eq("quotation_id", input.quotationId);
    if (error) {
      console.error("[commerce] update line", error);
      return { ok: false, error: "save_failed" };
    }
  }

  const { data: claimed, error: headError } = await db
    .from("customer_quotations")
    .update({
      status: "attended",
      responded_by: input.staffId,
      responded_by_email: input.staffEmail,
      responded_by_name: input.staffName,
      responded_at: new Date().toISOString(),
    })
    .eq("id", input.quotationId)
    .eq("status", "pending")
    .select("id");
  if (headError) return { ok: false, error: "save_failed" };
  if (!claimed?.length) return { ok: false, error: "already_answered" };

  const quote = await getQuotationById(db, input.quotationId);
  if (!quote) return { ok: false, error: "save_failed" };
  return { ok: true, quote };
}

export async function convertQuotationToPurchase(
  userId: string,
  quotationId: string,
): Promise<
  | { ok: true; purchaseId: string; publicCode: string }
  | { ok: false; error: string }
> {
  const db = getCommerceService();
  if (!db) return { ok: false, error: "config" };
  const quote = await getQuotationById(db, quotationId);
  if (!quote || quote.userId !== userId) return { ok: false, error: "not_found" };
  if (quote.status === "pending") return { ok: false, error: "not_attended" };
  if (quote.status === "attended" && isQuoteExpired(quote.respondedAt)) {
    return { ok: false, error: "expired" };
  }

  const { data: existing } = await db
    .from("customer_purchases")
    .select("id, public_code")
    .eq("quotation_id", quotationId)
    .maybeSingle();
  if (existing?.id) {
    return {
      ok: true,
      purchaseId: existing.id,
      publicCode: existing.public_code,
    };
  }
  if (quote.status !== "attended") return { ok: false, error: "not_attended" };

  const publicCode = code("CP");
  const { data, error } = await db
    .from("customer_purchases")
    .insert({
      quotation_id: quotationId,
      public_code: publicCode,
      user_id: userId,
      status: "pending_payment",
    })
    .select("id, public_code")
    .single();
  if (error || !data?.id) {
    const { data: raced } = await db
      .from("customer_purchases")
      .select("id, public_code")
      .eq("quotation_id", quotationId)
      .maybeSingle();
    if (raced?.id) {
      return { ok: true, purchaseId: raced.id, publicCode: raced.public_code };
    }
    console.error("[commerce] purchase insert", error);
    return { ok: false, error: "save_failed" };
  }

  await db
    .from("customer_quotations")
    .update({ status: "converted" })
    .eq("id", quotationId)
    .eq("user_id", userId);

  return { ok: true, purchaseId: data.id, publicCode: data.public_code };
}

type PurchaseRow = {
  id: string;
  quotation_id: string;
  public_code: string;
  user_id: string;
  status: PurchaseStatus;
  created_at: string;
  paid_at: string | null;
  receipt_filename: string | null;
  receipt_uploaded_at: string | null;
  fulfillment_stage?: string | null;
  fulfillment_carrier?: string | null;
  fulfillment_tracking?: string | null;
  fulfillment_eta?: string | null;
  fulfillment_note?: string | null;
  fulfillment_updated_at?: string | null;
};

const PURCHASE_SELECT =
  "id, quotation_id, public_code, user_id, status, created_at, paid_at, receipt_filename, receipt_uploaded_at, fulfillment_stage, fulfillment_carrier, fulfillment_tracking, fulfillment_eta, fulfillment_note, fulfillment_updated_at";

export function asFulfillmentStage(value: unknown): FulfillmentStage {
  if (value === "in_transit" || value === "delivered" || value === "warehouse") return value;
  return "warehouse";
}

function mapPurchase(row: PurchaseRow, quotation: QuotationRecord | null): PurchaseRecord {
  return {
    id: row.id,
    quotationId: row.quotation_id,
    publicCode: row.public_code,
    userId: row.user_id,
    status: row.status,
    createdAt: row.created_at,
    paidAt: row.paid_at,
    receiptFilename: row.receipt_filename,
    receiptUploadedAt: row.receipt_uploaded_at,
    fulfillmentStage: asFulfillmentStage(row.fulfillment_stage),
    fulfillmentCarrier: row.fulfillment_carrier?.trim() || null,
    fulfillmentTracking: row.fulfillment_tracking?.trim() || null,
    fulfillmentEta: row.fulfillment_eta ?? null,
    fulfillmentNote: row.fulfillment_note?.trim() || null,
    fulfillmentUpdatedAt: row.fulfillment_updated_at ?? null,
    quotation,
  };
}

export async function listPurchasesForUser(
  db: SupabaseClient,
  userId: string,
): Promise<PurchaseRecord[]> {
  const { data, error } = await db
    .from("customer_purchases")
    .select(PURCHASE_SELECT)
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(100);
  if (error || !data) return [];
  const quotes = await listQuotationsForUser(db, userId);
  const byId = new Map(quotes.map((q) => [q.id, q]));
  return (data as PurchaseRow[]).map((row) =>
    mapPurchase(row, byId.get(row.quotation_id) ?? null),
  );
}

const RECEIPT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

function receiptBytesMatch(contentType: string, bytes: Buffer): boolean {
  if (contentType === "application/pdf") {
    return bytes.subarray(0, 5).toString("latin1") === "%PDF-";
  }
  if (contentType === "image/jpeg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (contentType === "image/png") {
    return bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  }
  if (contentType === "image/webp") {
    return (
      bytes.length >= 12 &&
      bytes.subarray(0, 4).toString("ascii") === "RIFF" &&
      bytes.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  return false;
}

export async function savePurchaseReceipt(input: {
  userId: string;
  purchaseId: string;
  filename: string;
  contentType: string;
  bytes: Buffer;
}): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!RECEIPT_TYPES.has(input.contentType) || !receiptBytesMatch(input.contentType, input.bytes)) {
    return { ok: false, error: "invalid_type" };
  }
  if (input.bytes.length < 32 || input.bytes.length > 5 * 1024 * 1024) {
    return { ok: false, error: "invalid_size" };
  }
  const db = getCommerceService();
  if (!db) return { ok: false, error: "config" };
  const { data: purchase } = await db
    .from("customer_purchases")
    .select("id, user_id, status, quotation_id")
    .eq("id", input.purchaseId)
    .maybeSingle();
  if (!purchase || purchase.user_id !== input.userId) {
    return { ok: false, error: "not_found" };
  }
  if (purchase.status !== "pending_payment") {
    return { ok: false, error: "already_submitted" };
  }
  const { data: quoteHead } = await db
    .from("customer_quotations")
    .select("responded_at")
    .eq("id", purchase.quotation_id)
    .maybeSingle();
  if (isQuoteExpired(quoteHead?.responded_at)) {
    return { ok: false, error: "expired" };
  }

  const sha = createHash("sha256").update(input.bytes).digest("hex");
  const safeName = input.filename.replace(/[^\w.\- ]+/g, "").slice(0, 120) || "comprobante";
  const { error } = await db.from("customer_purchase_receipts").upsert({
    purchase_id: input.purchaseId,
    content_type: input.contentType,
    filename: safeName,
    byte_size: input.bytes.length,
    sha256_hex: sha,
    payload: `\\x${input.bytes.toString("hex")}`,
    uploaded_at: new Date().toISOString(),
  });
  if (error) {
    console.error("[commerce] receipt", error);
    return { ok: false, error: "save_failed" };
  }
  const now = new Date().toISOString();
  const { error: statusError } = await db
    .from("customer_purchases")
    .update({
      status: "verifying",
      receipt_filename: safeName,
      receipt_uploaded_at: now,
    })
    .eq("id", input.purchaseId)
    .eq("user_id", input.userId)
    .eq("status", "pending_payment");
  if (statusError) {
    console.error("[commerce] receipt status", statusError);
    return { ok: false, error: "save_failed" };
  }
  return { ok: true };
}

export async function submitQuotationPaymentProof(input: {
  userId: string;
  quotationId: string;
  filename: string;
  contentType: string;
  bytes: Buffer;
}): Promise<
  | { ok: true; purchaseId: string; publicCode: string; alreadySubmitted: boolean }
  | { ok: false; error: string }
> {
  if (!RECEIPT_TYPES.has(input.contentType) || !receiptBytesMatch(input.contentType, input.bytes)) {
    return { ok: false, error: "invalid_type" };
  }
  if (input.bytes.length < 32 || input.bytes.length > 5 * 1024 * 1024) {
    return { ok: false, error: "invalid_size" };
  }
  const created = await convertQuotationToPurchase(input.userId, input.quotationId);
  if (!created.ok) return created;
  const saved = await savePurchaseReceipt({
    userId: input.userId,
    purchaseId: created.purchaseId,
    filename: input.filename,
    contentType: input.contentType,
    bytes: input.bytes,
  });
  if (saved.ok || saved.error === "already_submitted") {
    return {
      ok: true,
      purchaseId: created.purchaseId,
      publicCode: created.publicCode,
      alreadySubmitted: !saved.ok,
    };
  }
  const db = getCommerceService();
  if (db) {
    await db
      .from("customer_purchases")
      .delete()
      .eq("id", created.purchaseId)
      .eq("user_id", input.userId)
      .eq("status", "pending_payment");
    await db
      .from("customer_quotations")
      .update({ status: "attended" })
      .eq("id", input.quotationId)
      .eq("user_id", input.userId)
      .eq("status", "converted");
  }
  return saved;
}

export async function listPurchasesForStaff(
  db: SupabaseClient,
): Promise<PurchaseRecord[]> {
  const { data, error } = await db
    .from("customer_purchases")
    .select(PURCHASE_SELECT)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error || !data) return [];
  const ids = data.map((row) => row.quotation_id).filter(Boolean);
  const quotes = new Map<string, QuotationRecord>();
  if (ids.length > 0) {
    const { data: quoteRows } = await db
      .from("customer_quotations")
      .select(QUOTE_SELECT)
      .in("id", ids);
    for (const row of (quoteRows ?? []) as QuoteRow[]) {
      const quote = mapQuote(row);
      quotes.set(quote.id, quote);
    }
  }
  return (data as PurchaseRow[]).map((row) =>
    mapPurchase(row, quotes.get(row.quotation_id) ?? null),
  );
}

export async function getPurchaseRecord(
  db: SupabaseClient,
  purchaseId: string,
): Promise<PurchaseRecord | null> {
  const { data, error } = await db
    .from("customer_purchases")
    .select(PURCHASE_SELECT)
    .eq("id", purchaseId)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as PurchaseRow;
  const quote = await getQuotationById(db, row.quotation_id);
  return mapPurchase(row, quote);
}

export async function releasePurchaseToDelivery(
  purchaseId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = getCommerceService();
  if (!db) return { ok: false, error: "config" };
  const { data: purchase } = await db
    .from("customer_purchases")
    .select("id, status, receipt_uploaded_at")
    .eq("id", purchaseId)
    .maybeSingle();
  if (!purchase) return { ok: false, error: "not_found" };
  if (purchase.status !== "verifying" || !purchase.receipt_uploaded_at) {
    return { ok: false, error: "not_verifying" };
  }
  const { data, error } = await db
    .from("customer_purchases")
    .update({
      status: "in_delivery",
      paid_at: new Date().toISOString(),
      fulfillment_stage: "warehouse",
      fulfillment_updated_at: new Date().toISOString(),
    })
    .eq("id", purchaseId)
    .eq("status", "verifying")
    .select("id")
    .maybeSingle();
  if (error || !data?.id) {
    console.error("[commerce] release purchase", error);
    return { ok: false, error: "save_failed" };
  }
  return { ok: true };
}

export async function updatePurchaseFulfillment(input: {
  purchaseId: string;
  stage: FulfillmentStage;
  carrier: string | null;
  tracking: string | null;
  eta: string | null;
  note: string | null;
}): Promise<{ ok: true; purchase: PurchaseRecord } | { ok: false; error: string }> {
  const db = getCommerceService();
  if (!db) return { ok: false, error: "config" };
  const current = await getPurchaseRecord(db, input.purchaseId);
  if (!current) return { ok: false, error: "not_found" };
  if (current.status !== "in_delivery") return { ok: false, error: "not_paid" };
  const { error } = await db
    .from("customer_purchases")
    .update({
      fulfillment_stage: input.stage,
      fulfillment_carrier: input.carrier,
      fulfillment_tracking: input.tracking,
      fulfillment_eta: input.eta,
      fulfillment_note: input.note,
      fulfillment_updated_at: new Date().toISOString(),
    })
    .eq("id", input.purchaseId)
    .eq("status", "in_delivery");
  if (error) {
    console.error("[commerce] fulfillment", error);
    return { ok: false, error: "save_failed" };
  }
  const purchase = await getPurchaseRecord(db, input.purchaseId);
  if (!purchase) return { ok: false, error: "save_failed" };
  return { ok: true, purchase };
}

function decodeBytea(value: unknown): Buffer | null {
  if (value == null) return null;
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (typeof value !== "string" || value.length === 0) return null;
  const hex = value.startsWith("\\x") ? value.slice(2) : value;
  if (/^[0-9a-fA-F]+$/.test(hex) && hex.length % 2 === 0) {
    return Buffer.from(hex, "hex");
  }
  try {
    return Buffer.from(value, "base64");
  } catch {
    return null;
  }
}

export async function getPurchaseReceipt(purchaseId: string): Promise<
  | { ok: true; contentType: string; filename: string; bytes: Buffer }
  | { ok: false; error: string }
> {
  const db = getCommerceService();
  if (!db) return { ok: false, error: "config" };
  const { data, error } = await db
    .from("customer_purchase_receipts")
    .select("content_type, filename, payload")
    .eq("purchase_id", purchaseId)
    .maybeSingle();
  if (error || !data?.payload) return { ok: false, error: "not_found" };
  const bytes = decodeBytea(data.payload);
  if (!bytes || bytes.length < 32) return { ok: false, error: "not_found" };
  return {
    ok: true,
    contentType: data.content_type,
    filename: data.filename || "comprobante",
    bytes,
  };
}

export async function listQuoteInboxEmails(): Promise<string[]> {
  const db = getCommerceService();
  if (!db) return [];
  const { data, error } = await db
    .from("quote_inbox_recipients")
    .select("email")
    .order("created_at", { ascending: true });
  if (error || !data) return [];
  return data.map((row) => row.email).filter((email) => typeof email === "string");
}

export function parseInboxEmails(raw: unknown): string[] | null {
  if (!Array.isArray(raw) || raw.length > 30) return null;
  const seen = new Set<string>();
  for (const item of raw) {
    const email = String(item ?? "").trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 180) {
      return null;
    }
    seen.add(email);
  }
  return Array.from(seen);
}

export async function replaceQuoteInboxEmails(
  emails: string[],
  staffId: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const db = getCommerceService();
  if (!db) return { ok: false, error: "config" };
  const { error: deleteError } = await db
    .from("quote_inbox_recipients")
    .delete()
    .not("id", "is", null);
  if (deleteError) return { ok: false, error: "save_failed" };
  if (emails.length === 0) return { ok: true };
  const { error } = await db.from("quote_inbox_recipients").insert(
    emails.map((email) => ({ email, created_by: staffId })),
  );
  if (error) return { ok: false, error: "save_failed" };
  return { ok: true };
}
