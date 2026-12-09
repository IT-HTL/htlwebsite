"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarClock,
  ChevronDown,
  Download,
  FileSpreadsheet,
  FileText,
} from "lucide-react";
import Link from "next/link";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
} from "react";

import { useAccent } from "@/contexts/accent-context";
import { useLanguage } from "@/contexts/language-context";
import { useTheme } from "@/contexts/theme-context";
import { CONTACT_EMAIL } from "@/lib/constants";

import {
  computeRoiMetrics,
  displayMoney,
  formatRoiCurrency,
  formatRoiNumber,
  inputMoneyToMxn,
} from "./calculations";
import { DEFAULT_INPUT, LOADER_DURATION_MS, MIN_WAGE_DAILY_2026, SITE_ACCENTS } from "./constants";
import { roiCopy, t } from "./i18n";
import {
  AccordionSection,
  AnimatedMetric,
  KpiTile,
  MoneyField,
  PercentSlider,
  RangeSlider,
} from "./primitives";
import { RoiCalculatorLoader } from "./RoiCalculatorLoader";
import { RoiChartsExportCapture, RoiChartsPanel } from "./RoiCharts";
import {
  captureChartImages,
  exportRoiExcel,
  exportRoiPdf,
} from "./roi-export";
import type {
  ExportFormat,
  MinWageZone,
  RoiCalculatorProps,
  RoiChartView,
  RoiCurrency,
  RoiLocale,
  SuperiorBenefits,
  SocialCharges,
} from "./types";

export function RoiCalculator({
  locale: localeProp,
  accentPrimary: accentPrimaryProp,
  accentSecondary: accentSecondaryProp,
  themeMode = "auto",
}: RoiCalculatorProps) {
  const { locale: ctxLocale } = useLanguage();
  const { theme: siteTheme } = useTheme();
  const { accent: siteAccent } = useAccent();

  const locale: RoiLocale = localeProp ?? (ctxLocale === "en" ? "en" : "es");
  const isDark = (themeMode === "auto" ? siteTheme : themeMode) === "dark";

  const branding = SITE_ACCENTS[siteAccent];
  const accentPrimary = accentPrimaryProp ?? branding.primary;
  const accentSecondary = accentSecondaryProp ?? branding.secondary;
  const accentGlow = branding.glow;

  const [loading, setLoading] = useState(true);
  const [loadProgress, setLoadProgress] = useState(0);
  const [chartView, setChartView] = useState<RoiChartView>("accumulated");
  const [exportOpen, setExportOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [openSections, setOpenSections] = useState([true, true, true, false, false, false]);

  const [wageZone, setWageZone] = useState<MinWageZone>(DEFAULT_INPUT.wageZone);
  const [benefits, setBenefits] = useState<SuperiorBenefits>(DEFAULT_INPUT.benefits);
  const [cartHoursPerShift, setCartHoursPerShift] = useState(DEFAULT_INPUT.cartHoursPerShift);
  const [shiftsPerDay, setShiftsPerDay] = useState<1 | 2 | 3>(DEFAULT_INPUT.shiftsPerDay);
  const [staffPerShift, setStaffPerShift] = useState(DEFAULT_INPUT.staffPerShift);
  const [continuous247, setContinuous247] = useState(DEFAULT_INPUT.continuous247);
  const [currency, setCurrency] = useState<RoiCurrency>(DEFAULT_INPUT.currency);
  const [salaryIncreasePct, setSalaryIncreasePct] = useState(DEFAULT_INPUT.salaryIncreasePct);
  const [social, setSocial] = useState<SocialCharges>(DEFAULT_INPUT.social);
  const [robotCapex, setRobotCapex] = useState(DEFAULT_INPUT.robotCapex);
  const [robotOpexPct, setRobotOpexPct] = useState(DEFAULT_INPUT.robotOpexPct);

  const accumulatedRef = useRef<HTMLDivElement>(null);
  const breakdownRef = useRef<HTMLDivElement>(null);
  const projectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const start = performance.now();
    const tick = () => {
      const elapsed = performance.now() - start;
      setLoadProgress(Math.min(100, Math.round((elapsed / LOADER_DURATION_MS) * 100)));
      if (elapsed < LOADER_DURATION_MS) requestAnimationFrame(tick);
      else setTimeout(() => setLoading(false), 300);
    };
    requestAnimationFrame(tick);
  }, []);

  const input = useMemo(
    () => ({
      wageZone,
      benefits,
      cartHoursPerShift,
      shiftsPerDay,
      staffPerShift,
      continuous247,
      currency,
      salaryIncreasePct,
      social,
      robotCapex,
      robotOpexPct,
    }),
    [
      wageZone,
      benefits,
      cartHoursPerShift,
      shiftsPerDay,
      staffPerShift,
      continuous247,
      currency,
      salaryIncreasePct,
      social,
      robotCapex,
      robotOpexPct,
    ],
  );

  const metrics = useMemo(() => computeRoiMetrics(input), [input]);

  const fmtCur = useCallback(
    (n: number) => formatRoiCurrency(n, currency, locale),
    [currency, locale],
  );
  const fmtNum = useCallback(
    (n: number, d = 1) => formatRoiNumber(n, locale, d),
    [locale],
  );

  const toDisplayMoney = useCallback(
    (mxn: number) => {
      const value = displayMoney(mxn, currency);
      return currency === "MXN" ? Math.round(value) : Math.round(value * 100) / 100;
    },
    [currency],
  );

  const dailyWageLabel = useCallback(
    (zone: MinWageZone) => {
      const daily = formatRoiCurrency(
        displayMoney(MIN_WAGE_DAILY_2026[zone], currency),
        currency,
        locale,
      );
      if (zone === "general") {
        return locale === "es"
          ? `Resto del país 2026 (~${daily}/día)`
          : `Rest of country 2026 (~${daily}/day)`;
      }
      return locale === "es"
        ? `Zona libre de la frontera 2026 (~${daily}/día)`
        : `Border free zone 2026 (~${daily}/day)`;
    },
    [currency, locale],
  );

  const toggleSection = (idx: number) => {
    setOpenSections((prev) => prev.map((v, i) => (i === idx ? !v : v)));
  };

  const updateBenefit = (key: keyof SuperiorBenefits, value: number) => {
    setBenefits((b) => ({ ...b, [key]: value }));
  };

  const updateSocial = (key: keyof SocialCharges, value: number) => {
    setSocial((s) => ({ ...s, [key]: value }));
  };

  const handleExport = async (format: ExportFormat) => {
    setExporting(true);
    setExportOpen(false);
    try {
      const charts = await captureChartImages({
        accumulated: accumulatedRef.current,
        breakdown: breakdownRef.current,
        projection: projectionRef.current,
      });
      const opts = { locale, currency, input, metrics, charts, accentPrimary };
      if (format === "pdf") await exportRoiPdf(opts);
      else await exportRoiExcel(opts);
    } finally {
      setExporting(false);
    }
  };

  const consultationHref = useMemo(() => {
    const subject = encodeURIComponent(
      locale === "es" ? "Asesoría ROI HTL" : "HTL ROI consultation",
    );
    const body = encodeURIComponent(
      `Payback: ${fmtNum(metrics.paybackMonths)} ${t(roiCopy.kpis.months, locale)}\nROI 5y: ${fmtNum(metrics.roi5YearsPct, 0)}%\n${t(roiCopy.kpis.savings5, locale)}: ${fmtCur(metrics.netSavings5Years)}`,
    );
    return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
  }, [locale, fmtNum, fmtCur, metrics]);

  if (loading) {
    return (
      <RoiCalculatorLoader
        locale={locale}
        progress={loadProgress}
        accentPrimary={accentPrimary}
        accentGlow={accentGlow}
        isDark={isDark}
      />
    );
  }

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        className="roi-calculator-root overflow-visible rounded-3xl border border-onSurface/10 bg-night/80 shadow-glass backdrop-blur-xl"
        style={
          {
            "--roi-accent-primary": accentPrimary,
            "--roi-accent-secondary": accentSecondary,
          } as CSSProperties
        }
      >
        <div className="border-b border-onSurface/8 px-4 py-6 sm:px-6 lg:px-8">
          <div>
            <p
              className="font-mono text-[10px] uppercase tracking-[0.22em] sm:text-xs"
              style={{ color: accentGlow }}
            >
              {t(roiCopy.header.eyebrow, locale)}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-heading sm:text-3xl">
              {t(roiCopy.header.title, locale)}
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-steel">{t(roiCopy.header.subtitle, locale)}</p>
          </div>
        </div>

        <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:p-8">
          <div className="space-y-4">
            <AccordionSection
              title={t(roiCopy.sections.labor, locale)}
              open={openSections[0]}
              onToggle={() => toggleSection(0)}
              index={0}
            >
              <div className="grid gap-2 sm:grid-cols-2">
                {(["general", "border"] as const).map((zone) => (
                  <button
                    key={zone}
                    type="button"
                    onClick={() => setWageZone(zone)}
                    className={`rounded-xl border px-3 py-3 text-left text-xs font-medium transition ${
                      wageZone === zone
                        ? "border-[var(--roi-accent-primary)] bg-[var(--roi-accent-primary)]/10 text-frost"
                        : "border-onSurface/10 text-steel hover:border-onSurface/20"
                    }`}
                  >
                    {dailyWageLabel(zone)}
                  </button>
                ))}
              </div>
            </AccordionSection>

            <AccordionSection
              title={t(roiCopy.sections.benefits, locale)}
              open={openSections[1]}
              onToggle={() => toggleSection(1)}
              index={1}
            >
              <p className="mb-2 text-[11px] leading-relaxed text-steel">
                {t(roiCopy.sections.benefitsHint, locale)}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {(
                  [
                    ["vales", roiCopy.fields.vales],
                    ["fondo", roiCopy.fields.fondo],
                    ["bonos", roiCopy.fields.bonos],
                    ["transporte", roiCopy.fields.transporte],
                    ["seguro", roiCopy.fields.seguro],
                  ] as const
                ).map(([key, label]) => (
                  <MoneyField
                    key={key}
                    label={t(label, locale)}
                    value={toDisplayMoney(benefits[key])}
                    onChange={(v) => updateBenefit(key, inputMoneyToMxn(v, currency))}
                    suffix={currency}
                  />
                ))}
                <MoneyField
                  label={t(roiCopy.fields.primaDiaria, locale)}
                  value={toDisplayMoney(benefits.primaDiaria)}
                  onChange={(v) => updateBenefit("primaDiaria", inputMoneyToMxn(v, currency))}
                  suffix={locale === "es" ? `${currency}/día` : `${currency}/day`}
                />
              </div>
            </AccordionSection>

            <AccordionSection
              title={t(roiCopy.sections.operation, locale)}
              open={openSections[2]}
              onToggle={() => toggleSection(2)}
              index={2}
            >
              <RangeSlider
                id="cart-hours"
                label={t(roiCopy.fields.cartHours, locale)}
                min={0.5}
                max={8}
                step={0.5}
                value={cartHoursPerShift}
                onChange={setCartHoursPerShift}
                suffix="h"
              />
              <div className="grid grid-cols-3 gap-2">
                {([1, 2, 3] as const).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => setShiftsPerDay(n)}
                    className={`rounded-xl border py-2 text-sm font-semibold ${
                      shiftsPerDay === n
                        ? "border-[var(--roi-accent-primary)] bg-[var(--roi-accent-primary)]/10 text-frost"
                        : "border-onSurface/10 text-steel"
                    }`}
                  >
                    {n} {t(roiCopy.fields.shifts, locale).toLowerCase()}
                  </button>
                ))}
              </div>
              <RangeSlider
                id="staff"
                label={t(roiCopy.fields.staff, locale)}
                min={1}
                max={50}
                step={1}
                value={staffPerShift}
                onChange={setStaffPerShift}
              />
              <label className="flex items-center justify-between rounded-xl border border-onSurface/10 bg-onSurface/4 px-4 py-3">
                <span className="text-sm text-frost">{t(roiCopy.fields.continuous, locale)}</span>
                <input
                  type="checkbox"
                  checked={continuous247}
                  onChange={(e) => setContinuous247(e.target.checked)}
                  className="h-4 w-4"
                  style={{ accentColor: accentPrimary }}
                />
              </label>
            </AccordionSection>

            <AccordionSection
              title={t(roiCopy.sections.advanced, locale)}
              open={openSections[3]}
              onToggle={() => toggleSection(3)}
              index={3}
            >
              <div className="flex flex-wrap gap-2">
                {(["MXN", "USD", "EUR"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                      currency === c
                        ? "border-[var(--roi-accent-primary)] bg-[var(--roi-accent-primary)]/10 text-frost"
                        : "border-onSurface/10 text-steel"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
              <PercentSlider
                id="salary-inc"
                label={t(roiCopy.fields.salaryIncrease, locale)}
                min={0}
                max={20}
                step={0.5}
                value={salaryIncreasePct}
                onChange={setSalaryIncreasePct}
              />
            </AccordionSection>

            <AccordionSection
              title={t(roiCopy.sections.social, locale)}
              open={openSections[4]}
              onToggle={() => toggleSection(4)}
              index={4}
            >
              {(
                [
                  ["isn", roiCopy.social.isn],
                  ["imss", roiCopy.social.imss],
                  ["infonavit", roiCopy.social.infonavit],
                  ["aguinaldo", roiCopy.social.aguinaldo],
                  ["vacaciones", roiCopy.social.vacaciones],
                  ["shiftPremium247", roiCopy.social.shift247],
                ] as const
              ).map(([key, label]) => (
                <PercentSlider
                  key={key}
                  id={`social-${key}`}
                  label={t(label, locale)}
                  min={0}
                  max={key === "imss" ? 35 : 25}
                  step={0.1}
                  value={social[key]}
                  onChange={(v) => updateSocial(key, v)}
                />
              ))}
            </AccordionSection>

            <AccordionSection
              title={t(roiCopy.sections.robot, locale)}
              open={openSections[5]}
              onToggle={() => toggleSection(5)}
              index={5}
            >
              <MoneyField
                label={t(roiCopy.fields.robotCapex, locale)}
                value={toDisplayMoney(robotCapex)}
                onChange={(v) => setRobotCapex(inputMoneyToMxn(v, currency))}
                suffix={currency}
              />
              <PercentSlider
                id="robot-opex"
                label={t(roiCopy.fields.robotOpex, locale)}
                min={1}
                max={20}
                step={0.5}
                value={robotOpexPct}
                onChange={setRobotOpexPct}
              />
            </AccordionSection>
          </div>

          <div className="relative z-10 flex flex-col gap-5 overflow-visible">
            <div className="grid gap-4">
              <KpiTile
                label={t(roiCopy.kpis.payback, locale)}
                value={
                  <>
                    <AnimatedMetric value={metrics.paybackMonths} format={fmtNum} />
                    <span className="ml-1.5 text-base font-medium text-steel">
                      {t(roiCopy.kpis.months, locale)}
                    </span>
                  </>
                }
              />
              <div className="grid gap-4 sm:grid-cols-2">
                <KpiTile
                  tone="success"
                  label={t(roiCopy.kpis.roi5, locale)}
                  value={
                    <>
                      <AnimatedMetric
                        value={metrics.roi5YearsPct}
                        format={(n) => fmtNum(n, 0)}
                      />
                      <span style={{ color: accentSecondary }}>%</span>
                    </>
                  }
                />
                <KpiTile
                  tone="success"
                  label={t(roiCopy.kpis.savings5, locale)}
                  value={
                    <AnimatedMetric
                      value={metrics.netSavings5Years}
                      format={fmtCur}
                    />
                  }
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["accumulated", "breakdown", "projection"] as const).map((view) => (
                <button
                  key={view}
                  type="button"
                  onClick={() => setChartView(view)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                    chartView === view
                      ? "border-[var(--roi-accent-primary)] bg-[var(--roi-accent-primary)]/10 text-frost"
                      : "border-onSurface/10 text-steel hover:text-frost"
                  }`}
                >
                  {t(roiCopy.charts[view], locale)}
                </button>
              ))}
            </div>

            <RoiChartsPanel
              view={chartView}
              metrics={metrics}
              locale={locale}
              currency={currency}
              accentPrimary={accentPrimary}
              accentSecondary={accentSecondary}
              isDark={isDark}
            />

            <div className="relative">
              <button
                type="button"
                disabled={exporting}
                onClick={() => setExportOpen((o) => !o)}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border border-onSurface/12 bg-graphite/55 px-5 py-3 text-sm font-semibold text-frost transition hover:border-[var(--roi-accent-primary)]/35 disabled:opacity-60"
              >
                <Download className="h-4 w-4" />
                {exporting
                  ? locale === "es"
                    ? "Generando archivo…"
                    : "Generating file…"
                  : t(roiCopy.export.title, locale)}
                <ChevronDown className={`h-4 w-4 transition ${exportOpen ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {exportOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="absolute bottom-full left-0 right-0 z-20 mb-2 overflow-hidden rounded-2xl border border-onSurface/12 bg-night shadow-glass"
                  >
                    <button
                      type="button"
                      onClick={() => handleExport("pdf")}
                      className="flex w-full items-center gap-2 px-4 py-3 text-sm text-frost transition hover:bg-onSurface/6"
                    >
                      <FileText className="h-4 w-4" style={{ color: accentPrimary }} />
                      {t(roiCopy.export.pdf, locale)}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExport("xlsx")}
                      className="flex w-full items-center gap-2 border-t border-onSurface/8 px-4 py-3 text-sm text-frost transition hover:bg-onSurface/6"
                    >
                      <FileSpreadsheet className="h-4 w-4" style={{ color: accentSecondary }} />
                      {t(roiCopy.export.xlsx, locale)}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <a
              href={consultationHref}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-sm font-semibold transition hover:opacity-90"
              style={{
                borderColor: `${accentSecondary}55`,
                backgroundColor: `${accentSecondary}18`,
                color: accentSecondary,
              }}
            >
              <CalendarClock className="h-4 w-4" />
              {t(roiCopy.export.schedule, locale)}
              <ArrowRight className="h-4 w-4" />
            </a>
            <Link
              href={locale === "es" ? "/contacto" : "/en/contact"}
              className="text-center text-xs text-steel transition hover:text-frost"
            >
              {t(roiCopy.export.contact, locale)}
            </Link>
          </div>
        </div>

        <p className="border-t border-onSurface/8 px-4 py-4 text-center text-[11px] text-steel sm:px-8 sm:text-xs">
          {t(roiCopy.disclaimer, locale)}
        </p>
      </motion.div>

      <RoiChartsExportCapture
        metrics={metrics}
        locale={locale}
        currency={currency}
        accentPrimary={accentPrimary}
        accentSecondary={accentSecondary}
        accumulatedRef={accumulatedRef}
        breakdownRef={breakdownRef}
        projectionRef={projectionRef}
      />
    </>
  );
}
