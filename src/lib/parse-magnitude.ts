/**
 * Lee la primera magnitud de una etiqueta ya formateada.
 * El separador de miles (1,750 o 1.750) no se trata como decimal.
 * El decimal real se conserva: 7.5, 12.5, 17.5.
 */
export function parseMagnitude(value: string): number | null {
  const upTo = value.match(/up to\s+(\d[\d.,]*)/i);
  const source = upTo ? upTo[1] : value;
  const match = source.match(/\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d+)?/);
  if (!match) return null;
  return parseMagnitudeToken(match[0]);
}

export function parseMagnitudeToken(token: string): number {
  if (/^\d{1,3}(,\d{3})+$/.test(token)) {
    return Number(token.replace(/,/g, ""));
  }
  if (/^\d{1,3}(\.\d{3})+$/.test(token)) {
    return Number(token.replace(/\./g, ""));
  }
  return Number(token.replace(",", "."));
}
