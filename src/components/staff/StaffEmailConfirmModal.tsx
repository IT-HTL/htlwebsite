/**
 * Modal de confirmación nativo HTL para acciones de plantillas de correo.
 */

"use client";

import { Loader2, Trash2, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  accountInputClass,
  accountLabelClass,
  cx,
} from "@/components/account/account-styles";

type Props = {
  open: boolean;
  title: string;
  description?: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  danger?: boolean;
  /** El usuario debe escribir esta frase exacta para habilitar confirmar. */
  requirePhrase?: string;
  requirePhraseLabel?: string;
  /** El usuario debe escribir su correo de sesión (validación de identidad). */
  requireEmail?: string;
  requireEmailLabel?: string;
  onClose: () => void;
  onConfirm: () => void;
  children?: ReactNode;
};

export function StaffEmailConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  busy = false,
  danger = false,
  requirePhrase,
  requirePhraseLabel,
  requireEmail,
  requireEmailLabel,
  onClose,
  onConfirm,
  children,
}: Props) {
  const [mounted, setMounted] = useState(false);
  const [phrase, setPhrase] = useState("");
  const [emailValue, setEmailValue] = useState("");

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    setPhrase("");
    setEmailValue("");
  }, [open]);

  const phraseOk =
    !requirePhrase || phrase.trim() === requirePhrase;
  const emailOk =
    !requireEmail ||
    emailValue.trim().toLowerCase() === requireEmail.trim().toLowerCase();
  const canConfirm = !busy && phraseOk && emailOk;

  if (!open || !mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[220] flex items-end justify-center bg-void/75 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="staff-email-confirm-title"
      onClick={() => {
        if (!busy) onClose();
      }}
    >
      <div
        className="max-h-[85dvh] w-full max-w-lg overflow-y-auto rounded-2xl border border-onSurface/12 bg-graphite p-4 shadow-glass sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            {danger ? (
              <span className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-ember/30 bg-ember/10 text-ember">
                <Trash2 className="h-5 w-5" />
              </span>
            ) : null}
            <h2
              id="staff-email-confirm-title"
              className="font-display text-lg font-semibold text-heading"
            >
              {title}
            </h2>
            {description ? (
              <p className="mt-2 text-sm leading-relaxed text-steel">{description}</p>
            ) : null}
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-onSurface/12 text-steel transition hover:border-ember/40 hover:text-ember"
            aria-label={cancelLabel}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {children ? <div className="mt-4">{children}</div> : null}

        {requireEmail ? (
          <label className="mt-4 block">
            <span className={accountLabelClass}>
              {requireEmailLabel ?? "Correo de la sesión"}
            </span>
            <input
              type="email"
              autoComplete="username"
              value={emailValue}
              disabled={busy}
              onChange={(e) => setEmailValue(e.target.value)}
              className={accountInputClass}
            />
          </label>
        ) : null}

        {requirePhrase ? (
          <label className="mt-4 block">
            <span className={accountLabelClass}>
              {requirePhraseLabel ?? requirePhrase}
            </span>
            <input
              type="text"
              autoComplete="off"
              spellCheck={false}
              value={phrase}
              disabled={busy}
              onChange={(e) => setPhrase(e.target.value)}
              className={accountInputClass}
            />
          </label>
        ) : null}

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            className={cx(accountBtnGhostClass, "justify-center sm:min-w-[7rem]")}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={!canConfirm}
            onClick={onConfirm}
            className={cx(
              accountBtnPrimaryClass,
              "justify-center sm:min-w-[7rem]",
              danger && "border-ember/40 bg-ember/90 hover:bg-ember",
            )}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
