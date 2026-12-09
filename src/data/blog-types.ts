import type { Locale } from "@/data/navigation";

/** Categoría de filtro en la UI del blog. */
export type BlogPostCategory =
  | "htl-news"
  | "htl-report"
  | "linkedin"
  | "youtube"
  | "events"
  | "certifications";

/** Sección de un informe técnico HTL Report (genera el índice y los H2). */
export type BlogReportSection = {
  id: string;
  heading: Record<Locale, string>;
  content: Record<Locale, string>;
  /** Imagen ilustrativa opcional del apartado. */
  imageUrl?: string;
  /** Vídeo ilustrativo opcional (prioridad sobre imageUrl si ambos existen). */
  videoUrl?: string;
  /** Pie de foto / descripción accesible del medio. */
  mediaCaption?: Record<Locale, string>;
};

export type BlogFilter = "all" | BlogPostCategory;

export type BlogPostSource = "local" | "linkedin" | "youtube";

/** Tamaño visual en el grid Bento. */
export type BlogBentoSize = "compact" | "tall" | "featured";

/** Apariencia de la página de detalle (publicaciones locales). */
export type BlogPostThemeMode = "dark" | "light";
export type BlogPostAccentMode = "coral" | "neon";

export type BlogPost = {
  id: string;
  source: BlogPostSource;
  category: BlogPostCategory;
  bentoSize: BlogBentoSize;
  title: Record<Locale, string>;
  excerpt: Record<Locale, string>;
  /** Texto completo para la página de detalle. */
  body?: Record<Locale, string>;
  /** ISO 8601 (YYYY-MM-DD). Orden en el blog y fecha visible (salvo certificaciones). */
  publishedAt: string;
  /** Fecha estimada del curso (solo certifications); es la que se muestra al público. */
  courseDate?: string;
  /** Imagen principal en tarjetas. */
  imageUrl?: string;
  /** Galería en detalle (LinkedIn multi-foto, etc.). */
  imageUrls?: string[];
  /** Vídeo nativo de LinkedIn, si aplica. */
  videoUrl?: string;
  /** URL original en LinkedIn. */
  linkedInUrl?: string;
  /** ID de vídeo embebible de YouTube. */
  youtubeVideoId?: string;
  /** URL del vídeo en YouTube. */
  youtubeUrl?: string;
  /** Destino interno adicional en publicaciones locales. */
  ctaHref?: string;
  /** Tema visual en la página de detalle (solo source local). */
  themeMode?: BlogPostThemeMode;
  /** Color de acento en la página de detalle (solo source local). */
  accentMode?: BlogPostAccentMode;
  /** Plazas previstas (solo category certifications). */
  certificationCapacity?: number;
  /** Republicación / contenido compartido por HTL (p. ej. LinkedIn). */
  isSharedPost?: boolean;
  /** Autor o fuente original cuando es compartida. */
  sharedFrom?: Record<Locale, string>;
  /** Perfil LinkedIn del autor original. */
  sharedFromUrl?: string;
  /** Comentario de HTL al compartir. */
  htlCommentary?: Record<Locale, string>;
  /** Texto original de la publicación compartida. */
  originalBody?: Record<Locale, string>;
  /** Título o primera línea del contenido original. */
  originalTitle?: Record<Locale, string>;
  /** HTL Report: keywords objetivo SEO (por idioma). */
  objectiveKeywords?: Record<Locale, string[]>;
  /** HTL Report: secciones del informe (temario + desarrollo). */
  reportSections?: BlogReportSection[];
  /** HTL Report: nota interna/estratégica de relevancia comercial. */
  reportRelevance?: Record<Locale, string>;
  /** HTL Report: etiquetas temáticas (automatización, cobots, logística…). */
  reportTags?: string[];
  /** Oculta del blog público sin borrar del almacén. */
  archived?: boolean;
};
