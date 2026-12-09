import type { RoiLocale } from "./types";

export const roiCopy = {
  loader: {
    title: {
      es: "Inicializando analítica ROI HTL",
      en: "Initializing HTL ROI analytics",
    },
    subtitle: {
      es: "Calibrando nómina, carga social y proyección de automatización…",
      en: "Calibrating payroll, social burden and automation projection…",
    },
    steps: {
      es: "Nómina · Carga social · Gráficas · Exportación",
      en: "Payroll · Social burden · Charts · Export",
    },
    ready: { es: "Listo", en: "Ready" },
  },
  header: {
    eyebrow: { es: "Calculadora ROI · HTL Electronics", en: "ROI Calculator · HTL Electronics" },
    title: { es: "Retorno de inversión en automatización", en: "Automation return on investment" },
    subtitle: {
      es: "Modelo financiero con salario mínimo 2026, prestaciones superiores, carga social configurable y proyección robot vs mano de obra.",
      en: "Financial model with 2026 minimum wage, superior benefits, configurable social burden and robot vs labor projection.",
    },
  },
  sections: {
    labor: { es: "Entorno laboral", en: "Labor environment" },
    benefits: { es: "Prestaciones superiores", en: "Superior benefits" },
    benefitsHint: {
      es: "Montos mensuales por colaborador en la moneda seleccionada",
      en: "Monthly amounts per employee in the selected currency",
    },
    operation: { es: "Operación de carritos", en: "Cart operations" },
    advanced: { es: "Configuración avanzada", en: "Advanced configuration" },
    social: { es: "Gastos obligatorios (carga social)", en: "Mandatory charges (social burden)" },
    robot: { es: "Inversión robot HTL", en: "HTL robot investment" },
  },
  charts: {
    accumulated: { es: "Costo acumulado", en: "Accumulated cost" },
    breakdown: { es: "Desglose de gastos", en: "Expense breakdown" },
    projection: { es: "Proyección 15 años", en: "15-year projection" },
  },
  chartLegend: {
    labor: { es: "Mano de obra", en: "Labor" },
    automation: { es: "Automatización robot", en: "Robot automation" },
    humanCum: { es: "Costo humano acumulado", en: "Cumulative human cost" },
    robotCum: { es: "Costo robot acumulado", en: "Cumulative robot cost" },
    annualLabor: { es: "Costo anual mano de obra", en: "Annual labor cost" },
    baseSalary: { es: "Salario base", en: "Base salary" },
    imss: { es: "IMSS", en: "IMSS" },
    infonavit: { es: "INFONAVIT", en: "INFONAVIT" },
    vacaciones: { es: "Vacaciones y primas", en: "Vacations & premiums" },
    aguinaldo: { es: "Aguinaldo", en: "Christmas bonus" },
    isn: { es: "ISN (nómina)", en: "ISN (payroll)" },
    shift247: { es: "Prima turno 24/7", en: "24/7 shift premium" },
    superior: { es: "Prestaciones superiores", en: "Superior benefits" },
    robotCapex: { es: "CAPEX robot", en: "Robot CAPEX" },
    robotOpex: { es: "OpEx soporte robot", en: "Robot support OpEx" },
  },
  kpis: {
    payback: { es: "Recuperación de inversión", en: "Investment payback" },
    roi5: { es: "ROI promedio (5 años)", en: "Average ROI (5 years)" },
    savings5: { es: "Ahorro neto total (5 años)", en: "Net total savings (5 years)" },
    months: { es: "meses", en: "months" },
  },
  fields: {
    wageGeneral: { es: "Resto del país 2026 (~$315/día)", en: "Rest of country 2026 (~$315/day)" },
    wageBorder: { es: "Zona libre de la frontera 2026 (~$470/día)", en: "Border free zone 2026 (~$470/day)" },
    vales: { es: "Vales de despensa", en: "Grocery vouchers" },
    fondo: { es: "Fondo de ahorro", en: "Savings fund" },
    bonos: { es: "Bonos", en: "Bonuses" },
    transporte: { es: "Transporte y comedor", en: "Transport & cafeteria" },
    seguro: { es: "Seguro GMM y de vida", en: "Major medical & life insurance" },
    primaDiaria: { es: "Prima diaria sobre el mínimo", en: "Daily premium over minimum" },
    cartHours: { es: "Horas moviendo carrito (por turno)", en: "Cart moving hours (per shift)" },
    shifts: { es: "Turnos por día", en: "Shifts per day" },
    staff: { es: "Personal en carritos (por turno)", en: "Cart staff (per shift)" },
    continuous: { es: "Operación continua 24/7 (factor 4.2 FTE)", en: "Continuous 24/7 (4.2 FTE factor)" },
    currency: { es: "Tipo de cambio / moneda", en: "Exchange rate / currency" },
    salaryIncrease: { es: "Incremento salarial anual", en: "Annual salary increase" },
    robotCapex: { es: "Inversión CAPEX robot", en: "Robot CAPEX investment" },
    robotOpex: { es: "Soporte OpEx anual (% sobre CAPEX)", en: "Annual support OpEx (% of CAPEX)" },
  },
  social: {
    isn: { es: "ISN", en: "ISN" },
    imss: { es: "IMSS", en: "IMSS" },
    infonavit: { es: "INFONAVIT", en: "INFONAVIT" },
    aguinaldo: { es: "Aguinaldo", en: "Christmas bonus" },
    vacaciones: { es: "Vacaciones", en: "Vacations" },
    shift247: { es: "Prima turno 24/7", en: "24/7 shift premium" },
  },
  export: {
    title: { es: "Descargar análisis", en: "Download analysis" },
    pdf: { es: "Exportar PDF", en: "Export PDF" },
    xlsx: { es: "Exportar Excel", en: "Export Excel" },
    schedule: { es: "Agendar asesoría HTL", en: "Book HTL consultation" },
    contact: { es: "Ir al formulario de contacto", en: "Go to contact form" },
  },
  disclaimer: {
    es: "Proyección orientativa con parámetros configurables. Los resultados finales dependen de ingeniería de detalle, integración y condiciones reales de planta.",
    en: "Indicative projection with configurable parameters. Final results depend on detailed engineering, integration and actual plant conditions.",
  },
} as const;

export function t(
  block: Record<RoiLocale, string>,
  locale: RoiLocale,
): string {
  return block[locale];
}
