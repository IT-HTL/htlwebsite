/**
 * Imágenes embebidas (CID) para correos — Outlook PC bloquea URLs externas.
 * Solo servidor — no importar desde Client Components.
 */

import { readFile } from "node:fs/promises";
import path from "node:path";

export type InlineEmailAttachment = {
  filename: string;
  /** Base64 sin prefijo data: */
  content: string;
  contentId: string;
  contentType?: string;
};

function contentTypeFromExt(ext: string): string {
  const e = ext.toLowerCase();
  if (e === "jpg" || e === "jpeg") return "image/jpeg";
  if (e === "png") return "image/png";
  if (e === "webp") return "image/webp";
  if (e === "gif") return "image/gif";
  if (e === "svg") return "image/svg+xml";
  return "application/octet-stream";
}

const MAX_BYTES = 450_000;
/** Thumbs de catálogo; SVG UR pueden superar 2–5 MB (se incrustan sin reencode). */
const MAX_PRODUCT_BYTES = 6_500_000;

/** Extensiones aptas para clientes de correo (Outlook no renderiza SVG CID). */
const EMAIL_SAFE_IMAGE_EXTS = ["png", "jpg", "jpeg", "webp", "gif"] as const;

function extFromContentType(ct: string | null, fallback: string): string {
  if (!ct) return fallback;
  if (ct.includes("jpeg") || ct.includes("jpg")) return "jpg";
  if (ct.includes("png")) return "png";
  if (ct.includes("webp")) return "webp";
  if (ct.includes("gif")) return "gif";
  return fallback;
}

function normalizePublicRel(imageRef: string): string {
  let rel = imageRef.trim();
  if (rel.startsWith("/")) rel = rel.slice(1);
  try {
    rel = decodeURIComponent(rel);
  } catch {
    /* keep encoded */
  }
  return rel;
}

/**
 * Si la ruta es .svg (catálogo MiR/UR), prueba hermanos .png/.jpg… que sí
 * se ven en Outlook/Gmail con CID.
 */
function emailSafeLocalCandidates(relPath: string): string[] {
  const ext = path.extname(relPath).replace(".", "").toLowerCase();
  const withoutExt = ext ? relPath.slice(0, -(ext.length + 1)) : relPath;
  const out: string[] = [];

  if (ext && (EMAIL_SAFE_IMAGE_EXTS as readonly string[]).includes(ext)) {
    out.push(relPath);
  }

  for (const safe of EMAIL_SAFE_IMAGE_EXTS) {
    const candidate = `${withoutExt}.${safe}`;
    if (!out.includes(candidate)) out.push(candidate);
  }

  return out;
}

async function readLocalProductAttachment(
  publicRelativePath: string,
  contentId: string,
  opts?: { allowSvg?: boolean },
): Promise<InlineEmailAttachment | null> {
  try {
    const abs = path.join(process.cwd(), "public", publicRelativePath);
    const buf = await readFile(abs);
    if (buf.byteLength === 0 || buf.byteLength > MAX_PRODUCT_BYTES) return null;
    const ext = path.extname(publicRelativePath).replace(".", "") || "png";
    const extLower = ext.toLowerCase();
    const safe =
      (EMAIL_SAFE_IMAGE_EXTS as readonly string[]).includes(extLower) ||
      (opts?.allowSvg && extLower === "svg");
    if (!safe) return null;
    return {
      filename: `${contentId}.${ext}`,
      content: buf.toString("base64"),
      contentId,
      contentType: contentTypeFromExt(ext),
    };
  } catch {
    return null;
  }
}

export async function loadLocalInlineImage(
  publicRelativePath: string,
  contentId: string,
): Promise<InlineEmailAttachment | null> {
  try {
    const abs = path.join(process.cwd(), "public", publicRelativePath);
    const buf = await readFile(abs);
    if (buf.byteLength === 0 || buf.byteLength > MAX_BYTES) return null;
    const ext = path.extname(publicRelativePath).replace(".", "") || "png";
    return {
      filename: `${contentId}.${ext}`,
      content: buf.toString("base64"),
      contentId,
      contentType: contentTypeFromExt(ext),
    };
  } catch {
    return null;
  }
}

export async function loadRemoteInlineImage(
  url: string,
  contentId: string,
): Promise<InlineEmailAttachment | null> {
  try {
    if (!/^https?:\/\//i.test(url)) return null;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: "image/*" },
      cache: "no-store",
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const ct = res.headers.get("content-type");
    if (ct && !ct.startsWith("image/")) return null;
    // SVG remoto tampoco es fiable en Outlook.
    if (ct?.includes("svg")) return null;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.byteLength === 0 || buf.byteLength > MAX_BYTES) return null;
    const ext = extFromContentType(ct, "jpg");
    return {
      filename: `${contentId}.${ext}`,
      content: buf.toString("base64"),
      contentId,
      contentType: contentTypeFromExt(ext),
    };
  } catch {
    return null;
  }
}

/**
 * CID para thumbs de cotización: TME (https) o catálogo HTL/UR/MiR (`/public/...`).
 * Prefiere raster (PNG/JPEG…) si existe el archivo hermano; si no, incrusta el
 * archivo original tal cual (incl. SVG) sin modificarlo.
 */
export async function loadQuoteProductInlineImage(
  imageRef: string,
  contentId: string,
): Promise<InlineEmailAttachment | null> {
  const raw = imageRef.trim();
  if (!raw) return null;

  if (/^https?:\/\//i.test(raw)) {
    const remote = await loadRemoteInlineImage(raw, contentId);
    if (remote) return remote;
    return null;
  }

  const rel = normalizePublicRel(raw);
  for (const candidate of emailSafeLocalCandidates(rel)) {
    const inline = await readLocalProductAttachment(candidate, contentId);
    if (inline) return inline;
  }

  // Último recurso: el asset original del catálogo (p. ej. .svg) sin alterarlo.
  return readLocalProductAttachment(rel, contentId, { allowSvg: true });
  
}
