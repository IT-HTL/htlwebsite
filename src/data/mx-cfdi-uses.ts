/**
 * Catálogo SAT de Uso de CFDI (México) para registro.
 * Fuente: claves oficiales CFDI 4.0.
 */

export type MxCfdiUse = {
  code: string;
  description: string;
};

export const MX_CFDI_USES: readonly MxCfdiUse[] = [
  { code: "G01", description: "Adquisición de mercancías" },
  { code: "G02", description: "Devoluciones, descuentos o bonificaciones" },
  { code: "G03", description: "Gastos en General" },
  { code: "I01", description: "Construcciones" },
  {
    code: "I02",
    description: "Mobiliario y Equipo de Oficina por construcciones",
  },
  { code: "I03", description: "Equipo de transporte" },
  { code: "I04", description: "Equipo de cómputo y accesorios" },
  {
    code: "I05",
    description: "Dados, troqueles, moldes, matrices y herramientas",
  },
  { code: "I06", description: "Comunicaciones telefónicas" },
  { code: "I07", description: "Comunicaciones satelitales" },
  { code: "I08", description: "Otras máquinas y equipo" },
  {
    code: "D01",
    description: "Honorarios médicos, dentales y hospitalarios",
  },
  {
    code: "D02",
    description: "Gastos médicos por incapacidad o discapacidad",
  },
  { code: "D03", description: "Gastos funerales" },
  { code: "D04", description: "Donativos" },
  {
    code: "D05",
    description:
      "Intereses reales efectivamente pagados por créditos hipotecarios (Casa habitación)",
  },
  { code: "D06", description: "Aportaciones voluntarias al SAR" },
  { code: "D07", description: "Primas por seguros de gastos médicos" },
  {
    code: "D08",
    description: "Gastos por transportación escolar obligatoria",
  },
  {
    code: "D09",
    description:
      "Depósitos en cuentas para el ahorro, primas que tengan como base planes de pensiones",
  },
  {
    code: "D10",
    description: "Pagos por servicios educativos (colegiaturas)",
  },
  { code: "P01", description: "Por definir" },
] as const;

export function formatMxCfdiUseValue(use: MxCfdiUse): string {
  return `${use.code} — ${use.description}`;
}

export function resolveMxCfdiUseStored(code: string): string {
  const found = MX_CFDI_USES.find((u) => u.code === code);
  return found ? formatMxCfdiUseValue(found) : code.trim();
}
