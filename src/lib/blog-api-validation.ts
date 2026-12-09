import type {
  BlogBentoSize,
  BlogPost,
  BlogPostAccentMode,
  BlogPostCategory,
  BlogPostThemeMode,
  BlogReportSection,
} from "@/data/blog-types";
import type { Locale } from "@/data/navigation";

const LOCAL_CATEGORIES: BlogPostCategory[] = [
  "htl-news",
  "htl-report",
  "events",
  "certifications",
];

const BENTO_SIZES: BlogPost["bentoSize"][] = [
  "compact",
  "tall",
  "featured",
];

type LocaleText = Record<Locale, string>;

export type CreateBlogPostInput = {
  id?: string;
  category: BlogPostCategory;
  bentoSize?: BlogBentoSize;
  title: LocaleText;
  excerpt: LocaleText;
  body?: LocaleText;
  publishedAt: string;
  courseDate?: string;
  imageUrl?: string;
  imageUrls?: string[];
  ctaHref?: string;
  themeMode?: BlogPostThemeMode;
  accentMode?: BlogPostAccentMode;
  certificationCapacity?: number;
  objectiveKeywords?: Record<Locale, string[]>;
  reportSections?: BlogReportSection[];
  reportRelevance?: LocaleText;
  reportTags?: string[];
  archived?: boolean;
};

function isLocaleText(value: unknown): value is LocaleText {
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  return typeof o.es === "string" && typeof o.en === "string";
}

function isKeywordList(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every((k) => typeof k === "string" && k.trim().length > 0)
  );
}

function isLocaleKeywordMap(
  value: unknown,
): value is Record<Locale, string[]> {
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  return isKeywordList(o.es) && isKeywordList(o.en);
}

function isReportSection(value: unknown): value is BlogReportSection {
  if (!value || typeof value !== "object") return false;
  const o = value as Record<string, unknown>;
  if (typeof o.id !== "string" || !o.id.trim()) return false;
  if (!isLocaleText(o.heading)) return false;
  if (!isLocaleText(o.content)) return false;

  if (o.imageUrl !== undefined) {
    if (typeof o.imageUrl !== "string" || !isAllowedBlogMediaUrl(o.imageUrl)) {
      return false;
    }
  }
  if (o.videoUrl !== undefined) {
    if (typeof o.videoUrl !== "string" || !isAllowedBlogMediaUrl(o.videoUrl)) {
      return false;
    }
  }
  if (o.mediaCaption !== undefined && !isLocaleText(o.mediaCaption)) {
    return false;
  }

  return true;
}

function isReportSections(value: unknown): value is BlogReportSection[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(isReportSection)
  );
}

export function slugifyId(raw: string): string {
  const base = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return base ? `local-${base}` : `local-${Date.now()}`;
}

function isIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

function isInternalPath(value: string): boolean {
  return value.startsWith("/") && !value.startsWith("//");
}

/** Rutas bajo public/, proxy de blog o URLs en Vercel Blob del proyecto. */
export function isAllowedBlogImageUrl(value: string): boolean {
  if (isInternalPath(value)) return true;
  if (value.startsWith("/api/blog/media/")) return true;
  try {
    const host = new URL(value).hostname;
    return (
      host.endsWith(".public.blob.vercel-storage.com") ||
      host.endsWith(".blob.vercel-storage.com")
    );
  } catch {
    return false;
  }
}

/** Imágenes y vídeos permitidos en secciones de informes. */
export function isAllowedBlogMediaUrl(value: string): boolean {
  return isAllowedBlogImageUrl(value);
}

export function validateCreateBlogPostInput(
  body: unknown,
): { ok: true; data: CreateBlogPostInput } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "El cuerpo debe ser un objeto JSON." };
  }

  const o = body as Record<string, unknown>;

  if (!LOCAL_CATEGORIES.includes(o.category as BlogPostCategory)) {
    return {
      ok: false,
      error: `category debe ser uno de: ${LOCAL_CATEGORIES.join(", ")}`,
    };
  }

  if (!isLocaleText(o.title)) {
    return {
      ok: false,
      error: "title debe ser { es: string, en: string } con ambos idiomas.",
    };
  }

  if (!isLocaleText(o.excerpt)) {
    return {
      ok: false,
      error: "excerpt debe ser { es: string, en: string } con ambos idiomas.",
    };
  }

  if (o.body !== undefined && !isLocaleText(o.body)) {
    return {
      ok: false,
      error: "body, si se envía, debe ser { es: string, en: string }.",
    };
  }

  if (typeof o.publishedAt !== "string" || !isIsoDate(o.publishedAt)) {
    return {
      ok: false,
      error: "publishedAt debe ser fecha ISO (YYYY-MM-DD), por ejemplo 2026-06-04.",
    };
  }

  if (o.bentoSize !== undefined && !BENTO_SIZES.includes(o.bentoSize as BlogBentoSize)) {
    return {
      ok: false,
      error: `bentoSize debe ser uno de: ${BENTO_SIZES.join(", ")}`,
    };
  }

  if (o.id !== undefined && typeof o.id !== "string") {
    return { ok: false, error: "id debe ser string si se proporciona." };
  }

  if (typeof o.id === "string" && !/^local-[a-z0-9-]+$/.test(o.id)) {
    return {
      ok: false,
      error: "id debe empezar con local- y usar solo letras minúsculas, números y guiones.",
    };
  }

  if (o.imageUrl !== undefined && typeof o.imageUrl !== "string") {
    return { ok: false, error: "imageUrl debe ser string." };
  }

  if (o.imageUrl !== undefined && !isAllowedBlogImageUrl(o.imageUrl)) {
    return {
      ok: false,
      error:
        "imageUrl debe ser ruta interna (/...) o URL de Vercel Blob del proyecto.",
    };
  }

  if (o.imageUrls !== undefined) {
    if (!Array.isArray(o.imageUrls) || o.imageUrls.some((u) => typeof u !== "string")) {
      return { ok: false, error: "imageUrls debe ser un arreglo de strings." };
    }
    if (o.imageUrls.some((u) => !isAllowedBlogImageUrl(u))) {
      return {
        ok: false,
        error:
          "Cada imageUrls debe ser ruta interna o URL de Vercel Blob del proyecto.",
      };
    }
  }

  if (o.ctaHref !== undefined) {
    if (typeof o.ctaHref !== "string" || !isInternalPath(o.ctaHref)) {
      return {
        ok: false,
        error: "ctaHref debe ser ruta interna (ej. /contacto, /servicios/training-center).",
      };
    }
  }

  if (
    o.themeMode != null &&
    o.themeMode !== "dark" &&
    o.themeMode !== "light"
  ) {
    return { ok: false, error: "themeMode debe ser dark o light." };
  }

  if (
    o.accentMode != null &&
    o.accentMode !== "coral" &&
    o.accentMode !== "neon"
  ) {
    return { ok: false, error: "accentMode debe ser coral o neon." };
  }

  const category = o.category as BlogPostCategory;

  if (category === "certifications") {
    const cap = o.certificationCapacity;
    if (
      typeof cap !== "number" ||
      !Number.isInteger(cap) ||
      cap < 1 ||
      cap > 9999
    ) {
      return {
        ok: false,
        error:
          "certificationCapacity es obligatorio para certificaciones (entero entre 1 y 9999).",
      };
    }

    if (typeof o.courseDate !== "string" || !isIsoDate(o.courseDate)) {
      return {
        ok: false,
        error:
          "courseDate es obligatorio para certificaciones (YYYY-MM-DD, fecha estimada del curso).",
      };
    }
  } else {
    if (o.certificationCapacity !== undefined) {
      return {
        ok: false,
        error: "certificationCapacity solo aplica a category certifications.",
      };
    }
    if (o.courseDate !== undefined) {
      return {
        ok: false,
        error: "courseDate solo aplica a category certifications.",
      };
    }
  }

  if (category === "htl-report") {
    if (!isLocaleKeywordMap(o.objectiveKeywords)) {
      return {
        ok: false,
        error:
          "objectiveKeywords es obligatorio para htl-report: { es: string[], en: string[] } con al menos una keyword por idioma.",
      };
    }
    if (!isReportSections(o.reportSections)) {
      return {
        ok: false,
        error:
          "reportSections es obligatorio para htl-report: arreglo de { id, heading: {es,en}, content: {es,en} } con al menos una sección.",
      };
    }
    if (o.reportRelevance !== undefined && !isLocaleText(o.reportRelevance)) {
      return {
        ok: false,
        error: "reportRelevance, si se envía, debe ser { es: string, en: string }.",
      };
    }
    if (o.reportTags !== undefined) {
      if (
        !Array.isArray(o.reportTags) ||
        o.reportTags.some((t) => typeof t !== "string" || !t.trim())
      ) {
        return {
          ok: false,
          error: "reportTags debe ser un arreglo de strings no vacíos.",
        };
      }
    }
  } else {
    if (o.objectiveKeywords !== undefined) {
      return {
        ok: false,
        error: "objectiveKeywords solo aplica a category htl-report.",
      };
    }
    if (o.reportSections !== undefined) {
      return {
        ok: false,
        error: "reportSections solo aplica a category htl-report.",
      };
    }
    if (o.reportRelevance !== undefined) {
      return {
        ok: false,
        error: "reportRelevance solo aplica a category htl-report.",
      };
    }
    if (o.reportTags !== undefined) {
      return {
        ok: false,
        error: "reportTags solo aplica a category htl-report.",
      };
    }
  }

  return {
    ok: true,
    data: {
      id: typeof o.id === "string" ? o.id : undefined,
      category: o.category as BlogPostCategory,
      bentoSize: o.bentoSize as BlogBentoSize | undefined,
      title: o.title,
      excerpt: o.excerpt,
      body: o.body as LocaleText | undefined,
      publishedAt: o.publishedAt,
      courseDate:
        category === "certifications"
          ? (o.courseDate as string)
          : undefined,
      imageUrl: o.imageUrl as string | undefined,
      imageUrls: o.imageUrls as string[] | undefined,
      ctaHref: o.ctaHref as string | undefined,
      themeMode: o.themeMode as BlogPostThemeMode | undefined,
      accentMode: o.accentMode as BlogPostAccentMode | undefined,
      certificationCapacity:
        category === "certifications"
          ? (o.certificationCapacity as number)
          : undefined,
      objectiveKeywords:
        category === "htl-report"
          ? (o.objectiveKeywords as Record<Locale, string[]>)
          : undefined,
      reportSections:
        category === "htl-report"
          ? (o.reportSections as BlogReportSection[])
          : undefined,
      reportRelevance:
        category === "htl-report"
          ? (o.reportRelevance as LocaleText | undefined)
          : undefined,
      reportTags:
        category === "htl-report"
          ? (o.reportTags as string[] | undefined)?.map((t) => t.trim())
          : undefined,
    },
  };
}

export function blogPostToCreateInput(post: BlogPost): CreateBlogPostInput {
  return {
    id: post.id,
    category: post.category,
    bentoSize: post.bentoSize,
    title: post.title,
    excerpt: post.excerpt,
    body: post.body,
    publishedAt: post.publishedAt,
    courseDate: post.courseDate,
    imageUrl: post.imageUrl,
    imageUrls: post.imageUrls,
    ctaHref: post.ctaHref,
    themeMode: post.themeMode,
    accentMode: post.accentMode,
    certificationCapacity: post.certificationCapacity,
    objectiveKeywords: post.objectiveKeywords,
    reportSections: post.reportSections,
    reportRelevance: post.reportRelevance,
    reportTags: post.reportTags,
    archived: post.archived,
  };
}

export function defaultBentoSize(category: BlogPostCategory): BlogBentoSize {
  if (category === "events") return "featured";
  if (category === "htl-report") return "featured";
  return "compact";
}

export function buildBlogPostFromInput(input: CreateBlogPostInput): BlogPost {
  const id =
    input.id ??
    slugifyId(input.title.es || input.title.en || "publicacion");

  const imageUrls =
    input.imageUrls ??
    (input.imageUrl ? [input.imageUrl] : undefined);

  return {
    id,
    source: "local",
    category: input.category,
    bentoSize: input.bentoSize ?? defaultBentoSize(input.category),
    title: input.title,
    excerpt: input.excerpt,
    body: input.body,
    publishedAt: input.publishedAt,
    courseDate:
      input.category === "certifications" ? input.courseDate : undefined,
    imageUrl: input.imageUrl ?? imageUrls?.[0],
    imageUrls,
    ctaHref: input.ctaHref,
    themeMode: input.themeMode,
    accentMode: input.accentMode,
    certificationCapacity:
      input.category === "certifications"
        ? input.certificationCapacity
        : undefined,
    objectiveKeywords:
      input.category === "htl-report" ? input.objectiveKeywords : undefined,
    reportSections:
      input.category === "htl-report" ? input.reportSections : undefined,
    reportRelevance:
      input.category === "htl-report" ? input.reportRelevance : undefined,
    reportTags:
      input.category === "htl-report" ? input.reportTags : undefined,
    archived: input.archived === true,
  };
}

/** Actualiza un post del almacén conservando id y source. */
export function updateBlogPostFromInput(
  existing: BlogPost,
  input: CreateBlogPostInput,
): BlogPost {
  const built = buildBlogPostFromInput({ ...input, id: existing.id });
  return {
    ...built,
    id: existing.id,
    source: existing.source,
    archived: input.archived === true,
  };
}
