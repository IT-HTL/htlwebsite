"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useCallback, useMemo, useState } from "react";

import { ConfiguratorContactDialog } from "@/components/services/palletizer-solution/ConfiguratorContactDialog";
import { SolutionBrowseCarousel } from "@/components/services/palletizer-solution/SolutionBrowseCarousel";
import {
  Reveal,
  SectionShell,
  fieldClass,
  labelClass,
  techCardClass,
} from "@/components/services/palletizer-solution/ui";
import { useLanguage } from "@/contexts/language-context";
import {
  CONFIG_RECOMMENDATIONS,
  PALLETIZER_CONFIGURATOR_SECTION_ID,
  palletizerSolution,
} from "@/data/palletizer-solution-content";
import {
  assessPalletizerInput,
  type LimitingDatum,
} from "@/lib/palletizer-provisional";
import {
  PALLETIZER_EVALUATION_HREF,
  scrollToPalletizerEvaluation,
} from "@/lib/palletizer-scroll";

type FormState = {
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

const INITIAL: FormState = {
  productType: "caja",
  length: "11.81",
  width: "7.87",
  height: "7.28",
  weightLb: "26.46",
  orientation: "short",
  cadence: "13",
  palletSize: "48x40",
  maxHeightMm: "2150",
  slipSheets: "no",
  stations: "1",
  pattern: "column",
  space: "standard",
  infeedExisting: "unsure",
};

function finiteOrNull(value: string): number | null {
  if (value.trim() === "") return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export function ConfiguratorSection() {
  const { locale } = useLanguage();
  const L = locale === "es" ? "es" : "en";
  const reduce = useReducedMotion();
  const t = palletizerSolution.configurator;
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<FormState>(INITIAL);
  const [dir, setDir] = useState(1);
  const [contactOpen, setContactOpen] = useState(false);
  const closeContact = useCallback(() => setContactOpen(false), []);

  const assessment = useMemo(
    () =>
      assessPalletizerInput(
        {
          weightLb: finiteOrNull(form.weightLb),
          cadence: finiteOrNull(form.cadence),
          maxHeightMm: finiteOrNull(form.maxHeightMm),
        },
        CONFIG_RECOMMENDATIONS,
      ),
    [form.weightLb, form.cadence, form.maxHeightMm],
  );

  function setField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function go(next: number) {
    setDir(next > step ? 1 : -1);
    setStep(next);
  }

  const slide = reduce
    ? undefined
    : {
        initial: { opacity: 0, x: dir * 28 },
        animate: { opacity: 1, x: 0 },
        exit: { opacity: 0, x: dir * -28 },
        transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] as const },
      };

  return (
    <SectionShell
      id={PALLETIZER_CONFIGURATOR_SECTION_ID}
      className="scroll-mt-[calc(env(safe-area-inset-top,0px)+var(--site-header-offset))] bg-void py-16 sm:py-20"
    >
      <Reveal className="mx-auto mb-10 max-w-2xl text-center">
        <h2 className="font-display text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
          {t.title[L]}
        </h2>
        <p className="mt-2 text-xs text-muted sm:text-sm">{t.subtitle[L]}</p>
      </Reveal>

      {/* Stepper */}
      <div className="relative mx-auto mb-10 max-w-3xl">
        <div className="absolute left-0 right-0 top-1/2 h-0.5 -translate-y-1/2 bg-[rgb(var(--on-surface-rgb)/0.1)]" />
        <div className="relative z-10 flex items-center justify-between gap-2">
          {t.steps.map((s, i) => {
            const active = i === step;
            const done = i < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => go(i)}
                className="flex items-center gap-2 bg-void pr-2 first:pr-3 last:pl-3 sm:gap-2.5 sm:px-3"
              >
                <span
                  className={`flex size-8 items-center justify-center rounded-full text-xs font-bold transition ${
                    active || done
                      ? "bg-accent text-keep-white shadow-md shadow-accent/30"
                      : "border border-[rgb(var(--on-surface-rgb)/0.14)] bg-graphite text-muted"
                  }`}
                >
                  {i + 1}
                </span>
                <span
                  className={`hidden text-xs uppercase tracking-wider sm:inline ${
                    active
                      ? "font-bold text-heading"
                      : "font-medium text-muted"
                  }`}
                >
                  {s.label[L]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
        <div className={`${techCardClass} space-y-6 p-6 sm:p-8 lg:col-span-7`}>
          <AnimatePresence mode="wait" custom={dir}>
            <motion.div key={step} {...slide}>
              {step === 0 && (
                <ProductStep form={form} setField={setField} L={L} />
              )}
              {step === 1 && (
                <PalletStep form={form} setField={setField} L={L} />
              )}
              {step === 2 && (
                <ProcessStep form={form} setField={setField} L={L} />
              )}
              {step === 3 && <ResultStep form={form} L={L} />}
            </motion.div>
          </AnimatePresence>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgb(var(--on-surface-rgb)/0.08)] pt-4">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => go(Math.max(0, step - 1))}
              className="inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 text-xs font-semibold text-muted transition hover:text-heading disabled:opacity-40"
            >
              {t.recommendation.back[L]}
            </button>
            {step < 3 ? (
              <button
                type="button"
                onClick={() => go(Math.min(3, step + 1))}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-5 text-xs font-bold uppercase tracking-wider text-keep-white shadow-md shadow-accent/20 transition hover:bg-accent-dim"
              >
                {t.recommendation.next[L]}
                <ArrowUpRight className="size-3.5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setContactOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-5 text-xs font-bold uppercase tracking-wider text-keep-white shadow-md shadow-accent/20 transition hover:bg-accent-dim"
              >
                {t.recommendation.submitEval[L]}
                <ArrowUpRight className="size-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Live recommendation */}
        <motion.aside
          layout
          className={`${techCardClass} space-y-6 border-accent/30 p-6 shadow-xl shadow-accent/5 sm:p-8 lg:col-span-5`}
        >
          <div className="flex items-center justify-between border-b border-[rgb(var(--on-surface-rgb)/0.08)] pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted">
              {step < 3 ? t.recommendation.portfolioHeading[L] : t.recommendation.heading[L]}
            </h3>
            <span className="text-[11px] font-semibold tabular-nums text-muted">
              {step < 3
                ? L === "es"
                  ? `Paso ${step + 1} de 3`
                  : `Step ${step + 1} of 3`
                : L === "es"
                  ? "Revisión"
                  : "Review"}
            </span>
          </div>

          {step < 3 ? (
            <SolutionBrowseCarousel locale={L} />
          ) : (
            <ReviewOutcome assessment={assessment} L={L} />
          )}

          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={() => {
                if (step < 3) go(step + 1);
                else setContactOpen(true);
              }}
              className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-md bg-accent px-3 py-3 text-center text-xs font-bold uppercase tracking-wider text-keep-white shadow-md shadow-accent/20 transition hover:bg-accent-dim"
            >
              {step < 3
                ? t.recommendation.continue[L]
                : t.recommendation.submitEval[L]}
              <ArrowUpRight className="size-3.5" />
            </button>
            <a
              href={PALLETIZER_EVALUATION_HREF}
              onClick={scrollToPalletizerEvaluation}
              className="inline-flex min-h-11 w-full items-center justify-center gap-1.5 px-3 py-2 text-center text-xs font-medium text-muted transition hover:text-heading"
            >
              {t.recommendation.specialist[L]}
              <ArrowRight className="size-3.5" />
            </a>
          </div>
        </motion.aside>
      </div>

      {step === 0 && (
        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[rgb(var(--on-surface-rgb)/0.08)] pt-6 md:grid-cols-3">
          {t.stepHints.map((hint) => (
            <div
              key={hint.n}
              className="flex items-start gap-3 rounded-md border border-[rgb(var(--on-surface-rgb)/0.08)] bg-graphite/60 p-3.5"
            >
              <span className="flex size-6 items-center justify-center rounded-full bg-[rgb(var(--on-surface-rgb)/0.08)] text-xs font-bold text-muted">
                {hint.n}
              </span>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-heading">
                  {hint.title[L]}
                </p>
                <p className="text-[11px] text-muted">{hint.body[L]}</p>
              </div>
            </div>
          ))}
        </div>
      )}
      <ConfiguratorContactDialog
        open={contactOpen}
        locale={L}
        configuration={form}
        onClose={closeContact}
      />
    </SectionShell>
  );
}

function formatAmount(value: number, locale: "es" | "en", digits = 1) {
  return value.toLocaleString(locale === "es" ? "es-MX" : "en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: Number.isInteger(value) ? 0 : digits,
  });
}

function LimitingList({
  assessment,
  L,
}: {
  assessment: ReturnType<typeof assessPalletizerInput>;
  L: "es" | "en";
}) {
  if (assessment.limiting.length === 0) return null;
  const lines: Record<LimitingDatum, string> = {
    payload:
      L === "es"
        ? `Peso: ${formatAmount(assessment.weightKg ?? 0, L)} kg supera la capacidad nominal publicada (${formatAmount(assessment.maxPayloadKg, L, 0)} kg).`
        : `Weight: ${formatAmount(assessment.weightKg ?? 0, L)} kg exceeds the published nominal capacity (${formatAmount(assessment.maxPayloadKg, L, 0)} kg).`,
    cadence:
      L === "es"
        ? `Cadencia: ${formatAmount(assessment.cadence ?? 0, L, 0)} ciclos/min supera la cadencia nominal publicada (${formatAmount(assessment.maxCyclesMin, L, 0)} ciclos/min).`
        : `Cadence: ${formatAmount(assessment.cadence ?? 0, L, 0)} cycles/min exceeds the published nominal cadence (${formatAmount(assessment.maxCyclesMin, L, 0)} cycles/min).`,
    height:
      L === "es"
        ? `Altura: ${formatAmount(assessment.heightMm ?? 0, L, 0)} mm supera la altura nominal publicada (${formatAmount(assessment.maxHeightMm, L, 0)} mm).`
        : `Height: ${formatAmount(assessment.heightMm ?? 0, L, 0)} mm exceeds the published nominal height (${formatAmount(assessment.maxHeightMm, L, 0)} mm).`,
  };
  return (
    <ul className="space-y-2 text-sm leading-relaxed text-heading">
      {assessment.limiting.map((item) => (
        <li key={item} className="break-words rounded-md border border-amber-500/30 bg-amber-500/10 px-3 py-2">
          {lines[item]}
        </li>
      ))}
    </ul>
  );
}

type StepProps = {
  form: FormState;
  setField: <K extends keyof FormState>(key: K, value: FormState[K]) => void;
  L: "es" | "en";
};

function ProductStep({ form, setField, L }: StepProps) {
  const f = palletizerSolution.configurator.productForm;
  return (
    <div className="space-y-4">
      <h3 className="border-b border-[rgb(var(--on-surface-rgb)/0.08)] pb-3 text-base font-bold uppercase tracking-wider text-heading">
        {f.heading[L]}
      </h3>
      <div>
        <label className={labelClass}>{f.type[L]}</label>
        <select
          className={fieldClass}
          value={form.productType}
          onChange={(e) => setField("productType", e.target.value)}
        >
          {f.typeOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label[L]}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {(
          [
            ["length", f.length[L]],
            ["width", f.width[L]],
            ["height", f.height[L]],
          ] as const
        ).map(([key, label]) => (
          <div key={key}>
            <label className={labelClass}>{label}</label>
            <div className="relative">
              <input
                className={`${fieldClass} pr-9`}
                type="number"
                step="0.01"
                value={form[key]}
                onChange={(e) => setField(key, e.target.value)}
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase text-muted">
                {f.unitIn[L]}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className={labelClass}>{f.weight[L]}</label>
          <div className="relative">
            <input
              className={`${fieldClass} pr-9`}
              type="number"
              step="0.01"
              value={form.weightLb}
              onChange={(e) => setField("weightLb", e.target.value)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase text-muted">
              {f.unitLb[L]}
            </span>
          </div>
        </div>
        <div>
          <label className={labelClass}>{f.orientation[L]}</label>
          <select
            className={fieldClass}
            value={form.orientation}
            onChange={(e) => setField("orientation", e.target.value)}
          >
            {f.orientationOptions.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label[L]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={labelClass}>{f.cadence[L]}</label>
          <div className="relative">
            <input
              className={`${fieldClass} pr-16`}
              type="number"
              value={form.cadence}
              onChange={(e) => setField("cadence", e.target.value)}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase text-muted">
              {f.unitCpm[L]}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-around rounded-md border border-[rgb(var(--on-surface-rgb)/0.08)] bg-[rgb(var(--on-surface-rgb)/0.03)] p-4">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-20 items-center justify-center rounded border-2 border-amber-500/70 bg-amber-500/10 font-mono text-[11px] text-amber-600 dark:text-amber-300">
            {L === "es" ? "CAJA" : "BOX"}
          </div>
          <span className="mt-1 block text-[10px] text-muted">
            {f.diagramArrive[L]}
          </span>
        </div>
        <ArrowRight className="size-5 text-muted" />
        <div className="text-center">
          <div className="mx-auto flex h-16 w-20 flex-col justify-around rounded border border-cyan-500/60 bg-cyan-500/10 p-1.5">
            <span className="h-1 w-full rounded-full bg-cyan-400/40" />
            <span className="h-1 w-full rounded-full bg-cyan-400/60" />
            <span className="h-1 w-full rounded-full bg-cyan-400/40" />
          </div>
          <span className="mt-1 block text-[10px] text-muted">
            {f.diagramInfeed[L]}
          </span>
        </div>
      </div>
    </div>
  );
}

function PalletStep({ form, setField, L }: StepProps) {
  const f = palletizerSolution.configurator.palletForm;
  return (
    <div className="space-y-4">
      <h3 className="border-b border-[rgb(var(--on-surface-rgb)/0.08)] pb-3 text-base font-bold uppercase tracking-wider text-heading">
        {f.heading[L]}
      </h3>
      <div>
        <label className={labelClass}>{f.size[L]}</label>
        <select
          className={fieldClass}
          value={form.palletSize}
          onChange={(e) => setField("palletSize", e.target.value)}
        >
          {f.sizeOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label[L]}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className={labelClass}>{f.maxHeight[L]}</label>
        <div className="relative">
          <input
            className={`${fieldClass} pr-10`}
            type="number"
            value={form.maxHeightMm}
            onChange={(e) => setField("maxHeightMm", e.target.value)}
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-bold uppercase text-muted">
            {f.unitMm[L]}
          </span>
        </div>
      </div>
      <div>
        <label className={labelClass}>{f.slipSheets[L]}</label>
        <select
          className={fieldClass}
          value={form.slipSheets}
          onChange={(e) => setField("slipSheets", e.target.value)}
        >
          {f.slipOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label[L]}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

function ProcessStep({ form, setField, L }: StepProps) {
  const f = palletizerSolution.configurator.processForm;
  return (
    <div className="space-y-4">
      <h3 className="border-b border-[rgb(var(--on-surface-rgb)/0.08)] pb-3 text-base font-bold uppercase tracking-wider text-heading">
        {f.heading[L]}
      </h3>
      {(
        [
          ["stations", f.stations[L], f.stationOptions],
          ["pattern", f.pattern[L], f.patternOptions],
          ["space", f.space[L], f.spaceOptions],
          ["infeedExisting", f.infeedExisting[L], f.infeedOptions],
        ] as const
      ).map(([key, label, options]) => (
        <div key={key}>
          <label className={labelClass}>{label}</label>
          <select
            className={fieldClass}
            value={form[key]}
            onChange={(e) => setField(key, e.target.value)}
          >
            {options.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label[L]}
              </option>
            ))}
          </select>
        </div>
      ))}
    </div>
  );
}

function optionLabel(
  options: readonly { value: string; label: { es: string; en: string } }[],
  value: string,
  L: "es" | "en",
) {
  return options.find((option) => option.value === value)?.label[L] ?? value;
}

function ResultStep({ form, L }: { form: FormState; L: "es" | "en" }) {
  const c = palletizerSolution.configurator;
  const r = c.recommendation;
  const groups = [
    {
      title: c.steps[0].label[L],
      rows: [
        [c.productForm.type[L], optionLabel(c.productForm.typeOptions, form.productType, L)],
        [
          L === "es" ? "Dimensiones" : "Dimensions",
          `${form.length || "—"} × ${form.width || "—"} × ${form.height || "—"} in`,
        ],
        [c.productForm.weight[L], form.weightLb ? `${form.weightLb} lb` : "—"],
        [
          c.productForm.orientation[L],
          optionLabel(c.productForm.orientationOptions, form.orientation, L),
        ],
        [c.productForm.cadence[L], form.cadence ? `${form.cadence} ${c.productForm.unitCpm[L]}` : "—"],
      ],
    },
    {
      title: c.steps[1].label[L],
      rows: [
        [c.palletForm.size[L], optionLabel(c.palletForm.sizeOptions, form.palletSize, L)],
        [c.palletForm.maxHeight[L], form.maxHeightMm ? `${form.maxHeightMm} mm` : "—"],
        [c.palletForm.slipSheets[L], optionLabel(c.palletForm.slipOptions, form.slipSheets, L)],
      ],
    },
    {
      title: c.steps[2].label[L],
      rows: [
        [c.processForm.stations[L], optionLabel(c.processForm.stationOptions, form.stations, L)],
        [c.processForm.pattern[L], optionLabel(c.processForm.patternOptions, form.pattern, L)],
        [c.processForm.space[L], optionLabel(c.processForm.spaceOptions, form.space, L)],
        [
          c.processForm.infeedExisting[L],
          optionLabel(c.processForm.infeedOptions, form.infeedExisting, L),
        ],
      ],
    },
  ] as const;

  return (
    <div className="space-y-5">
      <div>
        <h3 className="border-b border-[rgb(var(--on-surface-rgb)/0.08)] pb-3 text-base font-bold uppercase tracking-wider text-heading">
          {r.summaryHeading[L]}
        </h3>
        <p className="mt-3 text-sm leading-relaxed text-muted">{r.summaryBody[L]}</p>
      </div>
      <div className="space-y-4">
        {groups.map((group) => (
          <section key={group.title}>
            <h4 className="text-[11px] font-bold uppercase tracking-wider text-accent">{group.title}</h4>
            <dl className="mt-2 divide-y divide-[rgb(var(--on-surface-rgb)/0.08)] rounded-lg border border-[rgb(var(--on-surface-rgb)/0.08)]">
              {group.rows.map(([label, value]) => (
                <div key={label} className="grid grid-cols-1 gap-0.5 px-3 py-2.5 sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] sm:items-baseline sm:gap-3">
                  <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted">{label}</dt>
                  <dd className="break-words text-sm font-medium text-heading sm:text-right">{value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </div>
  );
}

function ReviewOutcome({
  assessment,
  L,
}: {
  assessment: ReturnType<typeof assessPalletizerInput>;
  L: "es" | "en";
}) {
  const r = palletizerSolution.configurator.recommendation;
  const weight =
    assessment.weightKg == null ? "—" : `${formatAmount(assessment.weightKg, L)} kg`;
  const cadence =
    assessment.cadence == null
      ? "—"
      : `${formatAmount(assessment.cadence, L, 0)} ${L === "es" ? "ciclos/min" : "cycles/min"}`;
  const height =
    assessment.heightMm == null ? "—" : `${formatAmount(assessment.heightMm, L, 0)} mm`;
  const facts = [
    { label: L === "es" ? "Peso" : "Weight", value: weight },
    { label: L === "es" ? "Cadencia" : "Cadence", value: cadence },
    { label: L === "es" ? "Altura" : "Height", value: height },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h4 className="font-display text-lg font-black leading-snug tracking-tight text-heading sm:text-xl">
          {r.resultTitle[L]}
        </h4>
        <p className="mt-2 text-sm leading-relaxed text-muted">{r.resultBody[L]}</p>
      </div>

      <section>
        <h5 className="text-[11px] font-bold uppercase tracking-wider text-muted">{r.captured[L]}</h5>
        <dl className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
          {facts.map((fact) => (
            <div
              key={fact.label}
              className="rounded-lg border border-[rgb(var(--on-surface-rgb)/0.1)] bg-[rgb(var(--on-surface-rgb)/0.03)] px-3 py-2.5"
            >
              <dt className="text-[10px] font-semibold uppercase tracking-wide text-muted">{fact.label}</dt>
              <dd className="mt-1 break-words text-sm font-bold text-heading">{fact.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="space-y-2">
        {assessment.limiting.length > 0 ? (
          <>
            <h5 className="text-[11px] font-bold uppercase tracking-wider text-muted">{r.limitingHeading[L]}</h5>
            <LimitingList assessment={assessment} L={L} />
          </>
        ) : (
          <p className="rounded-lg border border-[rgb(var(--on-surface-rgb)/0.1)] bg-[rgb(var(--on-surface-rgb)/0.03)] px-3 py-2.5 text-sm leading-relaxed text-heading">
            {r.withinRange[L]}
          </p>
        )}
        <p className="text-[11px] leading-relaxed text-muted">
          {r.nominalHeading[L]}: {formatAmount(assessment.maxPayloadKg, L, 0)} kg ·{" "}
          {formatAmount(assessment.maxCyclesMin, L, 0)} {L === "es" ? "ciclos/min" : "cycles/min"} ·{" "}
          {formatAmount(assessment.maxHeightMm, L, 0)} mm
        </p>
      </section>

      <section className="rounded-lg border border-accent/25 bg-accent/5 px-3 py-3">
        <h5 className="text-[11px] font-bold uppercase tracking-wider text-accent">{r.nextStep[L]}</h5>
        <p className="mt-1.5 text-sm leading-relaxed text-heading">{r.nextStepBody[L]}</p>
      </section>
    </div>
  );
}
