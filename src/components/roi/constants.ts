import type {
  MinWageZone,
  RoiCalculatorInput,
  RoiCurrency,
  SuperiorBenefits,
  SocialCharges,
} from "./types";

/** Salario mínimo diario 2026 (MXN). */
export const MIN_WAGE_DAILY_2026: Record<MinWageZone, number> = {
  general: 315,
  border: 470,
};

export const DAYS_PER_MONTH = 30.4;
export const WORK_DAYS_PER_MONTH = 22;
export const FTE_FACTOR_24_7 = 4.2;
export const PROJECTION_YEARS = 15;
export const BREAKDOWN_YEARS = 5;
export const LOADER_DURATION_MS = 2600;

export const FX_FROM_MXN: Record<RoiCurrency, number> = {
  MXN: 1,
  USD: 0.058,
  EUR: 0.054,
};

export const DEFAULT_BENEFITS: SuperiorBenefits = {
  vales: 1500,
  fondo: 800,
  bonos: 600,
  transporte: 1200,
  seguro: 450,
  primaDiaria: 18,
};

export const DEFAULT_SOCIAL: SocialCharges = {
  isn: 3,
  imss: 22,
  infonavit: 5,
  aguinaldo: 4.1,
  vacaciones: 3.5,
  shiftPremium247: 12,
};

export const DEFAULT_INPUT: RoiCalculatorInput = {
  wageZone: "general",
  benefits: DEFAULT_BENEFITS,
  cartHoursPerShift: 1,
  shiftsPerDay: 1,
  staffPerShift: 2,
  continuous247: false,
  currency: "MXN",
  salaryIncreasePct: 6,
  social: DEFAULT_SOCIAL,
  robotCapex: 350000,
  robotOpexPct: 3.5,
};

/** Acentos del sitio HTL (coral / neon). */
export const SITE_ACCENTS = {
  coral: { primary: "#e63946", secondary: "#10B981", glow: "#ff922b" },
  neon: { primary: "#22d3ee", secondary: "#34d399", glow: "#a5f3fc" },
} as const;
