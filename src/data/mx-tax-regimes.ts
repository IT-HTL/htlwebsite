/**
 * Catálogo SAT de regímenes fiscales (México) para registro B2B.
 * Fuente: códigos oficiales usados en CFDI.
 */

export type MxTaxRegime = {
  code: string;
  description: string;
};

/** Valor del dropdown para régimen no listado. */
export const MX_TAX_REGIME_OTHER = "OTHER" as const;

export const MX_TAX_REGIMES: readonly MxTaxRegime[] = [
  {
    code: "601",
    description: "RÉGIMEN GENERAL DE LEY PERSONAS MORALES",
  },
  {
    code: "603",
    description: "PERSONAS MORALES CON FINES NO LUCRATIVOS",
  },
  {
    code: "605",
    description:
      "RÉGIMEN DE SUELDOS Y SALARIOS E INGRESOS ASIMILADOS A SALARIOS",
  },
  {
    code: "606",
    description: "RÉGIMEN DE ARRENDAMIENTO",
  },
  {
    code: "607",
    description: "RÉGIMEN DE ENAJENACIÓN O ADQUISICIÓN DE BIENES",
  },
  {
    code: "608",
    description: "RÉGIMEN DE LOS DEMÁS INGRESOS",
  },
  {
    code: "609",
    description: "RÉGIMEN DE CONSOLIDACIÓN",
  },
  {
    code: "610",
    description:
      "RÉGIMEN RESIDENTES EN EL EXTRANJERO SIN ESTABLECIMIENTO PERMANENTE EN MÉXICO",
  },
  {
    code: "611",
    description: "RÉGIMEN DE INGRESOS POR DIVIDENDOS (SOCIOS Y ACCIONISTAS)",
  },
  {
    code: "612",
    description:
      "RÉGIMEN DE LAS PERSONAS FÍSICAS CON ACTIVIDADES EMPRESARIALES Y PROFESIONALES",
  },
  {
    code: "614",
    description: "RÉGIMEN DE LOS INGRESOS POR INTERESES",
  },
  {
    code: "615",
    description: "RÉGIMEN DE LOS INGRESOS POR OBTENCIÓN DE PREMIOS",
  },
  {
    code: "616",
    description: "SIN OBLIGACIONES FISCALES",
  },
  {
    code: "620",
    description:
      "SOCIEDADES COOPERATIVAS DE PRODUCCIÓN QUE OPTAN POR DIFERIR SUS INGRESOS",
  },
  {
    code: "621",
    description: "RÉGIMEN DE INCORPORACIÓN FISCAL",
  },
  {
    code: "622",
    description:
      "RÉGIMEN DE ACTIVIDADES AGRÍCOLAS, GANADERAS, SILVÍCOLAS Y PESQUERAS",
  },
  {
    code: "623",
    description: "RÉGIMEN OPCIONAL PARA GRUPOS DE SOCIEDADES",
  },
  {
    code: "624",
    description: "RÉGIMEN DE LOS COORDINADOS",
  },
  {
    code: "625",
    description:
      "RÉGIMEN DE LAS ACTIVIDADES EMPRESARIALES CON INGRESOS A TRAVÉS DE PLATAFORMAS TECNOLÓGICAS",
  },
  {
    code: "626",
    description: "RÉGIMEN SIMPLIFICADO DE CONFIANZA",
  },
] as const;

export function formatMxTaxRegimeValue(regime: MxTaxRegime): string {
  return `${regime.code} — ${regime.description}`;
}

export function resolveMxTaxRegimeStored(
  selectedCode: string,
  otherText: string,
): string {
  if (selectedCode === MX_TAX_REGIME_OTHER) {
    return otherText.trim();
  }
  const found = MX_TAX_REGIMES.find((r) => r.code === selectedCode);
  return found ? formatMxTaxRegimeValue(found) : selectedCode.trim();
}
