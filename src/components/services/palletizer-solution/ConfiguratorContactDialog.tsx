"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

import {
  fieldClass,
  ghostBtnClass,
  labelClass,
  primaryBtnClass,
} from "@/components/services/palletizer-solution/ui";
import type { Locale } from "@/lib/locale-path";
import { palletizerSolution } from "@/data/palletizer-solution-content";
import { trackLeadFormConversion } from "@/lib/google-ads";

export type ConfiguratorContactPayload = {
  productType: string;
  length: string;
  width: string;
  height: string;
  weightLb: string;
  orientation: string;
  cadence: string;
  palletSize: string;
  maxHeightMm: string;
  slipSheets: string;
  stations: string;
  pattern: string;
  space: string;
  infeedExisting: string;
};

type Props = {
  open: boolean;
  locale: Locale;
  configuration: ConfiguratorContactPayload;
  onClose: () => void;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ConfiguratorContactDialog({
  open,
  locale,
  configuration,
  onClose,
}: Props) {
  const copy = palletizerSolution.configurator.recommendation.contact;
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [extension, setExtension] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  const dismiss = useCallback(() => {
    if (sending) return;
    setSent(false);
    setFailed(false);
    setErrors({});
    onClose();
  }, [onClose, sending]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => {
      panelRef.current?.querySelector<HTMLElement>("input, button")?.focus();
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
      const items = [...panelRef.current.querySelectorAll<HTMLElement>("input, button")].filter(
        (item) => !item.hasAttribute("disabled"),
      );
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

  const validate = () => {
    const next: Record<string, string> = {};
    if (name.trim().length < 2) next.name = copy.invalidName[locale];
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 7 || phone.trim().length > 40) next.phone = copy.invalidPhone[locale];
    if (extension.trim() && !/^\d{1,8}$/.test(extension.trim())) {
      next.extension = copy.invalidExtension[locale];
    }
    if (!EMAIL_RE.test(email.trim()) || email.trim().length > 180) {
      next.email = copy.invalidEmail[locale];
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async () => {
    if (sending || !validate()) return;
    setSending(true);
    setFailed(false);
    const params = new URLSearchParams(window.location.search);
    try {
      const response = await fetch("/api/leads/palletizer-evaluation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "configurator",
          locale,
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          phoneExtension: extension.trim(),
          pagePath: window.location.pathname,
          utm_source: params.get("utm_source") ?? "",
          utm_medium: params.get("utm_medium") ?? "",
          utm_campaign: params.get("utm_campaign") ?? "",
          utm_content: params.get("utm_content") ?? "",
          configurator: configuration,
        }),
      });
      if (!response.ok) throw new Error("send");
      trackLeadFormConversion();
      setSent(true);
    } catch {
      setFailed(true);
    } finally {
      setSending(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[120] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label={copy.close[locale]}
        className="absolute inset-0 bg-black/65 backdrop-blur-sm"
        onClick={dismiss}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative z-10 flex max-h-[min(92dvh,760px)] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-[rgb(var(--on-surface-rgb)/0.12)] bg-graphite shadow-2xl sm:rounded-2xl"
      >
        <div className="h-1.5 shrink-0 bg-accent" />
        <div className="flex items-start justify-between gap-4 px-5 pb-2 pt-5 sm:px-7">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-accent">
              HTL Electronics
            </p>
            <h2 id={titleId} className="mt-1 text-xl font-bold tracking-tight text-heading sm:text-2xl">
              {sent ? copy.successTitle[locale] : copy.title[locale]}
            </h2>
          </div>
          <button
            type="button"
            onClick={dismiss}
            disabled={sending}
            className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted transition hover:bg-[rgb(var(--on-surface-rgb)/0.06)] hover:text-heading disabled:opacity-40"
            aria-label={copy.close[locale]}
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-7 sm:pb-7">
          {sent ? (
            <div className="space-y-5 pb-1">
              <p className="text-sm leading-relaxed text-muted">{copy.successBody[locale]}</p>
              <button type="button" onClick={dismiss} className={`${primaryBtnClass} w-full`}>
                {copy.close[locale]}
              </button>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                void submit();
              }}
            >
              <p className="text-sm leading-relaxed text-muted">{copy.body[locale]}</p>
              <div>
                <label className={labelClass} htmlFor="cfg-contact-name">
                  {copy.name[locale]}
                </label>
                <input
                  id="cfg-contact-name"
                  name="name"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className={`${fieldClass} !text-base`}
                  maxLength={120}
                  required
                />
                {errors.name ? <p className="mt-1 text-xs text-accent">{errors.name}</p> : null}
              </div>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_8.5rem]">
                <div>
                  <label className={labelClass} htmlFor="cfg-contact-phone">
                    {copy.phone[locale]}
                  </label>
                  <input
                    id="cfg-contact-phone"
                    name="tel"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className={`${fieldClass} !text-base`}
                    maxLength={40}
                    required
                  />
                  {errors.phone ? <p className="mt-1 text-xs text-accent">{errors.phone}</p> : null}
                </div>
                <div>
                  <label className={labelClass} htmlFor="cfg-contact-ext">
                    {copy.extension[locale]}
                    <span className="ml-1 font-medium normal-case tracking-normal text-muted">
                      ({copy.optional[locale]})
                    </span>
                  </label>
                  <input
                    id="cfg-contact-ext"
                    name="tel-extension"
                    inputMode="numeric"
                    autoComplete="tel-extension"
                    value={extension}
                    onChange={(event) => setExtension(event.target.value.replace(/\D/g, "").slice(0, 8))}
                    className={`${fieldClass} !text-base`}
                    maxLength={8}
                  />
                  {errors.extension ? (
                    <p className="mt-1 text-xs text-accent">{errors.extension}</p>
                  ) : null}
                </div>
              </div>
              <div>
                <label className={labelClass} htmlFor="cfg-contact-email">
                  {copy.email[locale]}
                </label>
                <input
                  id="cfg-contact-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className={`${fieldClass} !text-base`}
                  maxLength={180}
                  required
                />
                {errors.email ? <p className="mt-1 text-xs text-accent">{errors.email}</p> : null}
              </div>
              {failed ? (
                <p role="alert" className="text-sm text-accent">
                  {copy.error[locale]}
                </p>
              ) : null}
              <div className="flex flex-col-reverse gap-3 pt-1 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={dismiss}
                  disabled={sending}
                  className={`${ghostBtnClass} w-full sm:w-auto`}
                >
                  {copy.cancel[locale]}
                </button>
                <button type="submit" disabled={sending} className={`${primaryBtnClass} w-full sm:w-auto`}>
                  {sending ? copy.sending[locale] : copy.submit[locale]}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
