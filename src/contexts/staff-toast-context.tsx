/**
 * Toasts flotantes superiores para la consola staff HTL.
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

import { useLanguage } from "@/contexts/language-context";

export type StaffToastKind = "success" | "error" | "info" | "warning";

export type StaffToastInput = {
  kind: StaffToastKind;
  message: string;
  title?: string;
  durationMs?: number;
};

type ToastItem = StaffToastInput & { id: number };

type StaffToastContextValue = {
  pushToast: (input: StaffToastInput) => void;
};

const StaffToastContext = createContext<StaffToastContextValue | null>(null);

const DEFAULT_MS = 4500;

const KIND_STYLES: Record<
  StaffToastKind,
  { icon: typeof CheckCircle2; iconWrap: string; labelEs: string; labelEn: string }
> = {
  success: {
    icon: CheckCircle2,
    iconWrap: "border-success/35 bg-success/15 text-success",
    labelEs: "Listo",
    labelEn: "Done",
  },
  error: {
    icon: XCircle,
    iconWrap: "border-ember/35 bg-ember/15 text-ember",
    labelEs: "Error",
    labelEn: "Error",
  },
  info: {
    icon: Info,
    iconWrap: "border-accent/35 bg-accent/15 text-accent-glow",
    labelEs: "Aviso",
    labelEn: "Notice",
  },
  warning: {
    icon: AlertTriangle,
    iconWrap: "border-amber-400/35 bg-amber-400/15 text-amber-300",
    labelEs: "Atención",
    labelEn: "Warning",
  },
};

export function StaffToastProvider({ children }: { children: ReactNode }) {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduceMotion = useReducedMotion();
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const seq = useRef(0);
  const timers = useRef<Map<number, number>>(new Map());

  useEffect(() => {
    setMounted(true);
  }, []);

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) {
      window.clearTimeout(timer);
      timers.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (input: StaffToastInput) => {
      const id = ++seq.current;
      setToasts((prev) => [...prev, { id, ...input }].slice(-4));
      const ms = input.durationMs ?? DEFAULT_MS;
      const timer = window.setTimeout(() => dismiss(id), ms);
      timers.current.set(id, timer);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ pushToast }), [pushToast]);

  const portal =
    mounted && typeof document !== "undefined"
      ? createPortal(
          <div
            className="pointer-events-none fixed inset-x-0 top-0 z-[230] flex flex-col items-center gap-2 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-4"
            aria-live="polite"
          >
            <AnimatePresence initial={false}>
              {toasts.map((toast) => {
                const style = KIND_STYLES[toast.kind];
                const Icon = style.icon;
                const title =
                  toast.title ?? (L === "es" ? style.labelEs : style.labelEn);
                return (
                  <motion.div
                    key={toast.id}
                    role="status"
                    initial={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -12, scale: 0.98 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      reduceMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -8, scale: 0.98 }
                    }
                    transition={{ duration: reduceMotion ? 0.12 : 0.24 }}
                    className="pointer-events-auto flex w-full max-w-lg items-start gap-3 rounded-2xl border border-onSurface/12 bg-graphite/95 px-3.5 py-3 shadow-glass backdrop-blur-xl"
                  >
                    <span
                      className={`mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${style.iconWrap}`}
                      aria-hidden
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-steel">
                        {title}
                      </p>
                      <p className="mt-0.5 text-sm leading-relaxed text-heading">
                        {toast.message}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => dismiss(toast.id)}
                      className="rounded-lg p-1 text-steel transition hover:bg-onSurface/8 hover:text-frost"
                      aria-label={L === "es" ? "Cerrar" : "Dismiss"}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>,
          document.body,
        )
      : null;

  return (
    <StaffToastContext.Provider value={value}>
      {children}
      {portal}
    </StaffToastContext.Provider>
  );
}

export function useStaffToast() {
  const ctx = useContext(StaffToastContext);
  if (!ctx) {
    throw new Error("useStaffToast must be used within StaffToastProvider");
  }
  return ctx;
}

export function useStaffNotify() {
  const { pushToast } = useStaffToast();
  return useMemo(
    () => ({
      success: (message: string, title?: string) =>
        pushToast({ kind: "success", message, title }),
      error: (message: string, title?: string) =>
        pushToast({ kind: "error", message, title }),
      info: (message: string, title?: string) =>
        pushToast({ kind: "info", message, title }),
      warning: (message: string, title?: string) =>
        pushToast({ kind: "warning", message, title }),
    }),
    [pushToast],
  );
}
