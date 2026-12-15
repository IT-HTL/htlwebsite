/**
 * Identidad y puntos de contacto centralizados.
 *
 * Consumo típico: `Footer`, `ContactPageClient`, `WhatsAppFloating`, `layout` (favicon),
 * cualquier CTA que deba mantener el mismo número/mail que legal o branding.
 *
 * Nota: `SITE_LOGO_SRC` apunta a `public/…`; si el archivo no está en `public`, Next no lo servirá.
 */

// --- WhatsApp / redes (URLs absolutas salvo tel/mail) ---
export const WHATSAPP_E164 = "523314793446";

// --- Marca ---
/** Nombre corto (UI, títulos, alt). */
export const SITE_NAME = "HTL Electronics";
/** Razón social — preferido en Google (site name) y JSON-LD Organization. */
export const SITE_LEGAL_NAME = "HTL Electronics S.A de C.V";
/** Favicon / logo para buscadores (ruta sin espacios, ≥48×48 recomendado). */
export const SITE_LOGO_SRC = "/brand/htl-logo.png";
/** Misma marca, horizontal — alta resolución para watermarks y bloques grandes. */
export const SITE_LOGO_HIRES_SRC = "/brand/htl-logo-email.png";

// --- Site URL (canonical, sitemap, JSON-LD, Open Graph).
// Prioridad: NEXT_PUBLIC_SITE_URL (dominio propio en Vercel) → fallback vercel.app.
// Nota SEO: en *.vercel.app Google suele mostrar "Vercel" como nombre del sitio aunque los meta tags sean correctos.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.htlelectronics.com";

/** Texto prellenado de wa.me. El visitante completa la frase al abrir el chat. */
export function whatsappPrefillText(locale: "es" | "en"): string {
  const line =
    locale === "es"
      ? "Hola HTL, me comunico desde su web oficial, estoy interesado en..."
      : "Hello HTL, I'm contacting you from your official website, I'm interested in...";
  return `${line}\n${SITE_URL}`;
}

export function whatsappChatHref(locale: "es" | "en"): string {
  return `https://wa.me/${WHATSAPP_E164}?text=${encodeURIComponent(
    whatsappPrefillText(locale),
  )}`;
}

// --- Contacto directo ---
export const CONTACT_EMAIL = "jcruz@htlelec.com";
/** Destinatarios de toda solicitud de contacto del sitio (formulario y popup). */
export const CONTACT_LEAD_EMAILS = [
  "hleach@htlelec.com",
  "xquintero@htlelec.com",
  "jcruz@htlelec.com",
  "fsanchez@htlelec.com",
] as const;
export const CONTACT_PHONE_E164 = "523314793446";
export const CONTACT_PHONE_DISPLAY = "(33) 14793446";

export const SOCIAL_FACEBOOK_URL = "https://www.facebook.com/htlelec";
/** Feed público de publicaciones de la empresa. */
export const SOCIAL_LINKEDIN_URL =
  "https://www.linkedin.com/company/htl-electronics/posts/";
/** Página de empresa usada para sincronizar posts vía JSON-LD público (invitado). */
export const LINKEDIN_COMPANY_FETCH_URL =
  "https://www.linkedin.com/company/htl-electronics/";
export const SOCIAL_YOUTUBE_URL = "https://www.youtube.com/@htlelectronicssadecv2980";
/** ID del canal HTL — usado para el feed RSS público de videos. */
export const YOUTUBE_CHANNEL_ID = "UCUdfAaLwnun1javJHf-TcLA";
export const YOUTUBE_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;

/** Google Analytics 4 — measurement ID (gtag.js). */
export const GA_MEASUREMENT_ID = "G-83CE2LFMTH";

/** Google Ads — ID de cuenta (gtag.js, mismo cargador que GA4). */
export const GOOGLE_ADS_ID = "AW-983132457";

/** Conversión de Google Ads: envío de formulario de lead. */
export const GOOGLE_ADS_LEAD_CONVERSION = "AW-983132457/IKkvCNWimrcdEKnS5dQD";

/** Fondo paletizador en home — variante por tema claro/oscuro. */
export const PALETIZADOR_BG = {
  light: "/media/Paletizador_2.svg",
  dark: "/media/Paletizador_2_dark_theme.svg",
} as const;

/** Vídeo de fondo del hero (servido desde `/public/media`). */
export const HERO_VIDEO = {
  mp4: "/media/palletizer-hero.mp4",
  webm: "/media/palletizer-hero.webm",
  poster: "/media/palletizer-hero-poster.webp",
  /** Fuente 4K — solo para regenerar con `npm run optimize:hero-video`. */
  source: "/media/hero-loop.mp4",
  fallbackLight: PALETIZADOR_BG.light,
  fallbackDark: PALETIZADOR_BG.dark,
} as const;

/** Opacidad del vídeo hero sobre el poster (0–1). */
export const HERO_VIDEO_OPACITY = 1.0;
