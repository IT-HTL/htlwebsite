/**
 * Storage privado de constancias (Vercel Blob, access: private).
 * Nunca se expone URL pública; descarga solo vía API autenticada.
 */

import "server-only";

import { del, get, put } from "@vercel/blob";

import { blobToken } from "@/lib/vercel-blob-access";

export const FISCAL_BLOB_PREFIX = "fiscal-constancia/";

export function fiscalBlobPathname(userId: string, docId: string): string {
  const safeUser = userId.replace(/[^a-zA-Z0-9-]/g, "");
  const safeDoc = docId.replace(/[^a-zA-Z0-9-]/g, "");
  if (!safeUser || !safeDoc) {
    throw new Error("invalid_blob_path_ids");
  }
  return `${FISCAL_BLOB_PREFIX}${safeUser}/${safeDoc}.bin`;
}

export function assertFiscalBlobPathname(
  pathname: string,
  userId: string,
): boolean {
  if (!pathname.startsWith(FISCAL_BLOB_PREFIX)) return false;
  if (pathname.includes("..") || pathname.includes("//")) return false;
  const expectedPrefix = `${FISCAL_BLOB_PREFIX}${userId.replace(/[^a-zA-Z0-9-]/g, "")}/`;
  return pathname.startsWith(expectedPrefix) && pathname.endsWith(".bin");
}

export async function putFiscalEncryptedBlob(
  pathname: string,
  encrypted: Buffer,
): Promise<{ pathname: string }> {
  const token = blobToken();
  if (!token) {
    throw new Error("blob_not_configured");
  }
  if (!pathname.startsWith(FISCAL_BLOB_PREFIX)) {
    throw new Error("invalid_blob_prefix");
  }

  const result = await put(pathname, encrypted, {
    access: "private",
    token,
    contentType: "application/octet-stream",
    addRandomSuffix: false,
    allowOverwrite: true,
  });

  return { pathname: result.pathname || pathname };
}

export async function readFiscalEncryptedBlob(
  pathname: string,
): Promise<Buffer | null> {
  const token = blobToken();
  if (!token) return null;
  if (!pathname.startsWith(FISCAL_BLOB_PREFIX)) return null;

  try {
    const response = await get(pathname, { access: "private", token });
    if (
      !response ||
      typeof response !== "object" ||
      !("stream" in response) ||
      !response.stream
    ) {
      return null;
    }
    const ab = await new Response(response.stream as ReadableStream).arrayBuffer();
    return Buffer.from(ab);
  } catch {
    return null;
  }
}

export async function deleteFiscalEncryptedBlob(
  pathname: string,
): Promise<void> {
  const token = blobToken();
  if (!token || !pathname.startsWith(FISCAL_BLOB_PREFIX)) return;
  try {
    await del(pathname, { token });
  } catch {
    // best-effort: metadatos ya marcan deleted/replaced
  }
}
