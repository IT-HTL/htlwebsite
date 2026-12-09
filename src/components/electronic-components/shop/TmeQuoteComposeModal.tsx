/**
 * Vista previa nativa del mensaje de cotización TME (editable).
 * El bloque admin (MPN/stock) no se muestra al cliente; se adjunta al enviar.
 */

"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  BadgePercent,
  CheckCircle2,
  Loader2,
  Lock,
  Mail,
  UserRoundPlus,
  UserPlus,
  X,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";

import { useAuth } from "@/contexts/auth-context";
import { useLanguage } from "@/contexts/language-context";
import { ecShopCopy } from "@/data/ec-shop-content";
import type { EcShopProduct } from "@/data/ec-shop-types";
import type { Locale } from "@/data/navigation";
import {
  defaultQuoteCustomerMessage,
  resolveQuoteMessageCatalog,
} from "@/lib/tme-quote-message";

const eas = [0.16, 1, 0.3, 1] as const;

export type TmeQuoteComposeLine = {
  product: EcShopProduct;
  qty: number;
};

type Props = {
  open: boolean;
  onClose: () => void;
  lines: TmeQuoteComposeLine[];
  onSent?: () => void;
  /** Felicitación tras subir la constancia. El envío permanece bloqueado. */
  celebrate?: boolean;
  unlockSeconds?: number;
};

const CONFETTI_COLORS = ["#ff4d6d", "#ffd166", "#06d6a0", "#4cc9f0", "#f72585", "#ffffff"];

function ConfettiBurst({ active }: { active: boolean }) {
  const reduceMotion = useReducedMotion();
  const pieces = useMemo(
    () =>
      Array.from({ length: 42 }, (_, index) => ({
        id: index,
        left: (index * 17) % 100,
        delay: (index % 7) * 0.08,
        duration: 1.8 + (index % 5) * 0.25,
        rotate: (index * 47) % 360,
        color: CONFETTI_COLORS[index % CONFETTI_COLORS.length],
        size: 6 + (index % 4) * 2,
      })),
    [],
  );
  if (!active || reduceMotion) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-[2] overflow-hidden" aria-hidden>
      {pieces.map((piece) => (
        <motion.span
          key={piece.id}
          className="absolute top-0 block rounded-sm"
          style={{
            left: `${piece.left}%`,
            width: piece.size,
            height: piece.size * 1.45,
            background: piece.color,
          }}
          initial={{ y: -24, opacity: 1, rotate: 0 }}
          animate={{ y: "105vh", opacity: [1, 1, 0], rotate: piece.rotate + 240 }}
          transition={{ duration: piece.duration, delay: piece.delay, ease: "easeIn" }}
        />
      ))}
    </div>
  );
}

export function TmeQuoteComposeModal({
  open,
  onClose,
  lines,
  onSent,
  celebrate = false,
  unlockSeconds = 0,
}: Props) {
  const { locale } = useLanguage();
  const L: Locale = locale === "es" ? "es" : "en";
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [message, setMessage] = useState("");
  const [guestEmail, setGuestEmail] = useState("");
  const [guestName, setGuestName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [mailPending, setMailPending] = useState(false);
  const [remain, setRemain] = useState(0);

  const lineCount = lines.length;
  const needsGuestEmail = !user?.email;
  const hasTme = lines.some((l) => Boolean(l.product.tmeSource));
  const hasNonTme = lines.some((l) => !l.product.tmeSource);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;
    const catalog = resolveQuoteMessageCatalog(
      lines.map((l) => ({ tmeSource: Boolean(l.product.tmeSource) })),
    );
    setMessage(defaultQuoteCustomerMessage(L, catalog));
    setGuestEmail("");
    setGuestName("");
    setError(null);
    setSent(false);
    setMailPending(false);
    setBusy(false);
  }, [open, L, lines]);

  useEffect(() => {
    if (!open || unlockSeconds <= 0) {
      setRemain(0);
      return;
    }
    setRemain(unlockSeconds);
    let left = unlockSeconds;
    const id = window.setInterval(() => {
      left -= 1;
      const next = Math.max(0, left);
      setRemain(next);
      if (next <= 0) window.clearInterval(id);
    }, 1000);
    return () => window.clearInterval(id);
  }, [open, unlockSeconds]);

  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopImmediatePropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      document.documentElement.style.overflow = prev;
      window.removeEventListener("keydown", onKey, true);
    };
  }, [open, onClose]);

  const copy = useMemo(
    () => ({
      eyebrow: {
        es:
          hasTme && !hasNonTme
            ? "Cotización TME × HTL"
            : hasTme
              ? "Cotización HTL × TME"
              : "Cotización HTL",
        en:
          hasTme && !hasNonTme
            ? "TME × HTL quote"
            : hasTme
              ? "HTL × TME quote"
              : "HTL quote",
      },
      title: {
        es: "Revisa y envía tu solicitud",
        en: "Review and send your request",
      },
      lead: {
        es: "Edita solo el mensaje de cotización. Al enviar, HTL recibe tu solicitud con los datos del producto para responderte.",
        en: "Edit only the quote message. When you send, HTL receives your request with the product data to reply.",
      },
      messageLabel: {
        es: "Tu mensaje",
        en: "Your message",
      },
      hint: {
        es:
          lineCount <= 1
            ? "Se adjuntará 1 producto a la solicitud interna (no editable aquí)."
            : `Se adjuntarán ${lineCount} productos a la solicitud interna (no editables aquí).`,
        en:
          lineCount <= 1
            ? "1 product will be attached to the internal request (not editable here)."
            : `${lineCount} products will be attached to the internal request (not editable here).`,
      },
      guestEmail: { es: "Tu correo para respuesta", en: "Your reply email" },
      guestName: { es: "Nombre (opcional)", en: "Name (optional)" },
      guestRecoEyebrow: {
        es: "Recomendado",
        en: "Recommended",
      },
      guestRecoTitle: {
        es: "Regístrate como cliente HTL",
        en: "Register as an HTL customer",
      },
      guestRecoLead: {
        es: "Puedes cotizar como invitado. Con cuenta, el proceso es más rápido y accedes a beneficios exclusivos.",
        en: "You can quote as a guest. With an account, the process is faster and you unlock exclusive benefits.",
      },
      guestRecoBenefits: {
        es: [
          "Descuentos y ofertas especiales activas en tu panel",
          "Cotizaciones más ágiles con tus datos y envío ya guardados",
          "Seguimiento más claro de solicitudes con el equipo HTL",
        ],
        en: [
          "Discounts and special offers ready in your account panel",
          "Faster quotes with your profile and shipping details saved",
          "Clearer follow-up on requests with the HTL team",
        ],
      },
      guestRecoCta: {
        es: "Crear cuenta",
        en: "Create account",
      },
      guestRecoLogin: {
        es: "Ya tengo cuenta",
        en: "I already have an account",
      },
      send: { es: "Enviar cotización", en: "Send quote" },
      cancel: { es: "Cancelar", en: "Cancel" },
      successTitle: {
        es: "Solicitud enviada",
        en: "Request sent",
      },
      successBody: {
        es: "Recibimos tu cotización. Te enviamos un correo de confirmación: el equipo de HTL revisará tus productos y te responderá en un plazo no mayor a 3 días.",
        en: "We received your quote. We sent you a confirmation email: the HTL team will review your products and reply within 3 days.",
      },
      savedBody: {
        es: "Tu cotización quedó registrada en HTL. El correo de confirmación puede tardar unos minutos. Revisaremos tus productos y te responderemos en un plazo no mayor a 3 días.",
        en: "Your quote is saved at HTL. The confirmation email may take a few minutes. We will review your products and reply within 3 days.",
      },
      close: { es: "Cerrar", en: "Close" },
      errors: {
        short: {
          es: "Escribe un mensaje un poco más completo.",
          en: "Please write a slightly longer message.",
        },
        email: {
          es: "Indica un correo válido para poder responderte.",
          en: "Enter a valid email so we can reply.",
        },
        fail: {
          es: "No pudimos enviar la cotización. Intenta de nuevo en unos segundos.",
          en: "We could not send the quote. Please try again in a few seconds.",
        },
      },
    }),
    [lineCount, hasTme, hasNonTme],
  );

  async function submit() {
    setError(null);
    if (remain > 0) return;
    if (message.trim().length < 12) {
      setError(copy.errors.short[L]);
      return;
    }
    if (needsGuestEmail && !guestEmail.includes("@")) {
      setError(copy.errors.email[L]);
      return;
    }
    setBusy(true);
    try {
      const payload = {
        locale: L,
        message: message.trim(),
        customerEmail: needsGuestEmail ? guestEmail.trim() : undefined,
        customerName: needsGuestEmail ? guestName.trim() || undefined : undefined,
        lines: lines.map(({ product, qty }) => ({
          name: product.name[L],
          mpn: product.mpn,
          sku: product.sku,
          brand: product.brand,
          qty,
          stockQuantity: product.stockQuantity ?? null,
          stockLabel: ecShopCopy.stock[product.stock][L],
          tmeSource: Boolean(product.tmeSource),
          imageUrl: product.imageSrc ?? null,
        })),
      };
      const res = await fetch("/api/tme/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        emailSent?: boolean;
        customerEmailSent?: boolean;
      };
      if (!res.ok || !data.ok) {
        if (data.error === "fiscal_required") {
          setError(
            L === "es"
              ? "Sube tu constancia de situación fiscal antes de enviar la cotización."
              : "Upload your tax status certificate before sending the quote.",
          );
        } else if (data.error === "unauthorized") {
          setError(
            L === "es"
              ? "Inicia sesión para enviar la cotización."
              : "Sign in to send the quote.",
          );
        } else {
          setError(copy.errors.fail[L]);
        }
        return;
      }
      setMailPending(data.customerEmailSent === false);
      setSent(true);
      onSent?.();
    } catch {
      setError(copy.errors.fail[L]);
    } finally {
      setBusy(false);
    }
  }

  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          className="tme-page fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <button
            type="button"
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            aria-label={copy.cancel[L]}
            onClick={onClose}
          />
          <ConfettiBurst active={open && celebrate && !sent} />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="tme-quote-compose-title"
            initial={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 36, scale: 0.97 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reduceMotion ? { opacity: 0 } : { opacity: 0, y: 20, scale: 0.98 }
            }
            transition={{ duration: 0.32, ease: eas }}
            className="relative mx-3 flex max-h-[min(96vh,920px)] w-[calc(100%-1.5rem)] max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-onSurface/10 bg-graphite shadow-2xl sm:mx-0 sm:w-full sm:rounded-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative shrink-0 overflow-hidden border-b border-onSurface/10 bg-gradient-to-br from-accent/[0.14] via-graphite to-void px-5 pb-4 pt-5 sm:px-7 sm:pb-5 sm:pt-6">
              <div
                className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-accent/[0.16] blur-3xl"
                aria-hidden
              />
              <button
                type="button"
                onClick={onClose}
                className="absolute right-4 top-4 rounded-lg border border-onSurface/10 bg-void/60 p-2 text-steel backdrop-blur-sm hover:text-frost"
                aria-label={copy.cancel[L]}
              >
                <X className="h-4 w-4" />
              </button>

              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.22em] text-accent-glow">
                {copy.eyebrow[L]}
              </p>
              <h2
                id="tme-quote-compose-title"
                className="mt-2 max-w-[88%] font-display text-xl font-semibold tracking-tight text-heading sm:text-2xl"
              >
                {sent ? copy.successTitle[L] : copy.title[L]}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-steel">
                {sent
                  ? mailPending
                    ? copy.savedBody[L]
                    : copy.successBody[L]
                  : celebrate
                    ? L === "es"
                      ? "Completaste los pasos para continuar tu compra. Ya puedes enviar tu cotización."
                      : "You completed the steps to continue your purchase. You can send your quote now."
                    : copy.lead[L]}
              </p>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4 sm:overflow-visible sm:px-6 sm:py-5">
              {sent ? (
                <div className="flex flex-col items-center rounded-2xl border border-success/30 bg-success/[0.08] px-5 py-10 text-center">
                  <CheckCircle2 className="h-10 w-10 text-success" aria-hidden />
                  <p className="mt-4 text-sm leading-relaxed text-frost">
                    {mailPending ? copy.savedBody[L] : copy.successBody[L]}
                  </p>
                </div>
              ) : (
                <div
                  className={
                    needsGuestEmail
                      ? "grid gap-4 lg:grid-cols-2 lg:items-start lg:gap-5"
                      : "space-y-4"
                  }
                >
                  <div className="rounded-2xl border border-onSurface/10 bg-void/45 p-4 shadow-glass sm:p-5">
                    <div className="mb-3 flex items-center gap-2">
                      <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-accent/30 bg-accent/10 text-accent-glow">
                        <Mail className="h-4 w-4" aria-hidden />
                      </span>
                      <div>
                        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-glow">
                          {L === "es" ? "Vista previa" : "Preview"}
                        </p>
                        <p className="text-xs text-steel">{copy.messageLabel[L]}</p>
                      </div>
                    </div>
                    <label className="sr-only" htmlFor="tme-quote-message">
                      {copy.messageLabel[L]}
                    </label>
                    <textarea
                      id="tme-quote-message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      rows={needsGuestEmail ? 7 : 10}
                      className={`w-full resize-y rounded-xl border border-onSurface/12 bg-graphite/60 px-3.5 py-3 text-sm leading-relaxed text-frost outline-none transition focus:border-accent/40 focus:ring-1 focus:ring-accent/25 ${
                        needsGuestEmail ? "min-h-[140px]" : "min-h-[180px]"
                      }`}
                    />
                    <p className="mt-3 text-xs leading-relaxed text-steel">
                      {copy.hint[L]}
                    </p>
                  </div>

                  {needsGuestEmail ? (
                    <div className="space-y-3">
                      <aside
                        className="relative overflow-hidden rounded-2xl border border-accent/25 bg-gradient-to-br from-accent/[0.12] via-void/50 to-graphite/70 p-4 shadow-glass sm:p-5"
                        aria-label={copy.guestRecoTitle[L]}
                      >
                        <div
                          className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full bg-accent/20 blur-2xl"
                          aria-hidden
                        />
                        <div className="relative flex items-start gap-3">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-accent/35 bg-accent/15 text-accent-glow">
                            <UserRoundPlus className="h-4 w-4" aria-hidden />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-accent-glow">
                              {copy.guestRecoEyebrow[L]}
                            </p>
                            <h3 className="mt-1 font-display text-base font-semibold tracking-tight text-heading sm:text-lg">
                              {copy.guestRecoTitle[L]}
                            </h3>
                            <p className="mt-1.5 text-xs leading-relaxed text-steel sm:text-sm">
                              {copy.guestRecoLead[L]}
                            </p>
                            <ul className="mt-3 space-y-2">
                              {(
                                [
                                  {
                                    icon: BadgePercent,
                                    text: copy.guestRecoBenefits[L][0],
                                  },
                                  {
                                    icon: Zap,
                                    text: copy.guestRecoBenefits[L][1],
                                  },
                                  {
                                    icon: UserPlus,
                                    text: copy.guestRecoBenefits[L][2],
                                  },
                                ] as const
                              ).map(({ icon: Icon, text }) => (
                                <li
                                  key={text}
                                  className="flex items-start gap-2 text-xs leading-snug text-frost/90 sm:text-[13px]"
                                >
                                  <Icon
                                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent-glow"
                                    aria-hidden
                                  />
                                  <span>{text}</span>
                                </li>
                              ))}
                            </ul>
                            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center">
                              <Link
                                href="/cuenta/registro"
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-accent px-4 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
                              >
                                <UserPlus className="h-4 w-4" aria-hidden />
                                {copy.guestRecoCta[L]}
                              </Link>
                              <Link
                                href="/cuenta/login"
                                className="inline-flex min-h-11 items-center justify-center rounded-full border border-onSurface/14 bg-onSurface/[0.04] px-4 text-sm font-semibold text-frost transition hover:border-accent/35 hover:text-accent-glow"
                              >
                                {copy.guestRecoLogin[L]}
                              </Link>
                            </div>
                          </div>
                        </div>
                      </aside>

                      <div className="grid gap-3">
                        <div>
                          <label
                            htmlFor="tme-quote-guest-email"
                            className="font-mono text-[10px] font-semibold uppercase tracking-wider text-steel"
                          >
                            {copy.guestEmail[L]}
                          </label>
                          <input
                            id="tme-quote-guest-email"
                            type="email"
                            required
                            value={guestEmail}
                            onChange={(e) => setGuestEmail(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-onSurface/12 bg-void/50 px-3.5 py-2.5 text-sm text-frost outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/25"
                          />
                        </div>
                        <div>
                          <label
                            htmlFor="tme-quote-guest-name"
                            className="font-mono text-[10px] font-semibold uppercase tracking-wider text-steel"
                          >
                            {copy.guestName[L]}
                          </label>
                          <input
                            id="tme-quote-guest-name"
                            type="text"
                            value={guestName}
                            onChange={(e) => setGuestName(e.target.value)}
                            className="mt-1.5 w-full rounded-xl border border-onSurface/12 bg-void/50 px-3.5 py-2.5 text-sm text-frost outline-none focus:border-accent/40 focus:ring-1 focus:ring-accent/25"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="rounded-xl border border-onSurface/10 bg-onSurface/[0.03] px-3.5 py-3 text-xs text-steel">
                      {L === "es" ? "Responderemos a" : "We will reply to"}{" "}
                      <span className="font-semibold text-frost">
                        {user?.email}
                      </span>
                    </p>
                  )}

                  {error ? (
                    <p
                      className={`rounded-xl border border-ember/35 bg-ember/[0.1] px-3.5 py-3 text-sm text-ember ${
                        needsGuestEmail ? "lg:col-span-2" : ""
                      }`}
                    >
                      {error}
                    </p>
                  ) : null}
                </div>
              )}
            </div>

            <div className="flex shrink-0 flex-col gap-2 border-t border-onSurface/10 bg-void/40 p-4 sm:flex-row sm:p-5">
              {sent ? (
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-accent px-5 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow"
                >
                  {copy.close[L]}
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={busy}
                    className="order-2 inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-onSurface/14 bg-onSurface/4 px-5 text-sm font-semibold text-steel transition hover:border-onSurface/25 hover:text-frost sm:order-1"
                  >
                    {copy.cancel[L]}
                  </button>
                  <button
                    type="button"
                    onClick={() => void submit()}
                    disabled={busy || lineCount === 0 || remain > 0}
                    aria-disabled={remain > 0}
                    className={`order-1 inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-full bg-accent px-5 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow disabled:opacity-50 sm:order-2 ${
                      remain === 0 && unlockSeconds > 0
                        ? "animate-[pulse_0.6s_ease-out_1]"
                        : ""
                    }`}
                  >
                    {busy ? (
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
                    ) : remain > 0 ? (
                      <Lock className="h-4 w-4" aria-hidden />
                    ) : (
                      <Mail className="h-4 w-4" aria-hidden />
                    )}
                    {remain > 0
                      ? `${L === "es" ? "Solicitar cotización" : "Request quote"} (${remain})`
                      : celebrate
                        ? L === "es"
                          ? "Solicitar cotización"
                          : "Request quote"
                        : copy.send[L]}
                  </button>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
