/**
 * Servicio de constancia fiscal: metadatos seguros + cifrado + blob privado.
 */

import "server-only";

import { randomUUID } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import {
  decryptFiscalPdf,
  encryptFiscalPdf,
} from "@/lib/fiscal-constancia-crypto";
import {
  assertFiscalBlobPathname,
  deleteFiscalEncryptedBlob,
  fiscalBlobPathname,
  putFiscalEncryptedBlob,
  readFiscalEncryptedBlob,
} from "@/lib/fiscal-constancia-storage";
import { validateFiscalPdfBuffer } from "@/lib/fiscal-constancia-validate";
import { createServiceClient } from "@/lib/supabase/service-client";

export type FiscalConstanciaMeta = {
  id: string;
  originalFilename: string;
  byteSize: number;
  uploadedAt: string;
  contentType: "application/pdf";
};

type DbRow = {
  id: string;
  user_id: string;
  storage_pathname: string;
  original_filename: string;
  content_type: string;
  byte_size: number;
  sha256_hex: string;
  status: string;
  uploaded_at: string;
};

function toMeta(row: DbRow): FiscalConstanciaMeta {
  return {
    id: row.id,
    originalFilename: row.original_filename,
    byteSize: row.byte_size,
    uploadedAt: row.uploaded_at,
    contentType: "application/pdf",
  };
}

function serviceOrNull(): SupabaseClient | null {
  return createServiceClient();
}

function serviceOrThrow(): SupabaseClient {
  const admin = serviceOrNull();
  if (!admin) throw new Error("service_client_unavailable");
  return admin;
}

export async function getActiveFiscalConstancia(
  userClient: SupabaseClient,
  userId: string,
): Promise<FiscalConstanciaMeta | null> {
  try {
    const { data, error } = await userClient
      .from("user_fiscal_documents")
      .select(
        "id, user_id, storage_pathname, original_filename, content_type, byte_size, sha256_hex, status, uploaded_at",
      )
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle();

    if (error) {
      console.error("[fiscal-constancia] meta select failed", error);
      return null;
    }
    if (!data) return null;
    return toMeta(data as DbRow);
  } catch (err) {
    console.error("[fiscal-constancia] meta select threw", err);
    return null;
  }
}

/** Staff / service: lee metadatos activos de cualquier usuario. */
export async function getActiveFiscalConstanciaAdmin(
  userId: string,
): Promise<FiscalConstanciaMeta | null> {
  const admin = serviceOrNull();
  if (!admin) {
    console.error("[fiscal-constancia] admin meta: service_client_unavailable");
    return null;
  }
  try {
    const { data, error } = await admin
      .from("user_fiscal_documents")
      .select(
        "id, user_id, storage_pathname, original_filename, content_type, byte_size, sha256_hex, status, uploaded_at",
      )
      .eq("user_id", userId)
      .eq("status", "active")
      .maybeSingle();

    if (error) {
      console.error("[fiscal-constancia] admin meta select failed", error);
      return null;
    }
    if (!data) return null;
    return toMeta(data as DbRow);
  } catch (err) {
    console.error("[fiscal-constancia] admin meta select threw", err);
    return null;
  }
}

export async function uploadFiscalConstancia(opts: {
  userId: string;
  buffer: Buffer;
  mimeType: string;
  originalName: string;
}): Promise<
  | { ok: true; meta: FiscalConstanciaMeta }
  | { ok: false; error: string; status: number }
> {
  const validated = await validateFiscalPdfBuffer(opts.buffer, {
    mimeType: opts.mimeType,
    originalName: opts.originalName,
  });
  if (!validated.ok) {
    return { ok: false, error: validated.error, status: 400 };
  }

  let encrypted: Buffer;
  try {
    encrypted = encryptFiscalPdf(opts.buffer);
  } catch {
    return { ok: false, error: "encryption_unavailable", status: 503 };
  }

  let admin: SupabaseClient;
  try {
    admin = serviceOrThrow();
  } catch {
    return { ok: false, error: "service_unavailable", status: 503 };
  }
  const docId = randomUUID();
  const pathname = fiscalBlobPathname(opts.userId, docId);

  try {
    await putFiscalEncryptedBlob(pathname, encrypted);
  } catch (err) {
    const msg = err instanceof Error ? err.message : "storage_failed";
    if (msg === "blob_not_configured") {
      return { ok: false, error: "storage_not_configured", status: 503 };
    }
    console.error("[fiscal-constancia] put failed", err);
    return { ok: false, error: "storage_failed", status: 500 };
  }

  const { data: previous } = await admin
    .from("user_fiscal_documents")
    .select("id, storage_pathname")
    .eq("user_id", opts.userId)
    .eq("status", "active");

  const now = new Date().toISOString();

  if (previous?.length) {
    for (const row of previous) {
      await admin
        .from("user_fiscal_documents")
        .update({ status: "replaced", replaced_at: now })
        .eq("id", row.id);
      if (row.storage_pathname) {
        void deleteFiscalEncryptedBlob(row.storage_pathname);
      }
    }
  }

  const { data: inserted, error: insertError } = await admin
    .from("user_fiscal_documents")
    .insert({
      id: docId,
      user_id: opts.userId,
      storage_pathname: pathname,
      storage_backend: "vercel_blob",
      original_filename: validated.filename,
      content_type: "application/pdf",
      byte_size: opts.buffer.length,
      sha256_hex: validated.sha256Hex,
      status: "active",
      uploaded_at: now,
    })
    .select(
      "id, user_id, storage_pathname, original_filename, content_type, byte_size, sha256_hex, status, uploaded_at",
    )
    .single();

  if (insertError || !inserted) {
    void deleteFiscalEncryptedBlob(pathname);
    console.error("[fiscal-constancia] insert failed", insertError);
    return { ok: false, error: "db_failed", status: 500 };
  }

  return { ok: true, meta: toMeta(inserted as DbRow) };
}

export async function deleteActiveFiscalConstancia(
  userId: string,
): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  let admin: SupabaseClient;
  try {
    admin = serviceOrThrow();
  } catch {
    return { ok: false, error: "service_unavailable", status: 503 };
  }
  const { data: row } = await admin
    .from("user_fiscal_documents")
    .select("id, storage_pathname")
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (!row) {
    return { ok: false, error: "not_found", status: 404 };
  }

  const now = new Date().toISOString();
  const { error } = await admin
    .from("user_fiscal_documents")
    .update({ status: "deleted", deleted_at: now })
    .eq("id", row.id);

  if (error) {
    return { ok: false, error: "db_failed", status: 500 };
  }

  if (row.storage_pathname) {
    void deleteFiscalEncryptedBlob(row.storage_pathname);
  }

  return { ok: true };
}

export async function downloadFiscalConstanciaPdf(
  userId: string,
): Promise<
  | { ok: true; buffer: Buffer; filename: string }
  | { ok: false; error: string; status: number }
> {
  let admin: SupabaseClient;
  try {
    admin = serviceOrThrow();
  } catch {
    return { ok: false, error: "service_unavailable", status: 503 };
  }
  const { data: row, error } = await admin
    .from("user_fiscal_documents")
    .select(
      "id, user_id, storage_pathname, original_filename, sha256_hex, status",
    )
    .eq("user_id", userId)
    .eq("status", "active")
    .maybeSingle();

  if (error || !row) {
    return { ok: false, error: "not_found", status: 404 };
  }

  if (!assertFiscalBlobPathname(row.storage_pathname, userId)) {
    console.error("[fiscal-constancia] path mismatch", row.id);
    return { ok: false, error: "integrity_failed", status: 500 };
  }

  const encrypted = await readFiscalEncryptedBlob(row.storage_pathname);
  if (!encrypted) {
    return { ok: false, error: "storage_missing", status: 404 };
  }

  let plaintext: Buffer;
  try {
    plaintext = decryptFiscalPdf(encrypted);
  } catch (err) {
    console.error("[fiscal-constancia] decrypt failed", err);
    return { ok: false, error: "decrypt_failed", status: 500 };
  }

  const { createHash } = await import("crypto");
  const hash = createHash("sha256").update(plaintext).digest("hex");
  if (hash !== row.sha256_hex) {
    console.error("[fiscal-constancia] hash mismatch", row.id);
    return { ok: false, error: "integrity_failed", status: 500 };
  }

  return {
    ok: true,
    buffer: plaintext,
    filename: row.original_filename || "constancia-situacion-fiscal.pdf",
  };
}
