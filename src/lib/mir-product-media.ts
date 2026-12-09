import type { MirAmrPageSlug } from "@/lib/mir-amr-routes";

/**
 * Ajustes del vídeo hero por modelo MiR AMR.
 *
 * Edita cada entrada en `MIR_AMR_HERO_VIDEO` para afinar la vista:
 * - `objectFit`: "cover" recorta para llenar; "contain" muestra el robot completo.
 * - `objectPosition`: posición del encuadre (ej. "72% center", "right center", "85% 40%").
 * - `frameInsetLeft`: el vídeo solo ocupa desde este % hacia la derecha (llena ese ancho con cover).
 * - `minHeight` / `minHeightSm`: altura mínima del bloque hero (CSS, ej. "min(88dvh, 820px)").
 * - `opacity`: transparencia del vídeo (0–1).
 * - Campos `*Mobile`: solo &lt;640px; escritorio (sm+) no cambia.
 */
export type MirAmrHeroVideoConfig = {
  src: string;
  opacity?: number;
  /** Opacidad del vídeo solo en móvil (&lt;640px). */
  opacityMobile?: number;
  objectFit?: "cover" | "contain";
  objectPosition?: string;
  /** object-position solo móvil (&lt;640px). */
  objectPositionMobile?: string;
  /** object-position desde breakpoint sm (640px). */
  objectPositionSm?: string;
  /** object-position desde breakpoint lg (1024px). */
  objectPositionLg?: string;
  /** Inicio del marco de vídeo (zona derecha). Ej. "32%" deja el copy a la izquierda. */
  frameInsetLeft?: string;
  /** Marco de vídeo solo móvil (&lt;640px). */
  frameInsetLeftMobile?: string;
  frameInsetLeftSm?: string;
  frameInsetLeftLg?: string;
  minHeight?: string;
  minHeightSm?: string;
};

/** Valores por defecto si un campo no se define en el modelo. */
export const MIR_AMR_HERO_VIDEO_DEFAULTS: Required<
  Pick<
    MirAmrHeroVideoConfig,
    | "opacity"
    | "objectFit"
    | "objectPosition"
    | "objectPositionSm"
    | "objectPositionLg"
    | "minHeight"
    | "minHeightSm"
    | "frameInsetLeft"
    | "frameInsetLeftSm"
    | "frameInsetLeftLg"
  >
> = {
  opacity: 0.98,
  objectFit: "cover",
  objectPosition: "72% center",
  objectPositionSm: "68% center",
  objectPositionLg: "65% center",
  frameInsetLeft: "0",
  frameInsetLeftSm: "0",
  frameInsetLeftLg: "0",
  minHeight: "min(72dvh, 680px)",
  minHeightSm: "min(68dvh, 720px)",
};

/**
 * Configuración por slug — único lugar para afinar cada AMR.
 * Añade o modifica solo los campos que difieran del default.
 */
export const MIR_AMR_HERO_VIDEO: Record<MirAmrPageSlug, MirAmrHeroVideoConfig> = {
  "mir-250": {
    src: "/media/mir250-gray-background.mp4",
  },
  "mir-600": {
    src: "/media/mir600-gray-background.mp4",
  },
  "mir-1350": {
    src: "/media/mir1350-gray-background.mp4",
  },
  "mir-1200-palletjack": {
    src: "/media/mir1200-palletjack-gray-background.mp4",
    /** Escritorio: marco derecho. Móvil: marco ancho (solo &lt;640px). */
    frameInsetLeft: "28%",
    frameInsetLeftMobile: "0",
    frameInsetLeftSm: "32%",
    frameInsetLeftLg: "28%",
    objectFit: "cover",
    objectPosition: "50% 42%",
    objectPositionMobile: "58% 46%",
    objectPositionSm: "52% 45%",
    objectPositionLg: "55% 48%",
    opacityMobile: 0.82,
    minHeight: "min(88dvh, 820px)",
    minHeightSm: "min(85dvh, 880px)",
  },
};

export function getMirAmrHeroVideoConfig(
  slug: string,
): (MirAmrHeroVideoConfig & typeof MIR_AMR_HERO_VIDEO_DEFAULTS) | null {
  if (!(slug in MIR_AMR_HERO_VIDEO)) return null;
  const entry = MIR_AMR_HERO_VIDEO[slug as MirAmrPageSlug];
  return {
    ...MIR_AMR_HERO_VIDEO_DEFAULTS,
    ...entry,
  };
}

/** @deprecated Usar `getMirAmrHeroVideoConfig`. */
export function getMirAmrHeroVideoSrc(slug: string): string | null {
  return getMirAmrHeroVideoConfig(slug)?.src ?? null;
}
