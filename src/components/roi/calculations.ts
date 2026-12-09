import {
  DAYS_PER_MONTH,
  FX_FROM_MXN,
  MIN_WAGE_DAILY_2026,
  PROJECTION_YEARS,
  WORK_DAYS_PER_MONTH,
  FTE_FACTOR_24_7,
} from "./constants";
import type {
  RoiCalculatorInput,
  RoiCalculatorResult,
  RoiCurrency,
  RoiLocale,
  YearBreakdown,
} from "./types";

function toMxn(amount: number, currency: RoiCurrency): number {
  if (currency === "MXN") return amount;
  return amount / FX_FROM_MXN[currency];
}

function fromMxn(amountMxn: number, currency: RoiCurrency): number {
  return amountMxn * FX_FROM_MXN[currency];
}

function computeYearMxn(
  input: RoiCalculatorInput,
  yearIndex: number,
): YearBreakdown {
  const dailyWage = MIN_WAGE_DAILY_2026[input.wageZone];
  const infl = Math.pow(1 + input.salaryIncreasePct / 100, yearIndex);

  const monthlyBase = dailyWage * DAYS_PER_MONTH * infl;
  const b = input.benefits;
  const superiorMonthly =
    (b.vales + b.fondo + b.bonos + b.transporte + b.seguro + b.primaDiaria * DAYS_PER_MONTH) *
    infl;

  const payrollBaseMonthly = monthlyBase + superiorMonthly;
  const hourlyRate = (dailyWage * infl) / 8;

  const fte = input.continuous247
    ? input.staffPerShift * FTE_FACTOR_24_7
    : input.staffPerShift * input.shiftsPerDay;

  const cartHoursAnnual =
    input.staffPerShift *
    input.cartHoursPerShift *
    hourlyRate *
    input.shiftsPerDay *
    WORK_DAYS_PER_MONTH *
    12;

  const baseSalary = monthlyBase * 12 * fte;
  const superiorBenefits = superiorMonthly * 12 * fte;
  const payrollAnnual = payrollBaseMonthly * 12 * fte;
  const s = input.social;

  const imss = payrollAnnual * (s.imss / 100);
  const infonavit = payrollAnnual * (s.infonavit / 100);
  const isn = payrollAnnual * (s.isn / 100);
  const aguinaldo = payrollAnnual * (s.aguinaldo / 100);
  const vacaciones = payrollAnnual * (s.vacaciones / 100);
  const shiftPremium247 = input.continuous247
    ? payrollAnnual * (s.shiftPremium247 / 100)
    : 0;

  const totalHuman =
    baseSalary +
    superiorBenefits +
    imss +
    infonavit +
    isn +
    aguinaldo +
    vacaciones +
    shiftPremium247 +
    cartHoursAnnual;

  const capexMxn = input.robotCapex;
  const robotCapex = yearIndex === 0 ? capexMxn : 0;
  const robotOpex = capexMxn * (input.robotOpexPct / 100) * infl;
  const totalRobot = robotCapex + robotOpex;

  return {
    year: yearIndex,
    yearLabel: yearIndex === 0 ? "Año 0" : `Año ${yearIndex}`,
    baseSalary,
    imss,
    infonavit,
    vacaciones,
    aguinaldo,
    isn,
    shiftPremium247,
    superiorBenefits,
    cartHours: cartHoursAnnual,
    robotCapex,
    robotOpex,
    totalHuman,
    totalRobot,
  };
}

function convertYear(y: YearBreakdown, currency: RoiCurrency): YearBreakdown {
  const c = (n: number) => fromMxn(n, currency);
  return {
    ...y,
    baseSalary: c(y.baseSalary),
    imss: c(y.imss),
    infonavit: c(y.infonavit),
    vacaciones: c(y.vacaciones),
    aguinaldo: c(y.aguinaldo),
    isn: c(y.isn),
    shiftPremium247: c(y.shiftPremium247),
    superiorBenefits: c(y.superiorBenefits),
    cartHours: c(y.cartHours),
    robotCapex: c(y.robotCapex),
    robotOpex: c(y.robotOpex),
    totalHuman: c(y.totalHuman),
    totalRobot: c(y.totalRobot),
  };
}

export function computeRoiMetrics(input: RoiCalculatorInput): RoiCalculatorResult {
  const yearlyMxn = Array.from({ length: PROJECTION_YEARS + 1 }, (_, i) =>
    computeYearMxn(input, i),
  );
  const yearly = yearlyMxn.map((y) => convertYear(y, input.currency));

  let humanCum = 0;
  let robotCum = 0;
  const accumulatedChart: RoiCalculatorResult["accumulatedChart"] = [];
  const projectionChart: RoiCalculatorResult["projectionChart"] = [];

  for (const y of yearly) {
    humanCum += y.totalHuman;
    robotCum += y.totalRobot;
    accumulatedChart.push({
      yearLabel: y.yearLabel,
      labor: humanCum,
      automation: robotCum,
    });
    projectionChart.push({
      yearLabel: y.yearLabel,
      humanCumulative: humanCum,
      robotCumulative: robotCum,
      annualLabor: y.totalHuman,
    });
  }

  const capex = yearly[0]?.robotCapex ?? 0;
  const annualHumanY1 = yearly[1]?.totalHuman ?? 0;
  const annualOpexRobotY1 = yearly[1]?.robotOpex ?? 0;
  const annualSavingsY1 = annualHumanY1 - annualOpexRobotY1;
  const paybackMonths =
    annualSavingsY1 > 0 ? (capex / annualSavingsY1) * 12 : Infinity;

  let netSavings5Years = -capex;
  for (let i = 1; i <= 5; i += 1) {
    const y = yearly[i];
    if (y) netSavings5Years += y.totalHuman - y.robotOpex;
  }

  const roi5YearsPct = capex > 0 ? (netSavings5Years / capex) * 100 : 0;

  return {
    paybackMonths,
    roi5YearsPct,
    netSavings5Years,
    yearly,
    accumulatedChart,
    projectionChart,
  };
}

export function formatRoiCurrency(
  value: number,
  currency: RoiCurrency,
  locale: RoiLocale,
): string {
  return new Intl.NumberFormat(locale === "es" ? "es-MX" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatRoiNumber(
  value: number,
  locale: RoiLocale,
  digits = 1,
): string {
  if (!Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(locale === "es" ? "es-MX" : "en-US", {
    maximumFractionDigits: digits,
  }).format(value);
}

/** Convierte un monto almacenado en MXN a la moneda de visualización. */
export function displayMoney(mxn: number, currency: RoiCurrency): number {
  return fromMxn(mxn, currency);
}

/** Convierte un monto ingresado por el usuario a MXN (almacenamiento interno). */
export function inputMoneyToMxn(amount: number, currency: RoiCurrency): number {
  return toMxn(amount, currency);
}
