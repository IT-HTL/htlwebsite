import { blogCopy } from "@/data/blog-content";
import type { BlogFilter, BlogPost } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";
import {
  isExcludedImageUrl,
  isPostMediaUrl,
} from "@/lib/linkedin-media-validation";

/** Fusiona CMS local (estático + store API) con LinkedIn y YouTube. */
export function mergeBlogPosts(
  localPosts: BlogPost[],
  linkedInPosts: BlogPost[],
  youtubePosts: BlogPost[] = [],
): BlogPost[] {
  return [...localPosts, ...linkedInPosts, ...youtubePosts].sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export function blogDetailPath(id: string, locale: Locale): string {
  return locale === "en" ? `/en/blog/${id}` : `/blog/${id}`;
}

export function filterBlogPosts(
  posts: BlogPost[],
  filter: BlogFilter,
): BlogPost[] {
  if (filter === "all") return posts;
  if (filter === "linkedin") {
    return posts.filter(
      (p) => p.category === "linkedin" || p.source === "linkedin",
    );
  }
  if (filter === "youtube") {
    return posts.filter(
      (p) => p.category === "youtube" || p.source === "youtube",
    );
  }
  return posts.filter((p) => p.category === filter);
}

/** Fecha visible en tarjetas y detalle (certificaciones → fecha del curso). */
export function resolveBlogDisplayDate(post: BlogPost): string {
  if (post.category === "certifications" && post.courseDate) {
    return post.courseDate;
  }
  return post.publishedAt;
}

export function formatBlogDate(isoDate: string, locale: Locale): string {
  const date = new Date(`${isoDate}T12:00:00`);
  return new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function isLinkedInMediaImage(url: string): boolean {
  return /feedshare|videocover|playlist\/vid/i.test(url);
}

/** URL de imagen LinkedIn en la mayor resolución disponible (solo lightbox). */
export function linkedInImageHighRes(url: string): string {
  const normalized = url.replace(/&amp;/g, "&");
  if (!isLinkedInMediaImage(normalized)) return normalized;
  if (normalized.includes("feedshare-image-high-res")) return normalized;
  // Miniaturas de vídeo y covers: mantener URL original (high-res no aplica).
  if (/feedshare-thumbnail|videocover|playlist\/vid/i.test(normalized)) {
    return normalized;
  }

  return normalized
    .replace(/feedshare-shrink_1280/g, "feedshare-image-high-res")
    .replace(/feedshare-shrink_800/g, "feedshare-image-high-res")
    .replace(/feedshare-shrink_\d+/g, "feedshare-image-high-res");
}

/** URL fiable para tarjetas / vista previa (sin forzar high-res). */
export function linkedInImagePreview(url: string): string {
  const normalized = url.replace(/&amp;/g, "&");
  if (!normalized.includes("feedshare-image-high-res")) return normalized;
  return normalized.replace(
    "feedshare-image-high-res",
    "feedshare-shrink_1280",
  );
}

/** Variantes de URL a probar cuando la preview falla (mismo criterio que el lightbox). */
export function linkedInImageVariants(url: string): string[] {
  const normalized = url.replace(/&amp;/g, "&");
  if (!isLinkedInMediaImage(normalized)) return [normalized];

  const ordered: string[] = [];
  const add = (candidate: string) => {
    const value = candidate.replace(/&amp;/g, "&");
    if (value && !ordered.includes(value)) ordered.push(value);
  };

  add(linkedInImagePreview(normalized));
  add(normalized);
  add(linkedInImageHighRes(normalized));

  const shrinkBase = normalized
    .replace(/feedshare-image-high-res/i, "feedshare-shrink_1280")
    .replace(/feedshare-shrink_\d+/i, "feedshare-shrink_1280");

  if (shrinkBase.includes("feedshare-shrink_1280")) {
    add(shrinkBase.replace("feedshare-shrink_1280", "feedshare-shrink_800"));
    add(shrinkBase.replace("feedshare-shrink_1280", "feedshare-shrink_480"));
  }

  return ordered.length ? ordered : [normalized];
}

/** Precarga URLs en segundo plano (p. ej. carrusel / lightbox). */
export function preloadImageUrls(urls: string[]): void {
  if (typeof window === "undefined") return;
  for (const raw of urls) {
    if (!raw) continue;
    const img = new window.Image();
    img.decoding = "async";
    img.src = raw.replace(/&amp;/g, "&");
  }
}

export function toDisplayImageUrls(
  urls: string[],
  source: BlogPost["source"],
): string[] {
  if (source !== "linkedin") return urls;
  return urls.map(linkedInImageHighRes);
}

export function isYouTubeThumbnail(url: string): boolean {
  return /ytimg\.com|youtube\.com\/vi\//i.test(url);
}

/** Imágenes locales o Blob del proyecto (resolución nativa en lightbox). */
export function isBlogNativeImageUrl(url: string): boolean {
  const normalized = url.replace(/&amp;/g, "&");
  if (normalized.startsWith("/")) return true;
  try {
    return new URL(normalized).hostname.endsWith(
      ".public.blob.vercel-storage.com",
    );
  } catch {
    return false;
  }
}

export function formatCertificationCapacity(
  capacity: number,
  locale: Locale,
): string {
  const n = Math.max(1, Math.floor(capacity));
  const template = blogCopy.certificationCapacitySeats[locale];
  return template.replace("{n}", String(n));
}

export function resolveCertificationCapacity(
  post: BlogPost,
): number | undefined {
  if (post.category !== "certifications") return undefined;
  const value = post.certificationCapacity;
  if (typeof value !== "number" || !Number.isFinite(value) || value < 1) {
    return undefined;
  }
  return Math.floor(value);
}

/** Filtra URLs de medios antes de renderizar (defensa en profundidad). */
export function sanitizeBlogPostImages(
  urls: string[],
  source: BlogPost["source"],
): string[] {
  const normalized = urls.map((u) => u?.replace(/&amp;/g, "&")).filter(Boolean);

  if (source === "local") {
    return normalized.filter(
      (u) =>
        u.startsWith("/") ||
        /\.public\.blob\.vercel-storage\.com/i.test(u) ||
        /\.blob\.vercel-storage\.com/i.test(u),
    );
  }
  if (source === "youtube") {
    return normalized.filter(
      (u) => isYouTubeThumbnail(u) || u.startsWith("/"),
    );
  }
  if (source === "linkedin") {
    return normalized.filter(
      (u) => !isExcludedImageUrl(u) && isPostMediaUrl(u),
    );
  }
  return normalized;
}

export function resolvePostGallery(post: BlogPost): string[] {
  const raw =
    post.imageUrls && post.imageUrls.length > 0
      ? post.imageUrls
      : post.imageUrl
        ? [post.imageUrl]
        : [];
  return sanitizeBlogPostImages(raw, post.source);
}

export function resolvePostCoverUrl(post: BlogPost): string | undefined {
  return resolvePostGallery(post)[0];
}

/** Tarjetas con poco texto y sin imagen — evitan huecos vacíos en celdas grandes. */
export function isSparseBlogPost(post: BlogPost, locale: Locale): boolean {
  const excerptLen = post.excerpt[locale].trim().length;
  const hasHeroImage = Boolean(resolvePostCoverUrl(post));
  const hasExternalMedia = Boolean(
    post.linkedInUrl || post.youtubeUrl || post.videoUrl,
  );

  if (hasHeroImage || hasExternalMedia) return false;
  if (excerptLen >= 120) return false;
  return true;
}

export const blogBentoGridClass: Record<
  BlogPost["bentoSize"],
  string
> = {
  compact: "col-span-1 row-span-1 min-h-[220px] sm:min-h-[240px]",
  tall: "col-span-1 row-span-2 min-h-[320px] sm:min-h-0",
  featured:
    "col-span-1 row-span-2 min-h-[360px] sm:col-span-2 sm:row-span-2 sm:min-h-0",
};
