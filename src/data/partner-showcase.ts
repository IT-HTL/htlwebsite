import type { Locale } from "@/data/navigation";
import { partnersNavItems } from "@/data/navigation";

/** Gradiente de tarjeta por slug de partner. */
export const partnerBrandAccent: Record<string, string> = {
  "teradyne-robotics": "from-red-500/22 to-cyan-500/15",
  robotiq: "from-amber-500/18 to-orange-600/15",
  "wheel-me": "from-steel/20 to-mist/25",
};

/** Logos en `public/Resources_Videos_and_Images`. */
export const partnerLogos: Record<string, string> = {
  "teradyne-robotics": "/Resources_Videos_and_Images/Teradyne_logo.svg",
  robotiq: "/Resources_Videos_and_Images/Robotiq_logo.svg",
  "wheel-me": "/Resources_Videos_and_Images/Wheel_me_logo.svg",
};

export const partnerLogoDimensions: Record<
  string,
  { width: number; height: number }
> = {
  "teradyne-robotics": { width: 841, height: 87 },
  robotiq: { width: 1244, height: 308 },
  "wheel-me": { width: 500, height: 179 },
};

export function partnerSlugFromHref(href: string, navKey?: string): string {
  if (navKey) return navKey;
  if (!href.startsWith("/partners/")) return "partner";
  return href.replace("/partners/", "").split("#")[0];
}

export function partnerPath(href: string, locale: Locale = "es"): string {
  if (locale === "en" && href.startsWith("/") && !href.startsWith("/en")) {
    return `/en${href}`;
  }
  return href;
}

/** Ítems del carrusel (misma fuente que home y mega-menú). */
export const partnerCarouselItems = partnersNavItems;
