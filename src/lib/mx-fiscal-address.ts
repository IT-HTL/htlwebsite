/**
 * Helpers de dirección fiscal B2B (formateo + lookup CP).
 */

export type FiscalAddressParts = {
  postalCode: string;
  state: string;
  municipality: string;
  neighborhood: string;
  street: string;
  exteriorNumber: string;
  interiorNumber?: string;
};

export type MxPostalLookupResponse = {
  found: boolean;
  postalCode?: string;
  state?: string;
  municipality?: string;
  neighborhoods?: string[];
  error?: string;
};

export function formatFiscalAddress(parts: FiscalAddressParts): string {
  const line1 = [
    parts.street.trim(),
    parts.exteriorNumber.trim()
      ? `No. Ext. ${parts.exteriorNumber.trim()}`
      : null,
    parts.interiorNumber?.trim()
      ? `No. Int. ${parts.interiorNumber.trim()}`
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  const line2 = [
    parts.neighborhood.trim() ? `Col. ${parts.neighborhood.trim()}` : null,
    parts.municipality.trim(),
    parts.state.trim(),
    parts.postalCode.trim() ? `C.P. ${parts.postalCode.trim()}` : null,
    "México",
  ]
    .filter(Boolean)
    .join(", ");

  return [line1, line2].filter(Boolean).join(" · ");
}

export async function lookupMxPostalCode(
  postalCode: string,
): Promise<MxPostalLookupResponse> {
  const cp = postalCode.replace(/\D/g, "");
  if (!/^\d{5}$/.test(cp)) {
    return { found: false, error: "CP inválido" };
  }
  try {
    const response = await fetch(`/api/mx/postal-code?cp=${cp}`);
    const data = (await response.json()) as MxPostalLookupResponse;
    return data;
  } catch {
    return { found: false, error: "No se pudo consultar el CP" };
  }
}
