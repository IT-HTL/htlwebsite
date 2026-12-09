"use client";

import { motion, useReducedMotion } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { FormEvent, useEffect, useState } from "react";

import { IconLock, IconPaperclip } from "@/components/home/palletizer/icons";
import { useLanguage } from "@/contexts/language-context";
import { trackLeadFormConversion } from "@/lib/google-ads";
import {
  PALLETIZER_EVALUATION_HREF,
  PALLETIZER_EVALUATION_SECTION_ID,
  palletizerLanding,
} from "@/data/palletizer-landing-content";

const inputClass =
  "mt-1.5 min-h-[44px] w-full rounded-[6px] border-0 bg-white px-3 py-2.5 text-base text-[#1a1a1a] outline-none ring-0 placeholder:text-[#999] focus:ring-2 focus:ring-[#C41E24]/40 sm:text-sm";
const labelClass =
  "text-keep-white block text-xs font-medium text-white/90";

export function EvaluationForm() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const searchParams = useSearchParams();
  const t = palletizerLanding.form;

  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">(
    "idle",
  );
  const [fileName, setFileName] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.location.hash !== PALLETIZER_EVALUATION_HREF) return;
    requestAnimationFrame(() => {
      document
        .getElementById(PALLETIZER_EVALUATION_SECTION_ID)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    fd.set("locale", L);
    fd.set(
      "pagePath",
      typeof window !== "undefined" ? window.location.pathname : "/",
    );
    for (const key of [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
    ]) {
      const v = searchParams.get(key);
      if (v) fd.set(key, v);
    }

    setStatus("loading");
    try {
      const res = await fetch("/api/leads/palletizer-evaluation", {
        method: "POST",
        body: fd,
      });
      if (!res.ok) throw new Error("fail");
      trackLeadFormConversion();
      setStatus("ok");
      form.reset();
      setFileName(null);
    } catch {
      setStatus("err");
    }
  }

  return (
    <section
      id={PALLETIZER_EVALUATION_SECTION_ID}
      className="scroll-mt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset))] bg-[#1f1f1f] px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
    >
      <motion.div
        className="mx-auto max-w-[1440px]"
        initial={reduce ? false : { opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.12 }}
        transition={{ duration: 0.45 }}
      >
        <form onSubmit={onSubmit} encType="multipart/form-data">
          <div className="grid gap-8 lg:grid-cols-[minmax(0,0.32fr)_minmax(0,0.68fr)] lg:gap-10">
            <div>
              <h2 className="font-display text-[clamp(1.35rem,2vw,1.85rem)] font-bold uppercase leading-[1.15] tracking-wide text-[#C41E24]">
                {t.title[L]}
              </h2>
              <p className="text-keep-white mt-3 text-sm leading-relaxed text-white/80">
                {t.body[L]}
              </p>
              <p className="text-keep-white mt-8 flex items-center gap-2 text-xs text-white/60">
                <IconLock size={14} color="rgba(255,255,255,0.6)" />
                {t.confidential[L]}
              </p>
            </div>

            <div>
              {/* Contact row */}
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <label className={labelClass}>
                  {t.fields.name[L]} *
                  <input name="name" required className={inputClass} autoComplete="name" />
                </label>
                <label className={labelClass}>
                  {t.fields.email[L]} *
                  <input
                    name="email"
                    type="email"
                    required
                    className={inputClass}
                    autoComplete="email"
                  />
                </label>
                <label className={labelClass}>
                  {t.fields.company[L]}
                  <input
                    name="company"
                    className={inputClass}
                    autoComplete="organization"
                  />
                </label>
                <label className={labelClass}>
                  {t.fields.phone[L]}
                  <input
                    name="phone"
                    type="tel"
                    className={inputClass}
                    autoComplete="tel"
                  />
                </label>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <label className={labelClass}>
                  {t.fields.product[L]}
                  <select name="product" className={inputClass} defaultValue="">
                    <option value="" disabled>
                      {t.placeholders.select[L]}
                    </option>
                    {t.productOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o[L]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  {t.fields.weight[L]}
                  <input
                    name="weight"
                    className={inputClass}
                    placeholder={t.placeholders.weight[L]}
                  />
                </label>
                <label className={labelClass}>
                  {t.fields.dimensions[L]}
                  <input
                    name="dimensions"
                    className={inputClass}
                    placeholder={t.placeholders.dimensions[L]}
                  />
                </label>
                <label className={labelClass}>
                  {t.fields.boxesPerMin[L]}
                  <input
                    name="boxesPerMin"
                    className={inputClass}
                    placeholder={t.placeholders.boxes[L]}
                  />
                </label>
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                <label className={labelClass}>
                  {t.fields.palletType[L]}
                  <select name="palletType" className={inputClass} defaultValue="">
                    <option value="" disabled>
                      {t.placeholders.select[L]}
                    </option>
                    {t.palletOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o[L]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  {t.fields.pattern[L]}
                  <select name="pattern" className={inputClass} defaultValue="">
                    <option value="" disabled>
                      {t.placeholders.select[L]}
                    </option>
                    {t.patternOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o[L]}
                      </option>
                    ))}
                  </select>
                </label>
                <label className={labelClass}>
                  {t.fields.palletHeight[L]}
                  <input
                    name="palletHeight"
                    className={inputClass}
                    placeholder={t.placeholders.height[L]}
                  />
                </label>
                <label className={labelClass}>
                  {t.fields.layout[L]}
                  <input
                    name="layout"
                    className={inputClass}
                    placeholder={t.placeholders.layout[L]}
                  />
                </label>
              </div>

              <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-stretch">
                <label className="flex min-h-[56px] flex-1 cursor-pointer flex-col justify-center rounded-[6px] border border-dashed border-white/25 bg-white/5 px-4 py-3 transition hover:border-white/45">
                  <span className="flex items-center gap-2 text-xs font-medium text-white/90">
                    <IconPaperclip size={16} color="rgba(255,255,255,0.9)" />
                    {t.fields.file[L]}
                  </span>
                  <span className="mt-0.5 text-[11px] text-white/50">
                    {fileName ?? t.fields.fileHint[L]}
                  </span>
                  <input
                    name="file"
                    type="file"
                    accept=".pdf,.dwg,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                    className="sr-only"
                    onChange={(ev) => {
                      const f = ev.target.files?.[0];
                      setFileName(f?.name ?? null);
                    }}
                  />
                </label>
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="text-keep-white inline-flex min-h-[56px] w-full shrink-0 touch-manipulation items-center justify-center rounded-[6px] bg-[#C41E24] px-7 text-sm font-bold text-white transition hover:bg-[#a8191e] disabled:opacity-60 sm:min-w-[240px] sm:w-auto"
                >
                  {status === "loading"
                    ? L === "es"
                      ? "Enviando…"
                      : "Sending…"
                    : `${t.submit[L]} →`}
                </button>
              </div>
            </div>
          </div>

          {status === "ok" && (
            <p className="mt-4 text-sm font-medium text-emerald-300" role="status">
              {t.success[L]}
            </p>
          )}
          {status === "err" && (
            <p className="mt-4 text-sm font-medium text-red-300" role="alert">
              {t.error[L]}
            </p>
          )}
        </form>
      </motion.div>
    </section>
  );
}
