/** Capacidades nominales ya publicadas. No son reglas nuevas de Ingeniería. */
export type PublishedPalletizerLimit = {
  payloadKg: number;
  heightMm: number;
  cyclesMin: number;
};

export type LimitingDatum = "payload" | "cadence" | "height";

export type PalletizerAssessment = {
  weightKg: number | null;
  cadence: number | null;
  heightMm: number | null;
  limiting: LimitingDatum[];
  maxPayloadKg: number;
  maxCyclesMin: number;
  maxHeightMm: number;
};

const LB_TO_KG = 0.453592;

export function assessPalletizerInput(
  input: {
    weightLb: number | null;
    cadence: number | null;
    maxHeightMm: number | null;
  },
  published: readonly PublishedPalletizerLimit[],
): PalletizerAssessment {
  const maxPayloadKg = Math.max(...published.map((item) => item.payloadKg));
  const maxCyclesMin = Math.max(...published.map((item) => item.cyclesMin));
  const maxHeightMm = Math.max(...published.map((item) => item.heightMm));
  const limiting: LimitingDatum[] = [];
  let weightKg: number | null = null;

  if (input.weightLb != null && Number.isFinite(input.weightLb) && input.weightLb >= 0) {
    weightKg = input.weightLb * LB_TO_KG;
    if (weightKg > maxPayloadKg + 0.05) limiting.push("payload");
  }
  if (
    input.cadence != null &&
    Number.isFinite(input.cadence) &&
    input.cadence > maxCyclesMin + 0.5
  ) {
    limiting.push("cadence");
  }
  if (
    input.maxHeightMm != null &&
    Number.isFinite(input.maxHeightMm) &&
    input.maxHeightMm > maxHeightMm + 1
  ) {
    limiting.push("height");
  }

  return {
    weightKg,
    cadence: input.cadence,
    heightMm: input.maxHeightMm,
    limiting,
    maxPayloadKg,
    maxCyclesMin,
    maxHeightMm,
  };
}
