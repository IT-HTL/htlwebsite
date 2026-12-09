"use client";

/**
 * Formulario de contacto: la solicitud se registra en el sitio.
 * `inputClass` centraliza tokens de campo; `INTEREST_KEYS` debe coincidir con keys de `interests`.
 */

import { motion, useReducedMotion } from "framer-motion";
import {
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";
import Link from "next/link";
import type { FormEvent } from "react";
import { Suspense, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";

import { useLanguage } from "@/contexts/language-context";
import type { ContactInterestKey } from "@/data/contact-content";
import { contactCopy } from "@/data/contact-content";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE_DISPLAY,
  CONTACT_PHONE_E164,
  whatsappChatHref,
} from "@/lib/constants";
import {
  buildCertificationContactMessage,
  CERTIFICATION_CONTACT_INTEREST,
} from "@/lib/contact-utils";
import { trackLeadFormConversion } from "@/lib/google-ads";

const INTEREST_KEYS = Object.keys(
  contactCopy.interests,
) as ContactInterestKey[];

function inputClass(err?: boolean) {
  return [
    "w-full min-h-11 rounded-xl border bg-onSurface/4 px-4 py-3 text-base text-frost outline-none transition sm:text-sm",
    "placeholder:text-steel/60",
    "focus:border-accent/50 focus:ring-2 focus:ring-accent/20",
    err ? "border-ember/50" : "border-onSurface/10",
  ].join(" ");
}

export function ContactPageClient() {
  return (
    <Suspense
      fallback={
        <div className="relative flex-1 min-h-[50vh]" aria-hidden />
      }
    >
      <ContactPageForm />
    </Suspense>
  );
}

function ContactPageForm() {
  const searchParams = useSearchParams();
  const { locale } = useLanguage();
  const reduceMotion = useReducedMotion();
  const L = locale === "es" ? "es" : "en";
  const [formError, setFormError] = useState<string | null>(null);

  const interestParam = searchParams.get("interest");
  const certParam = searchParams.get("cert");
  const cupoParam = searchParams.get("cupo");
  const cupoNumber = cupoParam ? Number.parseInt(cupoParam, 10) : undefined;
  const certificationCapacity =
    cupoNumber && Number.isFinite(cupoNumber) && cupoNumber > 0
      ? cupoNumber
      : undefined;

  const prefilledInterest = useMemo(() => {
    if (
      interestParam &&
      interestParam in contactCopy.interests
    ) {
      return interestParam as ContactInterestKey;
    }
    return "";
  }, [interestParam]);

  const prefilledMessage = useMemo(() => {
    if (!certParam) return "";
    if (
      interestParam === CERTIFICATION_CONTACT_INTEREST ||
      prefilledInterest === CERTIFICATION_CONTACT_INTEREST
    ) {
      return buildCertificationContactMessage(
        certParam,
        L,
        certificationCapacity,
      );
    }
    return certParam;
  }, [certParam, interestParam, prefilledInterest, L, certificationCapacity]);

  const [name, setName] = useState("");
  const [company, setCompany] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [interest, setInterest] = useState<string>(prefilledInterest);
  const [message, setMessage] = useState(prefilledMessage);
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string }>({});
  const [sending, setSending] = useState(false);
  const [registered, setRegistered] = useState(false);

  useEffect(() => {
    setMessage(prefilledMessage);
  }, [prefilledMessage]);

  useEffect(() => {
    if (prefilledInterest) setInterest(prefilledInterest);
  }, [prefilledInterest]);

  useEffect(() => {
    if (!certParam && !interestParam) return;
    document.getElementById("contact-form")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }, [certParam, interestParam]);

  const t = contactCopy;
  const c = t.channels;
  const f = t.form;

  const waHref = whatsappChatHref(L);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending || registered) return;
    setFormError(null);
    const nextErrors: { name?: string; email?: string } = {};
    if (!name.trim()) nextErrors.name = f.invalidName[L];
    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      nextErrors.email = f.invalidEmail[L];
    }
    setFieldErrors(nextErrors);
    const first = nextErrors.name ? "name" : nextErrors.email ? "email" : null;
    if (first) {
      document.getElementById(first)?.focus();
      return;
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
          pagePath: `${window.location.pathname}${window.location.search}${window.location.hash}`,
          pageUrl: window.location.href,
          channel: "page",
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

  return (
    <div className="relative flex-1">
      <div className="pointer-events-none absolute left-1/2 top-0 h-[min(55vh,420px)] w-[min(96vw,720px)] -translate-x-1/2 rounded-full bg-accent/12 blur-[110px]" />
      <div className="pointer-events-none absolute inset-0 bg-grid-faint bg-grid opacity-[0.15]" />

      <div className="relative mx-auto min-w-0 max-w-6xl px-3 py-14 sm:px-4 sm:py-24 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-3xl"
        >
          <p className="font-mono text-xs uppercase tracking-[0.18em] text-accent-glow sm:tracking-[0.28em]">
            {t.eyebrow[L]}
          </p>
          <h1 className="mt-3 font-display text-2xl font-semibold tracking-tight text-heading sm:text-3xl md:text-4xl lg:text-5xl">
            {t.title[L]}
          </h1>
          <p className="mt-4 text-base text-steel sm:text-lg">{t.subtitle[L]}</p>
        </motion.div>

        <div className="mt-12 grid gap-8 sm:mt-14 lg:grid-cols-5 lg:gap-10">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08, duration: 0.45 }}
            className="lg:col-span-3"
          >
            <form
              id="contact-form"
              onSubmit={handleSubmit}
              noValidate
              className="rounded-2xl border border-onSurface/10 bg-graphite/45 p-5 shadow-glass backdrop-blur-2xl sm:p-8"
            >
              {registered ? (
                <div role="status" className="py-6">
                  <p className="font-display text-xl font-semibold text-heading">{f.successTitle[L]}</p>
                  <p className="mt-3 text-sm leading-relaxed text-steel">{f.successBody[L]}</p>
                </div>
              ) : null}
              <div className={registered ? "hidden" : "grid gap-4 sm:grid-cols-2"}>
                <div className="sm:col-span-2">
                  <label htmlFor="name" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.name[L]}
                  </label>
                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={fieldErrors.name ? true : undefined}
                    className={inputClass(!!fieldErrors.name)}
                  />
                  {fieldErrors.name ? (
                    <p id="name-error" className="mt-1.5 text-sm text-ember" role="alert">{fieldErrors.name}</p>
                  ) : null}
                </div>
                <div>
                  <label htmlFor="company" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.company[L]}
                  </label>
                  <input
                    id="company"
                    name="company"
                    type="text"
                    autoComplete="organization"
                    value={company}
                    onChange={(e) => setCompany(e.target.value)}
                    className={inputClass()}
                  />
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.email[L]}
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    aria-invalid={fieldErrors.email ? true : undefined}
                    className={inputClass(!!fieldErrors.email)}
                  />
                  {fieldErrors.email ? (
                    <p id="email-error" className="mt-1.5 text-sm text-ember" role="alert">{fieldErrors.email}</p>
                  ) : null}
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="phone" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.phone[L]}
                  </label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className={inputClass()}
                  />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="interest" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.interest[L]}
                  </label>
                  <select
                    id="interest"
                    name="interest"
                    value={interest}
                    onChange={(e) => setInterest(e.target.value)}
                    className={`${inputClass()} appearance-none bg-[url('data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%2220%22 height=%2220%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%238b93a7%22 stroke-width=%222%22%3E%3Cpath d=%22M6 9l6 6 6-6%22/%3E%3C/svg%3E')] bg-[length:1.25rem] bg-[right_0.75rem_center] bg-no-repeat pr-10`}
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
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="message" className="mb-1.5 block text-xs font-medium text-steel">
                    {f.message[L]}
                  </label>
                  <textarea
                    id="message"
                    name="message"
                    rows={5}
                    placeholder={f.messagePlaceholder[L]}
                    className={inputClass()}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
              </div>

              {formError && (
                <p className="mt-3 text-sm text-ember" role="alert">
                  {formError}
                </p>
              )}

              <div className={registered ? "hidden" : "mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between"}>
                  <motion.button
                  type="submit"
                  disabled={sending || registered}
                  whileHover={reduceMotion || sending ? undefined : { scale: 1.02 }}
                  whileTap={reduceMotion || sending ? undefined : { scale: 0.98 }}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-bold text-void shadow-accent-glow transition hover:bg-accent-glow disabled:opacity-60 sm:w-auto"
                >
                  <Send className="h-4 w-4" />
                  {sending ? f.sending[L] : f.submit[L]}
                </motion.button>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-steel/80">
                {f.privacy[L]}
              </p>
            </form>
          </motion.div>

          <motion.aside
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.14, duration: 0.45 }}
            className="flex flex-col gap-4 lg:col-span-2"
          >
            <div className="rounded-2xl border border-onSurface/10 bg-graphite/40 p-6 shadow-glass backdrop-blur-xl">
              <h2 className="font-display text-lg font-semibold text-heading">
                {c.title[L]}
              </h2>
              <ul className="mt-5 space-y-4 text-sm">
                <li>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-onSurface/4"
                  >
                    <MessageCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#25D366]" />
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-steel">
                        {c.whatsapp[L]}
                      </span>
                      <span className="text-frost group-hover:text-accent-glow">
                        WhatsApp · HTL
                      </span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-onSurface/4"
                  >
                    <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-steel">
                        {c.email[L]}
                      </span>
                      <span className="break-all text-frost group-hover:text-accent-glow">
                        {CONTACT_EMAIL}
                      </span>
                    </span>
                  </a>
                </li>
                <li>
                  <a
                    href={`tel:+${CONTACT_PHONE_E164}`}
                    className="group flex items-start gap-3 rounded-xl p-2 transition hover:bg-onSurface/4"
                  >
                    <Phone className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-wide text-steel">
                        {c.phone[L]}
                      </span>
                      <span className="text-frost group-hover:text-accent-glow">
                        {CONTACT_PHONE_DISPLAY}
                      </span>
                    </span>
                  </a>
                </li>
                <li className="flex items-start gap-3 rounded-xl p-2">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-steel">
                      {c.location[L]}
                    </span>
                    <span className="text-frost/90">{c.locationValue[L]}</span>
                  </span>
                </li>
                <li className="flex items-start gap-3 rounded-xl p-2">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
                  <span>
                    <span className="block text-xs font-semibold uppercase tracking-wide text-steel">
                      {c.hours[L]}
                    </span>
                    <span className="text-frost/90">{c.hoursValue[L]}</span>
                  </span>
                </li>
              </ul>
            </div>

            <Link
              href="/"
              className="text-sm font-medium text-steel transition hover:text-accent-glow"
            >
              ← {L === "es" ? "Volver al inicio" : "Back to home"}
            </Link>
          </motion.aside>
        </div>
      </div>
    </div>
  );
}
