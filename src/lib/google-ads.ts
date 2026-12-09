import { GOOGLE_ADS_LEAD_CONVERSION } from "@/lib/constants";

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: GtagFn;
  }
}

/**
 * Avisa a Google Ads de que se envió un formulario de lead.
 * Si gtag aún no cargó, deja el evento en dataLayer para que se procese después.
 */
export function trackLeadFormConversion(): void {
  if (typeof window === "undefined") return;
  window.dataLayer = window.dataLayer ?? [];
  if (typeof window.gtag !== "function") {
    window.gtag = function gtag() {
      // gtag.js espera el objeto `arguments`, igual que el snippet oficial.
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer?.push(arguments);
    } as GtagFn;
  }
  window.gtag("event", "conversion", {
    send_to: GOOGLE_ADS_LEAD_CONVERSION,
  });
}
