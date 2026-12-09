"use client";

import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { forwardRef } from "react";

import { formatRoiCurrency } from "./calculations";
import { roiCopy, t } from "./i18n";
import type { RoiCalculatorResult, RoiChartView, RoiCurrency, RoiLocale } from "./types";
import { BREAKDOWN_YEARS } from "./constants";
import type { TooltipContentProps } from "recharts";
import type { NameType, ValueType } from "recharts/types/component/DefaultTooltipContent";

function ChartTooltip({
  active,
  payload,
  label,
  locale,
  currency,
  isDark,
  exportMode = false,
}: TooltipContentProps<ValueType, NameType> & {
  locale: RoiLocale;
  currency: RoiCurrency;
  isDark: boolean;
  exportMode?: boolean;
}) {
  if (!active || !payload?.length) return null;

  const fmt = (v: number) => formatRoiCurrency(v, currency, locale);
  const bg = exportMode ? "#ffffff" : isDark ? "#0f172a" : "#ffffff";
  const border = exportMode ? "#e2e8f0" : isDark ? "rgba(148,163,184,0.3)" : "rgba(100,116,139,0.22)";
  const titleColor = exportMode ? "#0f172a" : isDark ? "#f8fafc" : "#0f172a";
  const textColor = exportMode ? "#475569" : isDark ? "#cbd5e1" : "#475569";

  return (
    <div
      className="rounded-xl border px-3.5 py-2.5"
      style={{
        backgroundColor: bg,
        borderColor: border,
        boxShadow: isDark
          ? "0 16px 40px rgba(0,0,0,0.55), 0 0 0 1px rgba(148,163,184,0.12)"
          : "0 16px 40px rgba(15,23,42,0.16), 0 0 0 1px rgba(100,116,139,0.08)",
        zIndex: 1000,
        pointerEvents: "none",
        minWidth: 168,
      }}
    >
      {label != null && (
        <p className="mb-2 text-xs font-semibold" style={{ color: titleColor }}>
          {String(label)}
        </p>
      )}
      <ul className="space-y-1.5">
        {payload.map((entry) => (
          <li
            key={String(entry.dataKey ?? entry.name)}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex min-w-0 items-center gap-1.5" style={{ color: textColor }}>
              <span
                className="inline-block h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              <span className="truncate">{entry.name}</span>
            </span>
            <span className="shrink-0 font-semibold tabular-nums" style={{ color: titleColor }}>
              {fmt(Number(entry.value))}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function chartTooltipProps(
  locale: RoiLocale,
  currency: RoiCurrency,
  isDark: boolean,
  exportMode: boolean,
) {
  const Content = (props: TooltipContentProps<ValueType, NameType>) => (
    <ChartTooltip
      {...props}
      locale={locale}
      currency={currency}
      isDark={isDark}
      exportMode={exportMode}
    />
  );
  return {
    content: Content,
    wrapperStyle: { zIndex: 1000, outline: "none" } as const,
    allowEscapeViewBox: { x: true, y: true } as const,
    cursor: {
      fill: isDark ? "rgba(148,163,184,0.1)" : "rgba(100,116,139,0.1)",
    },
  };
}

type Props = {
  view: RoiChartView;
  metrics: RoiCalculatorResult;
  locale: RoiLocale;
  currency: RoiCurrency;
  accentPrimary: string;
  accentSecondary: string;
  isDark: boolean;
};

function ChartShell({
  children,
  innerRef,
  exportMode = false,
}: {
  children: React.ReactNode;
  innerRef?: React.Ref<HTMLDivElement>;
  exportMode?: boolean;
}) {
  return (
    <div
      ref={innerRef}
      className={
        exportMode
          ? "rounded-2xl border border-[#e2e8f0] bg-[#ffffff] p-3"
          : "relative z-10 min-h-[300px] overflow-visible rounded-2xl border border-onSurface/10 bg-graphite/30 p-3 sm:p-4"
      }
      style={exportMode ? { width: 800, height: 320 } : undefined}
    >
      <ResponsiveContainer width="100%" height={exportMode ? 300 : 300}>
        {children}
      </ResponsiveContainer>
    </div>
  );
}

export const RoiChartsPanel = forwardRef<HTMLDivElement, Props & { exportMode?: boolean }>(function RoiChartsPanel(
  { view, metrics, locale, currency, accentPrimary, accentSecondary, isDark, exportMode = false },
  ref,
) {
  const tick = isDark ? "#94a3b8" : "#64748b";
  const grid = isDark ? "rgba(148,163,184,0.12)" : "rgba(100,116,139,0.15)";
  const fmt = (v: number) => formatRoiCurrency(v, currency, locale);

  const breakdownData = metrics.yearly.slice(1, BREAKDOWN_YEARS + 1).map((y) => ({
    year: locale === "es" ? `Año ${y.year}` : `Year ${y.year}`,
    baseSalary: y.baseSalary,
    imss: y.imss,
    infonavit: y.infonavit,
    vacaciones: y.vacaciones,
    aguinaldo: y.aguinaldo,
    isn: y.isn,
    shift247: y.shiftPremium247,
    superior: y.superiorBenefits,
    robotCapex: y.robotCapex,
    robotOpex: y.robotOpex,
  }));

  const accumulatedData = metrics.accumulatedChart.map((row, i) => ({
    ...row,
    yearLabel: locale === "es" ? (i === 0 ? "Inicio" : `Año ${i}`) : i === 0 ? "Start" : `Year ${i}`,
  }));

  const projectionData = metrics.projectionChart.map((row, i) => ({
    ...row,
    yearLabel: locale === "es" ? (i === 0 ? "Inicio" : `Año ${i}`) : i === 0 ? "Start" : `Year ${i}`,
  }));

  const tooltip = chartTooltipProps(locale, currency, isDark, exportMode);

  return (
    <div ref={ref} className="relative z-10 space-y-4 overflow-visible">
      {view === "accumulated" && (
        <ChartShell exportMode={exportMode}>
          <ComposedChart data={accumulatedData}>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis dataKey="yearLabel" tick={{ fill: tick, fontSize: 11 }} />
            <YAxis tick={{ fill: tick, fontSize: 11 }} tickFormatter={(v) => fmt(v)} width={72} />
            <Tooltip {...tooltip} />
            <Legend />
            <Area
              type="monotone"
              dataKey="labor"
              name={t(roiCopy.chartLegend.labor, locale)}
              stroke="#64748b"
              fill="#64748b33"
            />
            <Area
              type="monotone"
              dataKey="automation"
              name={t(roiCopy.chartLegend.automation, locale)}
              stroke={accentPrimary}
              fill={`${accentPrimary}33`}
            />
          </ComposedChart>
        </ChartShell>
      )}

      {view === "breakdown" && (
        <ChartShell exportMode={exportMode}>
          <ComposedChart data={breakdownData}>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis dataKey="year" tick={{ fill: tick, fontSize: 10 }} />
            <YAxis tick={{ fill: tick, fontSize: 11 }} tickFormatter={(v) => fmt(v)} width={72} />
            <Tooltip {...tooltip} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Bar dataKey="baseSalary" stackId="h" fill="#475569" name={t(roiCopy.chartLegend.baseSalary, locale)} />
            <Bar dataKey="imss" stackId="h" fill="#64748b" name="IMSS" />
            <Bar dataKey="infonavit" stackId="h" fill="#94a3b8" name="INFONAVIT" />
            <Bar dataKey="vacaciones" stackId="h" fill="#cbd5e1" name={t(roiCopy.chartLegend.vacaciones, locale)} />
            <Bar dataKey="aguinaldo" stackId="h" fill="#78716c" name={t(roiCopy.chartLegend.aguinaldo, locale)} />
            <Bar dataKey="isn" stackId="h" fill="#57534e" name="ISN" />
            <Bar dataKey="shift247" stackId="h" fill="#a8a29e" name={t(roiCopy.chartLegend.shift247, locale)} />
            <Bar dataKey="superior" stackId="h" fill="#334155" name={t(roiCopy.chartLegend.superior, locale)} />
            <Bar dataKey="robotCapex" stackId="r" fill={accentPrimary} name={t(roiCopy.chartLegend.robotCapex, locale)} />
            <Bar dataKey="robotOpex" stackId="r" fill={accentSecondary} name={t(roiCopy.chartLegend.robotOpex, locale)} />
          </ComposedChart>
        </ChartShell>
      )}

      {view === "projection" && (
        <ChartShell exportMode={exportMode}>
          <ComposedChart data={projectionData}>
            <CartesianGrid stroke={grid} vertical={false} />
            <XAxis dataKey="yearLabel" tick={{ fill: tick, fontSize: 10 }} interval={1} />
            <YAxis tick={{ fill: tick, fontSize: 11 }} tickFormatter={(v) => fmt(v)} width={72} />
            <Tooltip {...tooltip} />
            <Legend />
            <Area
              type="monotone"
              dataKey="humanCumulative"
              name={t(roiCopy.chartLegend.humanCum, locale)}
              stroke="#64748b"
              fill="#64748b22"
            />
            <Area
              type="monotone"
              dataKey="robotCumulative"
              name={t(roiCopy.chartLegend.robotCum, locale)}
              stroke={accentPrimary}
              fill={`${accentPrimary}22`}
            />
            <Line
              type="monotone"
              dataKey="annualLabor"
              name={t(roiCopy.chartLegend.annualLabor, locale)}
              stroke={accentSecondary}
              strokeWidth={2}
              dot={false}
            />
          </ComposedChart>
        </ChartShell>
      )}
    </div>
  );
});

/** Contenedores ocultos para captura de las 3 gráficas en exportación. */
export function RoiChartsExportCapture({
  metrics,
  locale,
  currency,
  accentPrimary,
  accentSecondary,
  accumulatedRef,
  breakdownRef,
  projectionRef,
}: {
  metrics: RoiCalculatorResult;
  locale: RoiLocale;
  currency: RoiCurrency;
  accentPrimary: string;
  accentSecondary: string;
  accumulatedRef: React.RefObject<HTMLDivElement | null>;
  breakdownRef: React.RefObject<HTMLDivElement | null>;
  projectionRef: React.RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        left: 0,
        top: 0,
        width: 800,
        opacity: 0,
        pointerEvents: "none",
        zIndex: -1,
        overflow: "hidden",
      }}
    >
      <div ref={accumulatedRef} style={{ width: 800, height: 320 }}>
        <RoiChartsPanel
          exportMode
          view="accumulated"
          metrics={metrics}
          locale={locale}
          currency={currency}
          accentPrimary={accentPrimary}
          accentSecondary={accentSecondary}
          isDark={false}
        />
      </div>
      <div ref={breakdownRef} style={{ width: 800, height: 320 }}>
        <RoiChartsPanel
          exportMode
          view="breakdown"
          metrics={metrics}
          locale={locale}
          currency={currency}
          accentPrimary={accentPrimary}
          accentSecondary={accentSecondary}
          isDark={false}
        />
      </div>
      <div ref={projectionRef} style={{ width: 800, height: 320 }}>
        <RoiChartsPanel
          exportMode
          view="projection"
          metrics={metrics}
          locale={locale}
          currency={currency}
          accentPrimary={accentPrimary}
          accentSecondary={accentSecondary}
          isDark={false}
        />
      </div>
    </div>
  );
}
