import "server-only";

import { get, put, type PutBlobResult } from "@vercel/blob";

export function blobToken(): string | undefined {
  return process.env.BLOB_READ_WRITE_TOKEN?.trim() || undefined;
}

export function isPrivateStoreError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return (
    msg.includes("private store") ||
    msg.includes("Cannot use public access") ||
    msg.includes("private access")
  );
}

type PutBlobOptions = {
  contentType: string;
  allowOverwrite?: boolean;
  addRandomSuffix?: boolean;
};

/** Sube a Blob; si el store es privado, reintenta con access private. */
export async function putBlob(
  pathname: string,
  body: string | Buffer,
  options: PutBlobOptions,
): Promise<{ result: PutBlobResult; access: "public" | "private" }> {
  const token = blobToken();
  const base = {
    contentType: options.contentType,
    allowOverwrite: options.allowOverwrite ?? true,
    addRandomSuffix: options.addRandomSuffix ?? false,
  };

  const attempt = (access: "public" | "private") => {
    const opts = { ...base, access };
    return token
      ? put(pathname, body, { ...opts, token })
      : put(pathname, body, opts);
  };

  try {
    const result = await attempt("public");
    return { result, access: "public" };
  } catch (err) {
    if (!isPrivateStoreError(err)) throw err;
    const result = await attempt("private");
    return { result, access: "private" };
  }
}

type BlobGetPayload = {
  stream: ReadableStream;
  contentType: string;
};

function blobContentType(response: unknown): string {
  if (
    response &&
    typeof response === "object" &&
    "blob" in response &&
    response.blob &&
    typeof response.blob === "object" &&
    "contentType" in response.blob &&
    typeof response.blob.contentType === "string" &&
    response.blob.contentType
  ) {
    return response.blob.contentType;
  }
  return "application/octet-stream";
}

async function fetchBlob(pathname: string, access: "public" | "private") {
  const token = blobToken();
  const options = { access, ...(token ? { token } : {}) };
  return get(pathname, options);
}

/** Lee un blob por pathname (stores públicos o privados). */
export async function readBlobStream(
  pathname: string,
): Promise<BlobGetPayload | null> {
  for (const access of ["private", "public"] as const) {
    try {
      const response = await fetchBlob(pathname, access);
      if (
        response &&
        typeof response === "object" &&
        "stream" in response &&
        response.stream
      ) {
        return {
          stream: response.stream as ReadableStream,
          contentType: blobContentType(response),
        };
      }
    } catch {
      // Probar el otro modo de acceso.
    }
  }

  return null;
}

export async function readBlobText(pathname: string): Promise<string | null> {
  const payload = await readBlobStream(pathname);
  if (!payload) return null;
  return new Response(payload.stream).text();
}
