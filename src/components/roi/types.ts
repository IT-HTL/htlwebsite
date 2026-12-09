export type RoiLocale = "es" | "en";

export type RoiCurrency = "MXN" | "USD" | "EUR";

export type RoiChartView = "accumulated" | "breakdown" | "projection";

export type MinWageZone = "general" | "border";

export type SuperiorBenefits = {
  vales: number;
  fondo: number;
  bonos: number;
  transporte: number;
  seguro: number;
  primaDiaria: number;
};

export type SocialCharges = {
  isn: number;
  imss: number;
  infonavit: number;
  aguinaldo: number;
  vacaciones: number;
  shiftPremium247: number;
};

export type YearBreakdown = {
  year: number;
  yearLabel: string;
  baseSalary: number;
  imss: number;
  infonavit: number;
  vacaciones: number;
  aguinaldo: number;
  isn: number;
  shiftPremium247: number;
  superiorBenefits: number;
  cartHours: number;
  robotCapex: number;
  robotOpex: number;
  totalHuman: number;
  totalRobot: number;
};

export type RoiCalculatorInput = {
  wageZone: MinWageZone;
  benefits: SuperiorBenefits;
  cartHoursPerShift: number;
  shiftsPerDay: 1 | 2 | 3;
  staffPerShift: number;
  continuous247: boolean;
  currency: RoiCurrency;
  salaryIncreasePct: number;
  social: SocialCharges;
  robotCapex: number;
  robotOpexPct: number;
};

export type RoiCalculatorResult = {
  paybackMonths: number;
  roi5YearsPct: number;
  netSavings5Years: number;
  yearly: YearBreakdown[];
  accumulatedChart: {
    yearLabel: string;
    labor: number;
    automation: number;
  }[];
  projectionChart: {
    yearLabel: string;
    humanCumulative: number;
    robotCumulative: number;
    annualLabor: number;
  }[];
};

export type RoiCalculatorProps = {
  locale?: RoiLocale;
  accentPrimary?: string;
  accentSecondary?: string;
  themeMode?: "light" | "dark" | "auto";
};

export type ExportFormat = "pdf" | "xlsx";
