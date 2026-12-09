import "server-only";

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import { blobToken, isPrivateStoreError, putBlob } from "@/lib/vercel-blob-access";

const UPLOAD_DIR = path.join(process.cwd(), "public", "blog", "uploads");
const BLOB_UPLOAD_PREFIX = "blog/uploads/";
/** Vercel Functions limitan el body (~4.5 MB); dejamos margen al multipart. */
export const BLOG_IMAGE_MAX_BYTES = 4 * 1024 * 1024;

const ALLOWED = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const ALLOWED_VIDEO = new Set(["video/mp4", "video/webm"]);

const VIDEO_EXT: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
};

export const BLOG_VIDEO_MAX_BYTES = 12 * 1024 * 1024;

const MIME_BY_EXT: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
};

function isVercelRuntime(): boolean {
  return process.env.VERCEL === "1";
}

/** En Vercel siempre Blob; en dev disco salvo BLOG_USE_BLOB_LOCAL=true. */
function shouldUseBlobStorage(): boolean {
  if (isVercelRuntime()) return true;
  const token = blobToken();
  if (!token) return false;
  if (process.env.NODE_ENV === "development") {
    return process.env.BLOG_USE_BLOB_LOCAL === "true";
  }
  return true;
}

/** URL interna para servir blobs privados en el blog público. */
export function blogMediaProxyUrl(pathname: string): string {
  return `/api/blog/media/${pathname}`;
}

export function isBlogMediaProxyPath(value: string): boolean {
  return value.startsWith("/api/blog/media/blog/uploads/");
}

/** Windows a veces envía file.type vacío; inferir por extensión. */
export function resolveBlogImageMime(file: File): string | null {
  if (file.type && ALLOWED.has(file.type)) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext && MIME_BY_EXT[ext]) return MIME_BY_EXT[ext];
  return null;
}

function safeBaseName(name: string): string {
  return name
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
}

export function resolveBlogVideoMime(file: File): string | null {
  if (file.type && ALLOWED_VIDEO.has(file.type)) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (ext && VIDEO_EXT[ext]) return VIDEO_EXT[ext];
  return null;
}

export function validateBlogVideoFile(file: File): string | null {
  const mime = resolveBlogVideoMime(file);
  if (!mime) {
    return `Tipo no permitido (${file.type || file.name}). Usa MP4 o WebM.`;
  }
  if (file.size > BLOG_VIDEO_MAX_BYTES) {
    return "El vídeo supera el máximo de 12 MB.";
  }
  return null;
}

export function validateBlogMediaFile(file: File): string | null {
  const imageErr = validateBlogImageFile(file);
  if (!imageErr) return null;
  return validateBlogVideoFile(file);
}

function extensionForVideoMime(mime: string): string {
  return mime === "video/webm" ? "webm" : "mp4";
}

async function saveBlogMediaToBlob(
  filename: string,
  buffer: Buffer,
  mime: string,
): Promise<{ mediaUrl: string; filename: string }> {
  const pathKey = `${BLOB_UPLOAD_PREFIX}${filename}`;

  try {
    const { result, access } = await putBlob(pathKey, buffer, {
      contentType: mime,
      allowOverwrite: true,
    });

    if (access === "private") {
      return { mediaUrl: blogMediaProxyUrl(pathKey), filename };
    }

    if (!result.url) {
      throw new Error("Vercel Blob no devolvió URL del archivo.");
    }

    return { mediaUrl: result.url, filename };
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Error desconocido";
    if (isPrivateStoreError(err)) {
      throw new Error(
        "El Blob Store de Vercel está en modo privado y no se pudo guardar el archivo.",
      );
    }
    if (isVercelRuntime()) {
      throw new Error(
        `No se pudo guardar en Vercel Blob (${detail}). Revisa que el Blob Store esté vinculado al proyecto.`,
      );
    }
    throw new Error(`No se pudo guardar en Vercel Blob: ${detail}`);
  }
}

export async function saveBlogMedia(file: File): Promise<{
  mediaUrl: string;
  filename: string;
  kind: "image" | "video";
}> {
  const imageErr = validateBlogImageFile(file);
  if (!imageErr) {
    const saved = await saveBlogImage(file);
    return { ...saved, mediaUrl: saved.imageUrl, kind: "image" };
  }

  const videoErr = validateBlogVideoFile(file);
  if (videoErr) throw new Error(videoErr);

  const mime = resolveBlogVideoMime(file)!;
  const ext = extensionForVideoMime(mime);
  const base = safeBaseName(file.name || "video") || "video";
  const filename = `${base}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (shouldUseBlobStorage()) {
    const saved = await saveBlogMediaToBlob(filename, buffer, mime);
    return { ...saved, kind: "video" };
  }

  const diskPath = path.join(UPLOAD_DIR, filename);
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(diskPath, buffer);
  return {
    mediaUrl: `/blog/uploads/${filename}`,
    filename,
    kind: "video",
  };
}

export function extensionForMime(mime: string): string {
  if (mime === "image/jpeg") return "jpg";
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "gif";
}

export function validateBlogImageFile(file: File): string | null {
  const mime = resolveBlogImageMime(file);
  if (!mime) {
    return `Tipo no permitido (${file.type || file.name}). Usa JPEG, PNG, WebP o GIF.`;
  }
  if (file.size > BLOG_IMAGE_MAX_BYTES) {
    return "La imagen supera el máximo de 4 MB.";
  }
  return null;
}

async function saveBlogImageToBlob(
  filename: string,
  buffer: Buffer,
  mime: string,
): Promise<{ imageUrl: string; filename: string }> {
  const pathKey = `${BLOB_UPLOAD_PREFIX}${filename}`;

  try {
    const { result, access } = await putBlob(pathKey, buffer, {
      contentType: mime,
      allowOverwrite: true,
    });

    if (access === "private") {
      return { imageUrl: blogMediaProxyUrl(pathKey), filename };
    }

    if (!result.url) {
      throw new Error("Vercel Blob no devolvió URL de la imagen.");
    }

    return { imageUrl: result.url, filename };
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Error desconocido";
    if (isPrivateStoreError(err)) {
      throw new Error(
        "El Blob Store de Vercel está en modo privado y no se pudo guardar la imagen.",
      );
    }
    if (isVercelRuntime()) {
      throw new Error(
        `No se pudo guardar en Vercel Blob (${detail}). Revisa que el Blob Store esté vinculado al proyecto.`,
      );
    }
    throw new Error(`No se pudo guardar en Vercel Blob: ${detail}`);
  }
}

export async function saveBlogImage(file: File): Promise<{
  imageUrl: string;
  filename: string;
}> {
  const err = validateBlogImageFile(file);
  if (err) throw new Error(err);

  const mime = resolveBlogImageMime(file)!;
  const ext = extensionForMime(mime);
  const base = safeBaseName(file.name || "imagen") || "imagen";
  const filename = `${base}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  if (shouldUseBlobStorage()) {
    return saveBlogImageToBlob(filename, buffer, mime);
  }

  const diskPath = path.join(UPLOAD_DIR, filename);
  await mkdir(UPLOAD_DIR, { recursive: true });
  await writeFile(diskPath, buffer);
  return { imageUrl: `/blog/uploads/${filename}`, filename };
}
