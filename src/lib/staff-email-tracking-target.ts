/**
 * Destino de un proxy /api/t/i|c?u=  (algunos clientes parten la query).
 */

import { isSafeExternalHttpUrl } from "@/lib/staff-email-tracking-html";

export function trackingTargetFromRequest(request: Request): string | null {
  const url = new URL(request.url);
  const keys = ["u", "amp;u", "amp;amp;u"];
  for (const key of keys) {
    const raw = url.searchParams.get(key)?.trim();
    if (!raw) continue;
    const candidates = [raw];
    try {
      candidates.push(decodeURIComponent(raw));
    } catch {
      /* already decoded */
    }
    for (const candidate of candidates) {
      const value = candidate.replace(/&amp;/gi, "&").trim();
      if (isSafeExternalHttpUrl(value)) return value;
    }
  }

  const match = request.url.match(/[?&]u=([^&]+)/i);
  if (match?.[1]) {
    try {
      const value = decodeURIComponent(match[1].replace(/&amp;/gi, "&"));
      if (isSafeExternalHttpUrl(value)) return value;
    } catch {
      /* ignore */
    }
  }
  return null;
}
