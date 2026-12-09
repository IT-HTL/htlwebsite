/**
 * Carga / descarga / eliminación de constancia de situación fiscal (PDF).
 * Solo disponible con sesión; el archivo nunca se sube a storage público.
 */

"use client";

import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountMutedClass,
  cx,
} from "@/components/account/account-styles";
import {
  PanelSection,
  PanelSoftBlock,
} from "@/components/account/PanelUI";
import { peekFiscalAwait, takeFiscalAwait } from "@/lib/purchase-orders";

type DocMeta = {
  id: string;
  originalFilename: string;
  byteSize: number;
  uploadedAt: string;
  contentType: string;
};

const MAX_MB = 8;

function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(iso: string, locale: "es" | "en") {
  try {
    return new Date(iso).toLocaleString(locale === "es" ? "es-MX" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function errorMessage(code: string, L: "es" | "en"): string {
  const map: Record<string, { es: string; en: string }> = {
    unauthorized: {
      es: "Debes iniciar sesión.",
      en: "Please sign in.",
    },
    email_not_confirmed: {
      es: "Confirma tu correo antes de subir documentos.",
      en: "Confirm your email before uploading documents.",
    },
    too_large: {
      es: `El PDF no debe superar ${MAX_MB} MB.`,
      en: `PDF must be under ${MAX_MB} MB.`,
    },
    bad_mime: {
      es: "Solo se aceptan archivos PDF.",
      en: "Only PDF files are accepted.",
    },
    bad_extension: {
      es: "El archivo debe tener extensión .pdf.",
      en: "File must have a .pdf extension.",
    },
    bad_magic: {
      es: "El archivo no es un PDF válido.",
      en: "File is not a valid PDF.",
    },
    suspicious_content: {
      es: "El PDF fue rechazado por seguridad (contenido no permitido).",
      en: "PDF rejected for security (disallowed content).",
    },
    storage_not_configured: {
      es: "El almacenamiento seguro aún no está configurado. Contacta a HTL.",
      en: "Secure storage is not configured yet. Contact HTL.",
    },
    encryption_unavailable: {
      es: "No se pudo cifrar el documento. Intenta más tarde.",
      en: "Could not encrypt the document. Try again later.",
    },
    rate_limited: {
      es: "Demasiados intentos. Espera un momento e inténtalo de nuevo.",
      en: "Too many attempts. Wait a moment and try again.",
    },
    not_found: {
      es: "No hay constancia cargada.",
      en: "No constancia on file.",
    },
  };
  const entry = map[code];
  if (entry) return entry[L];
  return L === "es"
    ? "No se pudo completar la operación."
    : "The operation could not be completed.";
}

export function FiscalConstanciaSection({ locale }: { locale: "es" | "en" }) {
  const L = locale;
  const router = useRouter();
  const sectionRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [doc, setDoc] = useState<DocMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [fiscalRequired, setFiscalRequired] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const required =
      params.get("fiscal") === "required" || Boolean(peekFiscalAwait());
    setFiscalRequired(required);
    if (required) {
      sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/account/fiscal-constancia", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });
      const data = (await res.json()) as {
        ok?: boolean;
        document?: DocMeta | null;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setError(errorMessage(data.error || "failed", L));
        setDoc(null);
        return;
      }
      setDoc(data.document ?? null);
    } catch {
      setError(
        L === "es"
          ? "No se pudo consultar el documento."
          : "Could not load document status.",
      );
    } finally {
      setLoading(false);
    }
  }, [L]);

  useEffect(() => {
    void load();
  }, [load]);

  async function onPick(file: File | null) {
    if (!file) return;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        setError(errorMessage("bad_extension", L));
        return;
      }
      if (file.size > MAX_MB * 1024 * 1024) {
        setError(errorMessage("too_large", L));
        return;
      }

      const body = new FormData();
      body.append("file", file, file.name);

      const res = await fetch("/api/account/fiscal-constancia", {
        method: "POST",
        credentials: "same-origin",
        body,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        document?: DocMeta;
        error?: string;
      };
      if (res.status === 429) {
        setError(errorMessage("rate_limited", L));
        return;
      }
      if (!res.ok || !data.ok || !data.document) {
        setError(errorMessage(data.error || "failed", L));
        return;
      }
      setDoc(data.document);
      const awaiting = takeFiscalAwait();
      if (awaiting) {
        router.push(
          `/cuenta/panel/cotizaciones?celebrate=1&order=${encodeURIComponent(awaiting)}`,
        );
        return;
      }
      setNotice(
        L === "es"
          ? "Constancia guardada correctamente."
          : "Certificate saved successfully.",
      );
    } catch {
      setError(
        L === "es" ? "Error al subir el archivo." : "Upload failed.",
      );
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function onDownload() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/account/fiscal-constancia/download", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
      });
      if (res.status === 429) {
        setError(errorMessage("rate_limited", L));
        return;
      }
      if (!res.ok) {
        let code = "failed";
        try {
          const data = (await res.json()) as { error?: string };
          code = data.error || code;
        } catch {
          // ignore
        }
        setError(errorMessage(code, L));
        return;
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = doc?.originalFilename || "constancia-situacion-fiscal.pdf";
      a.rel = "noopener";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      setError(
        L === "es" ? "No se pudo descargar." : "Download failed.",
      );
    } finally {
      setBusy(false);
    }
  }

  async function onDelete() {
    const confirmMsg =
      L === "es"
        ? "¿Eliminar tu constancia de situación fiscal del sitio?"
        : "Delete your tax status certificate from the site?";
    if (!window.confirm(confirmMsg)) return;

    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const res = await fetch("/api/account/fiscal-constancia", {
        method: "DELETE",
        credentials: "same-origin",
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setError(errorMessage(data.error || "failed", L));
        return;
      }
      setDoc(null);
      setNotice(
        L === "es" ? "Documento eliminado." : "Document deleted.",
      );
    } catch {
      setError(
        L === "es" ? "No se pudo eliminar." : "Could not delete.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={sectionRef} id="constancia-fiscal" className="scroll-mt-24">
    <PanelSection
      title={
        L === "es"
          ? "Constancia de situación fiscal"
          : "Tax status certificate"
      }
      hint={
        L === "es"
          ? "HTL guarda este documento de forma privada. Solo tú y el equipo HTL pueden acceder a él."
          : "HTL stores this document privately. Only you and the HTL team can access it."
      }
    >
      <PanelSoftBlock>
        {fiscalRequired ? (
          <div className="mb-4 rounded-xl border border-accent/30 bg-accent/[0.08] px-3.5 py-3 text-sm leading-relaxed text-frost">
            <p className="font-semibold text-heading">
              {L === "es"
                ? "Este documento es la base de tus facturas"
                : "This document is the basis of your invoices"}
            </p>
            <p className={`mt-1 ${accountMutedClass}`}>
              {L === "es"
                ? "La constancia de situación fiscal permite a HTL facturar a tu nombre, con el régimen y el RFC correctos. Sin ella no podemos emitir la cotización de tu orden. Súbela en PDF y, al guardarla, podrás enviar la solicitud."
                : "Your tax status certificate lets HTL invoice you with the correct regime and tax ID. Without it we cannot issue the quote for your order. Upload the PDF and, once it is saved, you can send the request."}
            </p>
          </div>
        ) : null}
        {loading ? (
          <div className="flex justify-center py-6 text-steel">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        ) : (
          <div className="space-y-4">
            <p className={accountMutedClass}>
              {L === "es"
                ? `Sube tu constancia en PDF (máximo ${MAX_MB} MB).`
                : `Upload your certificate as a PDF (max ${MAX_MB} MB).`}
            </p>

            {doc ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 items-start gap-3">
                  <FileText className="mt-0.5 h-5 w-5 shrink-0 text-accent-glow" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-frost">
                      {doc.originalFilename}
                    </p>
                    <p className={`text-xs ${accountMutedClass}`}>
                      {formatBytes(doc.byteSize)} ·{" "}
                      {formatDate(doc.uploadedAt, L)}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
                    disabled={busy}
                    onClick={() => void onDownload()}
                  >
                    {L === "es" ? "Descargar" : "Download"}
                  </button>
                  <button
                    type="button"
                    className={cx(accountBtnGhostClass, "min-h-9 px-3 text-xs")}
                    disabled={busy}
                    onClick={() => inputRef.current?.click()}
                  >
                    {L === "es" ? "Reemplazar" : "Replace"}
                  </button>
                  <button
                    type="button"
                    className={cx(
                      accountBtnGhostClass,
                      "min-h-9 px-3 text-xs text-ember",
                    )}
                    disabled={busy}
                    onClick={() => void onDelete()}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {L === "es" ? "Eliminar" : "Delete"}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                className={cx(accountBtnPrimaryClass, "w-full sm:w-auto")}
                disabled={busy}
                onClick={() => inputRef.current?.click()}
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                {L === "es" ? "Subir PDF" : "Upload PDF"}
              </button>
            )}

            <input
              ref={inputRef}
              type="file"
              accept="application/pdf,.pdf"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                void onPick(f);
              }}
            />

            {error ? (
              <p className="rounded-xl border border-ember/30 bg-ember/10 px-3 py-2 text-sm text-ember">
                {error}
              </p>
            ) : null}
            {notice ? (
              <p className="rounded-xl border border-accent/25 bg-accent/10 px-3 py-2 text-sm text-accent-glow">
                {notice}
              </p>
            ) : null}
          </div>
        )}
      </PanelSoftBlock>
    </PanelSection>
    </div>
  );
}
