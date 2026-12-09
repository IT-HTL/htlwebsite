"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";

import { mainLanding, pick } from "@/data/main-landing-content";
import type { Locale } from "@/data/navigation";
import { trackLeadFormConversion } from "@/lib/google-ads";

export function MainLandingForm({ locale }: { locale: Locale }) {
  const t = mainLanding.form;
  const L = locale;
  const searchParams = useSearchParams();
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [emailError, setEmailError] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const email = String(fd.get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setEmailError(true);
      return;
    }
    setEmailError(false);
    const company = String(fd.get("company") ?? "").trim();
    fd.set("name", company || email);
    fd.set("locale", L);
    fd.set("pagePath", window.location.pathname);
    for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_content"]) {
      const v = searchParams.get(key);
      if (v) fd.set(key, v);
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/leads/palletizer-evaluation", { method: "POST", body: fd });
      if (!res.ok) throw new Error("fail");
      trackLeadFormConversion();
      setStatus("ok");
      form.reset();
    } catch {
      setStatus("err");
    }
  }

  const field =
    "w-full rounded-lg border border-[var(--ml-border)] bg-[var(--ml-input)] px-3.5 py-3 text-xs text-[var(--ml-text)] outline-none transition focus:border-[#e51a24] focus:ring-1 focus:ring-[#e51a24]";

  return (
    <form className="space-y-4" onSubmit={onSubmit}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="block text-xs font-semibold text-[var(--ml-text)]">
          {pick(t.application, L)}
          <select name="layout" required defaultValue="" className={`${field} mt-1.5`}>
            <option value="" disabled>
              {pick(t.applicationPh, L)}
            </option>
            {t.apps.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {L === "en" ? opt.en : opt.es}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold text-[var(--ml-text)]">
          {pick(t.product, L)}
          <select name="product" required defaultValue="" className={`${field} mt-1.5`}>
            <option value="" disabled>
              {pick(t.productPh, L)}
            </option>
            {t.products.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {L === "en" ? opt.en : opt.es}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-xs font-semibold text-[var(--ml-text)]">
          {pick(t.weight, L)}
          <span className="relative mt-1.5 block">
            <input name="weight" inputMode="decimal" placeholder="15" className={`${field} pr-10`} />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-[11px] text-[var(--ml-muted)]">
              kg
            </span>
          </span>
        </label>
        <label className="block text-xs font-semibold text-[var(--ml-text)]">
          {pick(t.cadence, L)}
          <span className="relative mt-1.5 block">
            <input name="boxesPerMin" placeholder="8-12" className={`${field} pr-16`} />
            <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center font-mono text-[11px] text-[var(--ml-muted)]">
              pzs/min
            </span>
          </span>
        </label>
        <label className="block text-xs font-semibold text-[var(--ml-text)]">
          {pick(t.company, L)}
          <input name="company" required placeholder={pick(t.companyPh, L)} className={`${field} mt-1.5`} />
        </label>
        <label className="block text-xs font-semibold text-[var(--ml-text)]">
          {pick(t.contact, L)}
          <input
            name="email"
            type="email"
            required
            placeholder={pick(t.contactPh, L)}
            className={`${field} mt-1.5`}
            onChange={() => setEmailError(false)}
          />
        </label>
      </div>
      {emailError ? <p className="text-xs text-[#e51a24]">{pick(t.emailHint, L)}</p> : null}
      <button className="ml-btn w-full uppercase tracking-wider" type="submit" disabled={status === "loading"}>
        {status === "loading" ? pick(t.sending, L) : pick(t.submit, L)}
        <Arrow />
      </button>
      {status === "ok" ? <p className="text-sm text-[var(--ml-text)]">{pick(t.ok, L)}</p> : null}
      {status === "err" ? <p className="text-sm text-[#e51a24]">{pick(t.err, L)}</p> : null}
    </form>
  );
}

function Arrow() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" aria-hidden>
      <path d="M14 5l7 7m0 0l-7 7m7-7H3" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
    </svg>
  );
}
