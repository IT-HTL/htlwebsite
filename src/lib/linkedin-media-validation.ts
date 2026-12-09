/**
 * Validación de imágenes/vídeo LinkedIn — solo recursos del post actual.
 */

type JsonLdNode = Record<string, unknown>;

export type LinkedInPostMediaContext = {
  activityId: string | null;
  postUrl: string;
  /** IDs de álbum/asset del JSON-LD de esta publicación (D5605AQ…). */
  trustedAlbumIds: Set<string>;
  allowedVideoUrls: Set<string>;
};

const EXCLUDED_IMAGE =
  /company-logo|company-background|\/logo_|profile-displayphoto|profile-displayphoto-scale|ghost-background|static\.licdn\.com\/aero/i;

const POST_MEDIA =
  /feedshare|videocover|thumbnail-with-play-button|playlist\/vid/i;

const LICDN_MEDIA = /^https:\/\/(?:media\.)?licdn\.com\//i;

export function activityIdFromPostUrl(url: string): string | null {
  const match = url.match(/activity[-:](\d+)/i);
  return match?.[1] ?? null;
}

export function extractAlbumIdFromMediaUrl(url: string): string | null {
  const normalized = url.replace(/&amp;/g, "&");
  const imageMatch = normalized.match(/\/dms\/image\/v2\/(D[A-Za-z0-9_-]+)\//i);
  if (imageMatch) return imageMatch[1];
  const videoMatch = normalized.match(/\/playlist\/vid\/v2\/(D[A-Za-z0-9_-]+)\//i);
  return videoMatch?.[1] ?? null;
}

export function isExcludedImageUrl(url: string): boolean {
  return EXCLUDED_IMAGE.test(url);
}

export function isPostMediaUrl(url: string): boolean {
  const normalized = url.replace(/&amp;/g, "&");
  return POST_MEDIA.test(normalized) || LICDN_MEDIA.test(normalized);
}

function collectAlbumIdsFromValue(value: unknown, into: Set<string>): void {
  if (!value) return;
  if (typeof value === "string") {
    const id = extractAlbumIdFromMediaUrl(value);
    if (id) into.add(id);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectAlbumIdsFromValue(item, into);
    return;
  }
  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (typeof obj.url === "string") collectAlbumIdsFromValue(obj.url, into);
    if (typeof obj.contentUrl === "string") {
      collectAlbumIdsFromValue(obj.contentUrl, into);
    }
    if (typeof obj.thumbnailUrl === "string") {
      collectAlbumIdsFromValue(obj.thumbnailUrl, into);
    }
    if (obj.image) collectAlbumIdsFromValue(obj.image, into);
  }
}

export function jsonLdNodeBelongsToActivity(
  node: JsonLdNode,
  activityId: string | null,
): boolean {
  if (!activityId) return true;
  const haystack = [
    node["@id"],
    node.url,
    node.mainEntityOfPage,
  ]
    .filter(Boolean)
    .map(String)
    .join(" ");
  return haystack.includes(activityId);
}

export function buildPostMediaContext(
  html: string,
  postUrl: string,
  nodes: JsonLdNode[],
  ogImage?: string,
): LinkedInPostMediaContext {
  const activityId =
    activityIdFromPostUrl(postUrl) ??
    html.match(/urn:li:activity:(\d+)/i)?.[1] ??
    null;

  const trustedAlbumIds = new Set<string>();
  const allowedVideoUrls = new Set<string>();

  for (const node of nodes) {
    if (!jsonLdNodeBelongsToActivity(node, activityId)) continue;

    collectAlbumIdsFromValue(node.thumbnailUrl, trustedAlbumIds);
    collectAlbumIdsFromValue(node.contentUrl, trustedAlbumIds);
    collectAlbumIdsFromValue(node.image, trustedAlbumIds);

    if (node.contentUrl && typeof node.contentUrl === "string") {
      allowedVideoUrls.add(node.contentUrl.replace(/&amp;/g, "&"));
    }

    // No incluir imágenes del autor en sharedContent
    const shared = node.sharedContent as JsonLdNode | undefined;
    if (shared) {
      collectAlbumIdsFromValue(shared.headline, trustedAlbumIds);
    }
  }

  if (ogImage) {
    const ogAlbum = extractAlbumIdFromMediaUrl(ogImage);
    if (ogAlbum) trustedAlbumIds.add(ogAlbum);
  }

  return {
    activityId,
    postUrl,
    trustedAlbumIds,
    allowedVideoUrls,
  };
}

export function isAllowedPostMediaUrl(
  url: string,
  ctx: LinkedInPostMediaContext,
): boolean {
  if (!url || isExcludedImageUrl(url)) return false;

  const normalized = url.replace(/&amp;/g, "&");
  if (!LICDN_MEDIA.test(normalized) && !normalized.includes("dms.licdn.com")) {
    return false;
  }
  if (!POST_MEDIA.test(normalized)) return false;

  const albumId = extractAlbumIdFromMediaUrl(normalized);
  if (ctx.trustedAlbumIds.size === 0) {
    // Página de detalle con un solo post: aceptar media LinkedIn válida.
    return Boolean(albumId) || normalized.includes("feedshare");
  }

  if (!albumId) return false;
  return ctx.trustedAlbumIds.has(albumId);
}

export function isAllowedPostVideoUrl(
  url: string,
  ctx: LinkedInPostMediaContext,
): boolean {
  if (!url) return false;
  const normalized = url.replace(/&amp;/g, "&");
  if (!normalized.includes("licdn.com") && !normalized.includes("linkedin.com")) {
    return false;
  }
  if (ctx.allowedVideoUrls.size > 0) {
    return ctx.allowedVideoUrls.has(normalized);
  }
  const albumId = extractAlbumIdFromMediaUrl(normalized);
  if (!albumId || ctx.trustedAlbumIds.size === 0) return true;
  return ctx.trustedAlbumIds.has(albumId);
}

/** HTML acotado al bloque de la actividad (evita sidebar / posts relacionados). */
export function extractPostScopedHtml(
  html: string,
  activityId: string | null,
): string {
  if (activityId) {
    const byUrn = html.match(
      new RegExp(
        `data-activity-urn="urn:li:activity:${activityId}"[\\s\\S]*?(?=</article>|$)`,
        "i",
      ),
    )?.[0];
    if (byUrn) return byUrn;

    const byId = html.match(
      new RegExp(
        `activity-${activityId}[\\s\\S]*?(?=</article>|$)`,
        "i",
      ),
    )?.[0];
    if (byId) return byId;
  }

  return (
    html.match(
      /data-test-id="main-feed-activity-card"[\s\S]*?(?=Reshared post|<\/article>)/i,
    )?.[0] ?? ""
  );
}

export function validatePostMediaUrls(
  urls: string[],
  ctx: LinkedInPostMediaContext,
): string[] {
  return urls.filter((url) => isAllowedPostMediaUrl(url, ctx));
}
