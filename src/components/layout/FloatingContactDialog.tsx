"use client";

/**
 * Ventana de contacto del botón flotante. Misma solicitud que `/contacto`,
 * con la URL exacta capturada al abrir.
 */

import { motion, useReducedMotion } from "framer-motion";
import { Send, X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";

import { useLanguage } from "@/contexts/language-context";
import type { ContactInterestKey } from "@/data/contact-content";
import { contactCopy } from "@/data/contact-content";
import { trackLeadFormConversion } from "@/lib/google-ads";
import { htlContactPrompt } from "@/lib/htl-contact-topic";

const INTEREST_KEYS = Object.keys(contactCopy.interests) as ContactInterestKey[];

type Props = {
  open: boolean;
  pageUrl: string;
  topic?: string;
  interestKey?: ContactInterestKey | "";
  onClose: () => void;
};

function inputClass(err?: boolean) {
  return [
    "w-full min-h-11 rounded-xl border bg-onSurface/4 px-4 py-3 text-base text-frost outline-none transition sm:text-sm",
    "placeholder:text-steel/60",
    "focus:border-accent/50 focus:ring-2 focus:ring-accent/20",
    err ? "border-ember/50" : "border-onSurface/10",
  ].join(" ");
}

function pageLabel(pageUrl: string): string {
  try {
    const url = new URL(pageUrl);
    const path = `${url.pathname}${url.search}${url.hash}`;
    return path.length > 96 ? `${path.slice(0, 93)}…` : path || "/";
  } catch {
    return pageUrl;
  }
}

export function FloatingContactDialog({ open, pageUrl, topic, interestKey, onClose }: Props) {
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L = locale === "es" ? "es" : "en";
  const f = contactCopy.form;
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState(interestKey || "");
  const interestSync = useRef(interestKey || "");
  if (!open) {
    if (interestSync.current) interestSync.current = "";
  } else if (interestKey && interestSync.current !== interestKey) {
    interestSync.current = interestKey;
    setInterest(interestKey);
  }
  const [message, setMessage] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [registered, setRegistered] = useState(false);

  const dismiss = useCallback(() => {
    if (sending) return;
    onClose();
  }, [onClose, sending]);

  useEffect(() => {
    if (!open) {
      setName("");
      setCompany("");
      setEmail("");
      setPhone("");
      setInterest("");
      setMessage("");
      setFieldErrors({});
      setFormError(null);
      setRegistered(false);
      return;
    }
    if (interestKey) setInterest(interestKey);
  }, [open, interestKey]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("input, button, select, textarea")?.focus();
    });
    return () => {
      window.cancelAnimationFrame(frame);
      document.body.style.overflow = overflow;
      previous?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !sending) dismiss();
      if (event.key !== "Tab" || !panelRef.current) return;
      const items = [
        ...panelRef.current.querySelectorAll<HTMLElement>("input, button, select, textarea"),
      ].filter((item) => !item.hasAttribute("disabled"));
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, sending, dismiss]);

  if (!open || typeof document === "undefined") return null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (sending || registered) return;
    setFormError(null);
    const nextErrors: { name?: string; email?: string } = {};
    if (!name.trim()) nextErrors.name = f.invalidName[L];
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = f.invalidEmail[L];
    }
    setFieldErrors(nextErrors);
    if (nextErrors.name || nextErrors.email) {
      const id = nextErrors.name ? "float-contact-name" : "float-contact-email";
      document.getElementById(id)?.focus();
      return;
    }

    const captured = pageUrl || window.location.href;
    let pagePath = window.location.pathname;
    try {
      const url = new URL(captured);
      pagePath = `${url.pathname}${url.search}${url.hash}`;
    } catch {
      pagePath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    }

    setSending(true);
    try {
      const res = await fetch("/api/leads/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale: L,
          name: name.trim(),
          company: company.trim(),
          email: email.trim(),
          phone: phone.trim(),
          interest,
          message: message.trim(),
          pagePath,
          pageUrl: captured,
          channel: "floating",
        }),
      });
      const data = (await res.json().catch(() => null)) as { ok?: boolean } | null;
      if (!res.ok || !data?.ok) {
        setFormError(f.retry[L]);
        return;
      }
      trackLeadFormConversion();
      setRegistered(true);
    } catch {
      setFormError(f.retry[L]);
    } finally {
      setSending(false);
    }
  };

  const closeLabel = L === "es" ? "Cerrar" : "Close";
  const fromLabel = L === "es" ? "Desde esta página" : "From this page";

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label={closeLabel}
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={dismiss}
      />
      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[min(92dvh,820px)] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-onSurface/10 bg-graphite shadow-2xl sm:rounded-2xl"
        initial={reduceMotion ? false : { opacity: 0, y: 24, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={
          reduceMotion
            ? { duration: 0.15 }
            : { type: "spring", stiffness: 340, damping: 32 }
        }
      >
        <div className="h-1.5 shrink-0 bg-accent" />
        <div className="flex items-start justify-between gap-4 px-5 pb-1 pt-5 sm:px-7">
          <div className="min-w-0">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-accent">
              {contactCopy.eyebrow[L]}
            </p>
            <h2 id={titleId} className="mt-1 font-display text-xl font-semibold tracking-tight text-heading sm:text-2xl">
              {registered
                ? f.successTitle[L]
                : topic
                  ? htlContactPrompt(topic, L)
                  : contactCopy.title[L]}
            </h2>
          </div>
          <button
            type="button"
            onClick={dismiss}
            disabled={sending}
            aria-label={closeLabel}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-onSurface/10 text-steel transition hover:bg-onSurface/6 hover:text-heading disabled:opacity-50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="overflow-y-auto px-5 pb-6 pt-3 sm:px-7">
          {registered ? (
            <p role="status" className="pb-4 text-sm leading-relaxed text-steel">
              {f.successBody[L]}
            </p>
          ) : (
            <>
              <p className="text-sm text-steel">{contactCopy.subtitle[L]}</p>
              {pageUrl ? (
                <p className="mt-3 truncate rounded-xl border border-onSurface/10 bg-onSurface/4 px-3 py-2 text-xs text-steel">
                  <span className="font-semibold text-frost/80">{fromLabel}</span>
                  <span className="ml-2 font-mono text-accent-glow">{pageLabel(pageUrl)}</span>
                </p>
              ) : null}
              <div className="htl-contact-fields mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="float-contact-name" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.name[L]}
                  </label>
                  <input
                    id="float-contact-name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={fieldErrors.name ? true : undefined}
                    className={inputClass(!!fieldErrors.name)}
                  />
                  {fieldErrors.name ? (
                    <p className="mt-1.5 text-sm text-ember" role="alert">{fieldErrors.name}</p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="float-contact-company" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.company[L]}
                  </label>
                  <input
                    id="float-contact-company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className={inputClass()}
                  />
                </div>
                <div>
                  <label htmlFor="float-contact-email" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.email[L]}
                  </label>
                  <input
                    id="float-contact-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={fieldErrors.email ? true : undefined}
                    className={inputClass(!!fieldErrors.email)}
                  />
                  {fieldErrors.email ? (
                    <p className="mt-1.5 text-sm text-ember" role="alert">{fieldErrors.email}</p>
                  ) : null}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="float-contact-phone" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.phone[L]}
                  </label>
                  <input
                    id="float-contact-phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass()}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="float-contact-interest" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.interest[L]}
                  </label>
                  <select
                    id="float-contact-interest"
                    name="interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className={`${inputClass()} ${interestKey ? "htl-interest-live" : ""} appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%238b93a7%22 stroke-width=%222%22%3E%3Cpath d=%22M6 9l6 6 6-6%22/%3E%3C/svg%3E')] bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat pr-10`}
                  >
                    <option value="" disabled>
                      {f.interestPlaceholder[L]}
                    </option>
                    {INTEREST_KEYS.map((key) => (
                      <option key={key} value={key}>
                        {contactCopy.interests[key][L]}
                      </option>
                    ))}
                  </select>
                  {interestKey ? (
                    <p className="mt-1.5 text-xs text-steel">
                      {L === "es"
                        ? "Quedó según lo que estabas viendo. Puedes cambiarlo."
                        : "Set from the page you were viewing. You can change it."}
                    </p>
                  ) : null}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="float-contact-message" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.message[L]}
                  </label>
                  <textarea
                    id="float-contact-message"
                    name="message"
                    rows={4}
                    placeholder={f.messagePlaceholder[L]}
                    className={inputClass()}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
              </div>
              {formError ? (
                <p className="mt-3 text-sm text-ember" role="alert">{formError}</p>
              ) : null}
              <motion.button
                type="submit"
                disabled={sending}
                whileHover={reduceMotion || sending ? undefined : { scale: 1.02 }}
                whileTap={reduceMotion || sending ? undefined : { scale: 0.98 }}
                className="mt-5 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow disabled:opacity-60 sm:w-auto"
              >
                <Send className="h-4 w-4" />
                {sending ? f.sending[L] : f.submit[L]}
              </motion.button>
            </>
          )}
          <p className="mt-4 text-xs leading-relaxed text-steel/80">{f.privacy[L]}</p>
        </form>
      </motion.div>
    </div>,
    document.body,
  );
}
