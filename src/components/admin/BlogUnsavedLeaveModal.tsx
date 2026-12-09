"use client";

import { AlertTriangle, X } from "lucide-react";
import { createPortal } from "react-dom";

import {
  accountBtnGhostClass,
  accountBtnPrimaryClass,
  cx,
} from "@/components/account/account-styles";

type Props = {
  open: boolean;
  onStay: () => void;
  onLeave: () => void;
};

export function BlogUnsavedLeaveModal({ open, onStay, onLeave }: Props) {
  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[220] flex items-end justify-center bg-void/75 p-3 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="blog-unsaved-leave-title"
      onClick={onStay}
    >
      <div
        className="w-full max-w-lg rounded-2xl border border-onSurface/12 bg-graphite p-4 shadow-glass sm:p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <span className="mb-2 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-amber-400/30 bg-amber-400/10 text-amber-300">
              <AlertTriangle className="h-5 w-5" />
            </span>
            <h2
              id="blog-unsaved-leave-title"
              className="font-display text-lg font-semibold text-heading"
            >
              Cambios sin guardar
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-steel">
              Tienes cambios sin guardar. Si sales ahora, se perderán las
              modificaciones.
            </p>
          </div>
          <button
            type="button"
            onClick={onStay}
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-onSurface/12 text-steel transition hover:border-amber-400/40 hover:text-amber-300"
            aria-label="Seguir editando"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onLeave}
            className={cx(
              accountBtnGhostClass,
              "justify-center border-ember/25 text-ember hover:border-ember/40 hover:text-ember sm:min-w-[9rem]",
            )}
          >
            Salir sin guardar
          </button>
          <button
            type="button"
            onClick={onStay}
            className={cx(accountBtnPrimaryClass, "justify-center sm:min-w-[9rem]")}
          >
            Seguir editando
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
