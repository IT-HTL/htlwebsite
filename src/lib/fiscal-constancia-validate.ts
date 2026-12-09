/**
 * Validación defensiva de PDF de constancia fiscal.
 */

export const FISCAL_CONSTANCIA_MAX_BYTES = 8 * 1024 * 1024; // 8 MB
export const FISCAL_CONSTANCIA_ALLOWED_MIME = "application/pdf" as const;

const PDF_MAGIC = Buffer.from("%PDF-");

/** Patrones frecuentes en PDFs maliciosos / con JS embebido. */
const SUSPICIOUS_PDF_MARKERS = [
  "/JavaScript",
  "/JS",
  "/Launch",
  "/SubmitForm",
  "/ImportData",
  "/RichMedia",
] as const;

export type FiscalPdfValidationOk = {
  ok: true;
  filename: string;
  sha256Hex: string;
};

export type FiscalPdfValidationErr = {
  ok: false;
  error:
    | "empty"
    | "too_large"
    | "bad_mime"
    | "bad_extension"
    | "bad_magic"
    | "suspicious_content"
    | "bad_filename";
};

export type FiscalPdfValidationResult =
  | FiscalPdfValidationOk
  | FiscalPdfValidationErr;

function sanitizeFilename(name: string): string | null {
  const base = name
    .normalize("NFKC")
    .replace(/[/\\?%*:|"<>]/g, "")
    .replace(/\s+/g, "_")
    .replace(/[^\w.\u00C0-\u024F-]+/gi, "")
    .slice(0, 160);
  if (!base || base === "." || base === "..") return null;
  const lower = base.toLowerCase();
  if (!lower.endsWith(".pdf")) {
    return `${base.replace(/\.+$/, "")}.pdf`.slice(0, 180);
  }
  return base.slice(0, 180);
}

export async function validateFiscalPdfBuffer(
  buffer: Buffer,
  opts: { mimeType: string; originalName: string },
): Promise<FiscalPdfValidationResult> {
  if (!buffer.length) return { ok: false, error: "empty" };
  if (buffer.length > FISCAL_CONSTANCIA_MAX_BYTES) {
    return { ok: false, error: "too_large" };
  }

  const mime = (opts.mimeType || "").trim().toLowerCase();
  if (
    mime &&
    mime !== FISCAL_CONSTANCIA_ALLOWED_MIME &&
    mime !== "application/x-pdf"
  ) {
    return { ok: false, error: "bad_mime" };
  }

  const rawName = (opts.originalName || "").trim();
  if (!rawName.toLowerCase().endsWith(".pdf")) {
    return { ok: false, error: "bad_extension" };
  }

  const filename = sanitizeFilename(rawName);
  if (!filename) return { ok: false, error: "bad_filename" };

  // Magic bytes al inicio (permite BOM/espacios mínimos al inicio? No — estricto)
  if (
    buffer.length < PDF_MAGIC.length ||
    !buffer.subarray(0, PDF_MAGIC.length).equals(PDF_MAGIC)
  ) {
    return { ok: false, error: "bad_magic" };
  }

  // Escaneo textual simple de vectores comunes (Latin-1 / ASCII en el binario)
  const asLatin1 = buffer.toString("latin1");
  for (const marker of SUSPICIOUS_PDF_MARKERS) {
    if (asLatin1.includes(marker)) {
      return { ok: false, error: "suspicious_content" };
    }
  }

  const { createHash } = await import("crypto");
  const sha256Hex = createHash("sha256").update(buffer).digest("hex");

  return { ok: true, filename, sha256Hex };
}
