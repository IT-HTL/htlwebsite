/**
 * Listado staff de publicaciones del almacén editable.
 */

"use client";

import {
  Archive,
  ArchiveRestore,
  ExternalLink,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";

import {
  accountBadgeClass,
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  cx,
} from "@/components/account/account-styles";
import { PanelEmpty } from "@/components/account/PanelUI";
import { BlogStaffMfaModal } from "@/components/admin/BlogStaffMfaModal";
import { useLanguage } from "@/contexts/language-context";
import { useStaffNotify } from "@/contexts/staff-toast-context";
import type { BlogPost } from "@/data/blog-types";

const STORE_URL = "/api/blog/admin/store";

const CATEGORY_LABEL: Record<string, { es: string; en: string }> = {
  "htl-news": { es: "HTL News", en: "HTL News" },
  "htl-report": { es: "Informe", en: "Report" },
  events: { es: "Evento", en: "Event" },
  certifications: { es: "Certificación", en: "Certification" },
};

function formatDate(iso: string, L: "es" | "en") {
  try {
    return new Date(iso).toLocaleDateString(L === "es" ? "es-MX" : "en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  } catch {
    return iso;
  }
}

export function StaffBlogPostsList() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const notify = useStaffNotify();
  const [rows, setRows] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [mfaOpen, setMfaOpen] = useState(false);
  const [mfaError, setMfaError] = useState<string | null>(null);
  const [mfaBusy, setMfaBusy] = useState(false);
  const [mfaKind, setMfaKind] = useState<"archive" | "delete" | null>(null);
  const pendingActionRef = useRef<
    | { kind: "archive"; post: BlogPost }
    | { kind: "delete"; post: BlogPost }
    | null
  >(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(STORE_URL, { cache: "no-store" });
      const data = (await res.json()) as {
        ok?: boolean;
        posts?: BlogPost[];
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setRows([]);
        const msg = data.error ?? (L === "es" ? "No se pudo cargar." : "Load failed.");
        notify.error(msg);
        return;
      }
      setRows(data.posts ?? []);
    } catch {
      setRows([]);
      notify.error(L === "es" ? "Error de red." : "Network error.");
    } finally {
      setLoading(false);
    }
  }, [L, notify]);

  useEffect(() => {
    void load();
  }, [load]);

  function requestArchive(post: BlogPost) {
    pendingActionRef.current = { kind: "archive", post };
    setMfaKind("archive");
    setMfaError(null);
    setMfaOpen(true);
  }

  function requestDelete(post: BlogPost) {
    const ok = window.confirm(
      L === "es"
        ? `¿Eliminar permanentemente «${post.title.es}»?`
        : `Permanently delete «${post.title.es}»?`,
    );
    if (!ok) return;
    pendingActionRef.current = { kind: "delete", post };
    setMfaKind("delete");
    setMfaError(null);
    setMfaOpen(true);
  }

  async function confirmMfaAction(code: string) {
    const pending = pendingActionRef.current;
    if (!pending) return;
    if (!/^\d{6}$/.test(code)) {
      setMfaError(L === "es" ? "Código MFA inválido." : "Invalid MFA code.");
      return;
    }

    setMfaBusy(true);
    setBusyId(pending.post.id);
    setMfaError(null);
    try {
      if (pending.kind === "archive") {
        const res = await fetch(`${STORE_URL}/${pending.post.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            archived: !pending.post.archived,
            code,
          }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setMfaError(
            data.error === "mfa_invalid"
              ? L === "es"
                ? "Código MFA inválido."
                : "Invalid MFA code."
              : L === "es"
                ? "No se pudo archivar."
                : "Archive failed.",
          );
          return;
        }
      } else {
        const res = await fetch(`${STORE_URL}/${pending.post.id}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ code }),
        });
        const data = (await res.json()) as { ok?: boolean; error?: string };
        if (!res.ok || !data.ok) {
          setMfaError(
            data.error === "mfa_invalid"
              ? L === "es"
                ? "Código MFA inválido."
                : "Invalid MFA code."
              : L === "es"
                ? "No se pudo eliminar."
                : "Delete failed.",
          );
          return;
        }
      }
      setMfaOpen(false);
      pendingActionRef.current = null;
      notify.success(
        pending.kind === "archive"
          ? pending.post.archived
            ? L === "es"
              ? "Publicación restaurada."
              : "Post restored."
            : L === "es"
              ? "Publicación archivada."
              : "Post archived."
          : L === "es"
            ? "Publicación eliminada."
            : "Post deleted.",
      );
      await load();
    } finally {
      setMfaBusy(false);
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
            <FileText className="h-5 w-5" />
          </span>
          <div>
            <h1 className="font-display text-2xl font-semibold text-heading sm:text-3xl">
              {L === "es" ? "Blog" : "Blog"}
            </h1>
            <p className="mt-1 text-sm text-steel">
              {L === "es"
                ? "Publicaciones guardadas en el almacén (editables). LinkedIn/YouTube no aparecen aquí."
                : "Posts in the editable store. LinkedIn/YouTube feeds are not listed here."}
            </p>
          </div>
        </div>
        <Link href="/admin/htl/blog/nueva" className={accountBtnPrimaryClass}>
          <Plus className="h-4 w-4" />
          {L === "es" ? "Nueva" : "New"}
        </Link>
      </header>

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-accent-glow" />
        </div>
      ) : rows.length === 0 ? (
        <PanelEmpty>
          {L === "es"
            ? "No hay publicaciones en el almacén. Crea la primera."
            : "No store posts yet. Create the first one."}
        </PanelEmpty>
      ) : (
        <ul className="divide-y divide-onSurface/10 overflow-hidden rounded-2xl border border-onSurface/10 bg-graphite/60 shadow-glass backdrop-blur-xl">
          {rows.map((post) => {
            const cat = CATEGORY_LABEL[post.category];
            const busy = busyId === post.id;
            return (
              <li
                key={post.id}
                className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-heading">
                    {post.title.es || post.title.en}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-steel">{post.id}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className={cx(accountBadgeClass, "text-steel")}>
                      {cat ? (L === "es" ? cat.es : cat.en) : post.category}
                    </span>
                    <span className="text-xs text-steel">
                      {formatDate(post.publishedAt, L)}
                    </span>
                    {post.archived ? (
                      <span
                        className={cx(
                          accountBadgeClass,
                          "border-ember/30 text-ember",
                        )}
                      >
                        {L === "es" ? "Archivada" : "Archived"}
                      </span>
                    ) : null}
                  </div>
                </div>
                <div className="flex flex-wrap gap-2">
                  {!post.archived ? (
                    <a
                      href={`/blog/${post.id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={accountBtnGhostClass}
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      {L === "es" ? "Vista previa" : "Preview"}
                    </a>
                  ) : null}
                  <Link
                    href={`/admin/htl/blog/${post.id}/editar`}
                    className={accountBtnGhostClass}
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    {L === "es" ? "Editar" : "Edit"}
                  </Link>
                  <button
                    type="button"
                    disabled={busy}
                    className={accountBtnGhostClass}
                    onClick={() => requestArchive(post)}
                  >
                    {post.archived ? (
                      <ArchiveRestore className="h-3.5 w-3.5" />
                    ) : (
                      <Archive className="h-3.5 w-3.5" />
                    )}
                    {post.archived
                      ? L === "es"
                        ? "Restaurar"
                        : "Restore"
                      : L === "es"
                        ? "Archivar"
                        : "Archive"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    className={cx(
                      accountBtnGhostClass,
                      "border-ember/30 text-ember hover:border-ember/50",
                    )}
                    onClick={() => requestDelete(post)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {L === "es" ? "Eliminar" : "Delete"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <BlogStaffMfaModal
        open={mfaOpen}
        title={
          mfaKind === "delete"
            ? L === "es"
              ? "Confirmar eliminación"
              : "Confirm delete"
            : L === "es"
              ? "Confirmar archivado"
              : "Confirm archive"
        }
        description={
          L === "es"
            ? "Ingresa un código MFA nuevo para continuar."
            : "Enter a fresh MFA code to continue."
        }
        confirmLabel={L === "es" ? "Confirmar" : "Confirm"}
        cancelLabel={L === "es" ? "Cancelar" : "Cancel"}
        busy={mfaBusy}
        error={mfaError}
        onClose={() => {
          setMfaOpen(false);
          setMfaError(null);
          setMfaKind(null);
          pendingActionRef.current = null;
        }}
        onConfirm={(code) => void confirmMfaAction(code)}
      />
    </div>
  );
}
