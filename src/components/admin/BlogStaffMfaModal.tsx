"use client";

import { Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";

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
  description: string;
  confirmLabel: string;
  cancelLabel: string;
  busy?: boolean;
  error?: string | null;
  onClose: () => void;
  onConfirm: (code: string) => void;
};

export function BlogStaffMfaModal({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  busy = false,
  error = null,
  onClose,
  onConfirm,
}: Props) {
  const [code, setCode] = useState("");

  useEffect(() => {
    if (open) setCode("");
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-void/70 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
    >
      <form
        className="w-full max-w-md rounded-2xl border border-onSurface/10 bg-graphite p-5 shadow-glass backdrop-blur-xl"
        onSubmit={(e) => {
          e.preventDefault();
          onConfirm(code.trim().replace(/\s+/g, ""));
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-semibold text-heading">
              {title}
            </h2>
            <p className="mt-1 text-sm text-steel">{description}</p>
          </div>
          <button
            type="button"
            className="rounded-full p-1 text-steel hover:text-frost"
            disabled={busy}
            onClick={onClose}
            aria-label={cancelLabel}
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-4">
          <label className={accountLabelClass} htmlFor="blog-mfa-code">
            Código MFA
          </label>
          <input
            id="blog-mfa-code"
            className={accountInputClass}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={code}
            onChange={(e) =>
              setCode(e.target.value.replace(/\D/g, "").slice(0, 6))
            }
            disabled={busy}
            autoFocus
          />
          {error ? <p className="mt-2 text-xs text-ember">{error}</p> : null}
        </div>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            className={cx(accountBtnGhostClass, "flex-1")}
            disabled={busy}
            onClick={onClose}
          >
            {cancelLabel}
          </button>
          <button
            type="submit"
            className={cx(accountBtnPrimaryClass, "flex-1")}
            disabled={busy || code.length !== 6}
          >
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {confirmLabel}
          </button>
        </div>
      </form>
    </div>
  );
}
