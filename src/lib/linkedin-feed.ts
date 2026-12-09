import { unstable_cache } from "next/cache";

import type { BlogBentoSize, BlogPost } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";
import { LINKEDIN_COMPANY_FETCH_URL } from "@/lib/constants";

type JsonLdNode = Record<string, unknown>;

type DiscussionForumPosting = {
  "@type"?: string;
  text?: string;
  headline?: string;
  datePublished?: string;
  url?: string;
  mainEntityOfPage?: string;
};

type SocialMediaPosting = {
  "@type"?: string;
  headline?: string;
  articleBody?: string;
  datePublished?: string;
  image?: Array<{ url?: string; "@type"?: string } | string>;
};

type VideoObject = {
  "@type"?: string;
  headline?: string;
  description?: string;
  thumbnailUrl?: string;
  contentUrl?: string;
  datePublished?: string;
};

const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (compatible; HTLElectronicsBot/1.0; +https://www.htlelectronics.com)",
  Accept: "text/html,application/xhtml+xml",
  "Accept-Language": "es-MX,es;q=0.9,en;q=0.8",
} as const;

function extractJsonLdBlocks(html: string): JsonLdNode[] {
  const blocks: JsonLdNode[] = [];
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = re.exec(html)) !== null) {
    try {
      blocks.push(JSON.parse(match[1]) as JsonLdNode);
    } catch {
      /* ignorar bloques malformados */
    }
  }
  return blocks;
}

function collectJsonLdNodes(html: string): JsonLdNode[] {
  const nodes: JsonLdNode[] = [];
  for (const block of extractJsonLdBlocks(html)) {
    const graph = block["@graph"];
    if (Array.isArray(graph)) {
      nodes.push(...(graph as JsonLdNode[]));
    } else if (block["@type"]) {
      nodes.push(block);
    }
  }
  return nodes;
}

function extractMetaContent(html: string, property: string): string | undefined {
  const re = new RegExp(
    `<meta property="${property}" content="([^"]+)"`,
    "i",
  );
  const match = html.match(re);
  return match?.[1]?.replace(/&amp;/g, "&");
}

function normalizeLinkedInUrl(raw: string): string {
  try {
    const url = new URL(raw);
    url.hostname = "www.linkedin.com";
    return url.toString();
  } catch {
    return raw;
  }
}

function activityIdFromUrl(url: string): string | null {
  const match = url.match(/activity[-:](\d+)/i);
  return match?.[1] ?? null;
}

function firstLine(text: string): string {
  const line = text.split(/\r?\n/).find((l) => l.trim().length > 0)?.trim();
  return line ?? text.trim();
}

function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}…`;
}

function toLocalized(text: string): Record<Locale, string> {
  return { es: text, en: text };
}

function assignBentoSize(index: number, textLength: number): BlogBentoSize {
  if (index === 0 && textLength >= 120) return "featured";
  if (textLength >= 320) return "tall";
  return "compact";
}

function isExcludedImageUrl(url: string): boolean {
  return /company-logo|company-background|\/logo_|profile-displayphoto|profile-displayphoto-scale|ghost-background|static\.licdn\.com\/aero/i.test(
    url,
  );
}

/** Identificador único del asset (B…) — distingue fotos distintas del mismo post. */
function imageAssetKey(url: string): string {
  const assetMatch = url.match(/\/(B[A-Za-z0-9_-]{10,})\//);
  if (assetMatch) return assetMatch[1];
  return url.replace(/[?#].*$/, "");
}

function imageQualityScore(url: string): number {
  if (url.includes("feedshare-image-high-res")) return 100;
  if (url.includes("feedshare-shrink_1280")) return 80;
  if (url.includes("videocover-high")) return 75;
  if (url.includes("feedshare-shrink_800")) return 60;
  if (/feedshare-thumbnail_\d+_\d+/i.test(url)) return 55;
  if (url.includes("thumbnail-with-play-button")) return 50;
  return 10;
}

function isPostMediaImageUrl(url: string): boolean {
  return /feedshare|videocover|thumbnail-with-play-button|playlist\/vid/i.test(
    url,
  );
}

function dedupeImageUrls(urls: string[]): string[] {
  const bestByAsset = new Map<string, { url: string; order: number }>();
  let order = 0;

  for (const raw of urls) {
    if (!raw || isExcludedImageUrl(raw)) continue;
    const url = raw.replace(/&amp;/g, "&");
    const key = imageAssetKey(url);
    const prev = bestByAsset.get(key);
    if (!prev) {
      bestByAsset.set(key, { url, order: order++ });
    } else if (imageQualityScore(url) > imageQualityScore(prev.url)) {
      bestByAsset.set(key, { url, order: prev.order });
    }
  }

  return [...bestByAsset.values()]
    .sort((a, b) => a.order - b.order)
    .map((entry) => entry.url);
}

function pickPreviewImage(
  urls: string[],
  ogImage?: string,
): string | undefined {
  const normalizedOg = ogImage?.replace(/&amp;/g, "&");
  const valid = urls.filter((u) => !isExcludedImageUrl(u));
  const media = valid.filter(isPostMediaImageUrl);

  if (normalizedOg && !isExcludedImageUrl(normalizedOg)) {
    if (isPostMediaImageUrl(normalizedOg)) return normalizedOg;
  }

  if (media.length > 0) {
    return [...media].sort(
      (a, b) => imageQualityScore(b) - imageQualityScore(a),
    )[0];
  }

  if (normalizedOg && !isExcludedImageUrl(normalizedOg)) return normalizedOg;
  return valid[0];
}

/** Imágenes del cuerpo del post (excluye avatares); conserva orden del carrusel. */
function extractImagesFromPostHtml(html: string): string[] {
  const urls: string[] = [];

  const stripActorLockups = (chunk: string) =>
    chunk
      .replace(
        /data-test-id="(?:feed-reshare-content__|main-feed-activity-card__)entity-lockup"[\s\S]*?(?=data-test-id="|$)/gi,
        "",
      )
      .replace(
        /data-tracking-control-name="(?:public_post_reshare_feed-actor|feed-actor)-(?:image|name)"[\s\S]*?(?=data-test-id="|$)/gi,
        "",
      );

  const mainCard = html.match(
    /data-test-id="main-feed-activity-card"[\s\S]*?(?=Reshared post|<\/article>)/i,
  )?.[0];
  const reshareBody = html.match(
    /data-test-id="feed-reshare-content__commentary"[\s\S]*?(?=data-test-id="feed-reshare-content"|$)/i,
  )?.[0];

  for (const rawChunk of [mainCard, reshareBody].filter(Boolean)) {
    const chunk = stripActorLockups(rawChunk as string);
    const delayedRe =
      /data-delayed-url="(https:\/\/media\.licdn\.com\/dms\/image[^"]+)"/gi;
    let match: RegExpExecArray | null;
    while ((match = delayedRe.exec(chunk)) !== null) {
      urls.push(match[1]);
    }
    const posterRe =
      /data-poster-url="(https:\/\/media\.licdn\.com\/dms\/image[^"]+)"/gi;
    while ((match = posterRe.exec(chunk)) !== null) {
      urls.push(match[1]);
    }
  }

  return urls;
}

function extractImagesFromNode(node: JsonLdNode): string[] {
  const image = node.image;
  if (!image) return [];
  if (typeof image === "string") return [image];
  if (!Array.isArray(image)) return [];

  return image
    .map((item) => {
      if (typeof item === "string") return item;
      return item.url;
    })
    .filter((url): url is string => Boolean(url && !isExcludedImageUrl(url)));
}

type PostDetail = {
  body?: string;
  headline?: string;
  imageUrls?: string[];
  imageUrl?: string;
  videoUrl?: string;
  publishedAt?: string;
  isSharedPost?: boolean;
  sharedFrom?: Record<Locale, string>;
  sharedFromUrl?: string;
  htlCommentary?: Record<Locale, string>;
  originalBody?: Record<Locale, string>;
  originalTitle?: Record<Locale, string>;
};

const HTL_NAME_PATTERN = /htl\s*electronics/i;

const SHARED_HTML_PATTERN =
  /feed-shared-update|update-components-reshare|social-details-repost|data-test-id="feed-reshare|reshared-by|urn:li:share:|feed-reshare-content/i;

const SHARED_TEXT_PATTERN =
  /\b(compartió esta publicación|republicó esta publicación|shared this post|reposted this|publicación compartida)\b/i;

function stripHtmlTags(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractAuthorName(node: JsonLdNode): string | undefined {
  const author = node.author;
  if (!author) return undefined;
  if (typeof author === "string") return author.trim();
  if (Array.isArray(author)) {
    const first = author[0];
    if (typeof first === "string") return first.trim();
    if (first && typeof first === "object") {
      return String((first as { name?: string }).name ?? "").trim() || undefined;
    }
    return undefined;
  }
  if (typeof author === "object") {
    return String((author as { name?: string }).name ?? "").trim() || undefined;
  }
  return undefined;
}

function extractAuthorUrl(node: JsonLdNode): string | undefined {
  const author = node.author;
  if (!author || typeof author !== "object" || Array.isArray(author)) {
    return undefined;
  }
  const url = (author as { url?: string }).url;
  return url ? normalizeLinkedInUrl(url) : undefined;
}

function firstMeaningfulLine(text: string): string {
  const line = text.split(/\r?\n/).find((l) => l.trim().length > 0)?.trim();
  return line ?? text.trim();
}

function extractSharedFromJsonLd(
  nodes: JsonLdNode[],
): Omit<
  PostDetail,
  "body" | "headline" | "imageUrls" | "imageUrl" | "videoUrl" | "publishedAt"
> {
  for (const node of nodes) {
    const shared = node.sharedContent as JsonLdNode | undefined;
    if (!shared) continue;

    const sharedAuthor = shared.author as JsonLdNode | undefined;
    const authorName = sharedAuthor?.name
      ? String(sharedAuthor.name).trim()
      : undefined;
    const authorUrl = sharedAuthor?.url
      ? normalizeLinkedInUrl(String(sharedAuthor.url))
      : undefined;

    const originalText = String(
      shared.headline ?? shared.description ?? shared.articleBody ?? "",
    ).trim();

    let htlComment: string | undefined;
    const nodeType = node["@type"];
    if (nodeType === "VideoObject" || nodeType === "SocialMediaPosting") {
      const description = String(
        (node as VideoObject).description ?? node.description ?? "",
      ).trim();
      const headline = String(node.headline ?? "").trim();
      htlComment = description || headline || undefined;
    }

    const creator = node.creator as JsonLdNode | undefined;
    if (creator?.name && HTL_NAME_PATTERN.test(String(creator.name))) {
      const creatorComment = String(
        node.description ?? node.headline ?? htlComment ?? "",
      ).trim();
      if (creatorComment && creatorComment !== originalText) {
        htlComment = creatorComment;
      }
    }

    if (
      htlComment &&
      originalText &&
      htlComment.replace(/\s+/g, " ") === originalText.replace(/\s+/g, " ")
    ) {
      htlComment = undefined;
    }

    return {
      isSharedPost: true,
      sharedFrom: authorName ? toLocalized(authorName) : undefined,
      sharedFromUrl: authorUrl,
      htlCommentary: htlComment ? toLocalized(htlComment) : undefined,
      originalBody: originalText ? toLocalized(originalText) : undefined,
      originalTitle: originalText
        ? toLocalized(truncate(firstMeaningfulLine(originalText), 120))
        : authorName
          ? toLocalized(authorName)
          : undefined,
    };
  }

  for (const node of nodes) {
    const type = node["@type"];
    if (type === "SocialMediaPosting" || type === "Article") {
      const authorName = extractAuthorName(node);
      if (authorName && !HTL_NAME_PATTERN.test(authorName)) {
        const originalText = String(
          (node as SocialMediaPosting).articleBody ?? node.description ?? "",
        ).trim();
        return {
          isSharedPost: true,
          sharedFrom: toLocalized(authorName),
          sharedFromUrl: extractAuthorUrl(node),
          originalBody: originalText ? toLocalized(originalText) : undefined,
          originalTitle: originalText
            ? toLocalized(truncate(firstMeaningfulLine(originalText), 120))
            : toLocalized(authorName),
        };
      }
    }
  }

  return { isSharedPost: false };
}

function extractSharedFromHtml(html: string): Omit<
  PostDetail,
  "body" | "headline" | "imageUrls" | "imageUrl" | "videoUrl" | "publishedAt"
> {
  if (!SHARED_HTML_PATTERN.test(html)) {
    return { isSharedPost: false };
  }

  const authorMatch = html.match(
    /data-test-id="feed-reshare-content__entity-lockup"[\s\S]*?aria-label="View profile for ([^"]+)"/i,
  );
  const profileMatch = html.match(
    /data-tracking-control-name="public_post_reshare_feed-actor-name"[^>]*href="([^"]+)"/i,
  );
  const originalMatch = html.match(
    /data-test-id="feed-reshare-content__commentary"[^>]*>([\s\S]*?)<\/p>/i,
  );
  const htlMatch = html.match(
    /data-test-id="main-feed-activity-card__commentary"[^>]*>([\s\S]*?)<\/p>/i,
  );

  const authorName = authorMatch?.[1]?.trim();
  const authorUrl = profileMatch?.[1]
    ? normalizeLinkedInUrl(profileMatch[1].replace(/&amp;/g, "&"))
    : undefined;
  const originalText = originalMatch?.[1]
    ? stripHtmlTags(originalMatch[1])
    : undefined;
  const htlComment = htlMatch?.[1] ? stripHtmlTags(htlMatch[1]) : undefined;

  if (!authorName && !originalText && !htlComment) {
    return { isSharedPost: SHARED_HTML_PATTERN.test(html) };
  }

  return {
    isSharedPost: true,
    sharedFrom: authorName ? toLocalized(authorName) : undefined,
    sharedFromUrl: authorUrl,
    htlCommentary:
      htlComment && htlComment !== originalText
        ? toLocalized(htlComment)
        : undefined,
    originalBody: originalText ? toLocalized(originalText) : undefined,
    originalTitle: originalText
      ? toLocalized(truncate(firstMeaningfulLine(originalText), 120))
      : authorName
        ? toLocalized(authorName)
        : undefined,
  };
}

function mergeSharedInfo(
  jsonLd: ReturnType<typeof extractSharedFromJsonLd>,
  htmlFallback: ReturnType<typeof extractSharedFromHtml>,
  body: string,
): Pick<
  PostDetail,
  | "isSharedPost"
  | "sharedFrom"
  | "sharedFromUrl"
  | "htlCommentary"
  | "originalBody"
  | "originalTitle"
> {
  const isSharedPost =
    jsonLd.isSharedPost ||
    htmlFallback.isSharedPost ||
    SHARED_TEXT_PATTERN.test(body);

  if (!isSharedPost) {
    return { isSharedPost: false };
  }

  return {
    isSharedPost: true,
    sharedFrom: jsonLd.sharedFrom ?? htmlFallback.sharedFrom,
    sharedFromUrl: jsonLd.sharedFromUrl ?? htmlFallback.sharedFromUrl,
    htlCommentary: jsonLd.htlCommentary ?? htmlFallback.htlCommentary,
    originalBody: jsonLd.originalBody ?? htmlFallback.originalBody,
    originalTitle: jsonLd.originalTitle ?? htmlFallback.originalTitle,
  };
}

function parsePostDetailFromHtml(html: string): PostDetail {
  const nodes = collectJsonLdNodes(html);
  const ogImage = extractMetaContent(html, "og:image");

  let body: string | undefined;
  let headline: string | undefined;
  let videoUrl: string | undefined;
  let publishedAt: string | undefined;
  const imageCandidates: string[] = [];

  if (ogImage) imageCandidates.push(ogImage);
  imageCandidates.push(...extractImagesFromPostHtml(html));

  for (const node of nodes) {
    const type = node["@type"];

    if (type === "SocialMediaPosting") {
      const posting = node as SocialMediaPosting;
      body = posting.articleBody?.trim() || body;
      headline = posting.headline?.trim() || headline;
      publishedAt = posting.datePublished?.slice(0, 10) || publishedAt;
      imageCandidates.push(...extractImagesFromNode(node));
    }

    if (type === "VideoObject") {
      const video = node as VideoObject;
      body = video.description?.trim() || body;
      headline = video.headline?.trim() || headline;
      videoUrl = video.contentUrl || videoUrl;
      publishedAt = video.datePublished?.slice(0, 10) || publishedAt;
      if (video.thumbnailUrl) imageCandidates.push(video.thumbnailUrl);
      imageCandidates.push(...extractImagesFromNode(node));
    }

    if (type === "DiscussionForumPosting") {
      const posting = node as DiscussionForumPosting;
      body = posting.text?.trim() || body;
      headline = posting.headline?.trim() || headline;
      publishedAt = posting.datePublished?.slice(0, 10) || publishedAt;
    }
  }

  const imageUrls = dedupeImageUrls(imageCandidates).slice(0, 16);
  const shared = mergeSharedInfo(
    extractSharedFromJsonLd(nodes),
    extractSharedFromHtml(html),
    body ?? "",
  );

  const previewImage = pickPreviewImage(imageUrls, ogImage);

  const displayBody = shared.isSharedPost
    ? (shared.originalBody?.es ?? body)
    : body;

  return {
    body: displayBody,
    headline: shared.isSharedPost
      ? (shared.originalTitle?.es ?? headline)
      : headline,
    imageUrls: imageUrls.length ? imageUrls : undefined,
    imageUrl:
      previewImage && !isExcludedImageUrl(previewImage) ? previewImage : undefined,
    videoUrl,
    publishedAt,
    ...shared,
  };
}

async function fetchLinkedInPostDetail(
  postUrl: string,
): Promise<PostDetail | null> {
  try {
    const res = await fetch(postUrl, {
      headers: FETCH_HEADERS,
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const html = await res.text();
    return parsePostDetailFromHtml(html);
  } catch {
    return null;
  }
}

function mapPostingToBlogPost(
  posting: DiscussionForumPosting,
  index: number,
): BlogPost | null {
  const linkedInUrl = posting.url ?? posting.mainEntityOfPage;
  const text = posting.text?.trim();
  if (!linkedInUrl || !text) return null;

  const normalizedUrl = normalizeLinkedInUrl(linkedInUrl);
  const activityId = activityIdFromUrl(normalizedUrl);
  const id = activityId ? `li-${activityId}` : `li-${index}`;

  const titleSource =
    posting.headline?.trim() || firstLine(text) || "HTL Electronics";
  const title = truncate(titleSource, 100);
  const excerpt = truncate(text, 220);

  const publishedAt = posting.datePublished
    ? posting.datePublished.slice(0, 10)
    : new Date().toISOString().slice(0, 10);

  return {
    id,
    source: "linkedin",
    category: "linkedin",
    bentoSize: assignBentoSize(index, text.length),
    title: toLocalized(title),
    excerpt: toLocalized(excerpt),
    body: toLocalized(text),
    publishedAt,
    linkedInUrl: normalizedUrl,
  };
}

async function enrichLinkedInPost(post: BlogPost): Promise<BlogPost> {
  if (!post.linkedInUrl) return post;

  const detail = await fetchLinkedInPostDetail(post.linkedInUrl);
  if (!detail) return post;

  const fullText = detail.body ?? post.body?.es ?? post.excerpt.es;
  const titleSource = detail.isSharedPost
    ? (detail.originalTitle?.es ??
      detail.htlCommentary?.es ??
      detail.headline?.trim() ??
      firstLine(fullText) ??
      post.title.es)
    : (detail.headline?.trim() || firstLine(fullText) || post.title.es);

  const cardExcerpt = detail.isSharedPost
    ? (detail.htlCommentary?.es ??
      detail.originalBody?.es ??
      fullText)
    : fullText;

  return {
    ...post,
    title: toLocalized(truncate(titleSource, 120)),
    excerpt: toLocalized(truncate(cardExcerpt, 220)),
    body: detail.isSharedPost
      ? detail.originalBody ?? toLocalized(fullText)
      : toLocalized(fullText),
    publishedAt: detail.publishedAt ?? post.publishedAt,
    imageUrl: detail.imageUrl ?? post.imageUrl,
    imageUrls: detail.imageUrls?.length
      ? detail.imageUrls
      : post.imageUrls?.length
        ? post.imageUrls
        : undefined,
    videoUrl: detail.videoUrl,
    isSharedPost: detail.isSharedPost,
    sharedFrom: detail.sharedFrom,
    sharedFromUrl: detail.sharedFromUrl,
    htlCommentary: detail.htlCommentary,
    originalBody: detail.originalBody,
    originalTitle: detail.originalTitle,
  };
}

export async function fetchLinkedInBlogPosts(): Promise<BlogPost[]> {
  try {
    const res = await fetch(LINKEDIN_COMPANY_FETCH_URL, {
      headers: FETCH_HEADERS,
      next: { revalidate: 3600 },
    });
    if (!res.ok) return [];

    const html = await res.text();
    const nodes = collectJsonLdNodes(html);

    const postings: DiscussionForumPosting[] = [];
    for (const node of nodes) {
      if (node["@type"] === "DiscussionForumPosting") {
        postings.push(node as DiscussionForumPosting);
      }
    }

    const seen = new Set<string>();
    const basePosts: BlogPost[] = [];

    postings.forEach((posting, index) => {
      const mapped = mapPostingToBlogPost(posting, index);
      if (!mapped || seen.has(mapped.id)) return;
      seen.add(mapped.id);
      basePosts.push(mapped);
    });

    const sorted = basePosts.sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );

    sorted.forEach((post, index) => {
      post.bentoSize = assignBentoSize(index, post.body?.es.length ?? 0);
    });

    const enriched = await Promise.all(sorted.map(enrichLinkedInPost));

    enriched.forEach((post, index) => {
      post.bentoSize = assignBentoSize(index, post.body?.es.length ?? 0);
    });

    return enriched;
  } catch (error) {
    console.warn("[linkedin-feed] No se pudieron obtener publicaciones:", error);
    return [];
  }
}

/** Caché de 1 h — sustituible por API oficial cuando existan credenciales. */
export const getLinkedInBlogPosts = unstable_cache(
  fetchLinkedInBlogPosts,
  ["htl-linkedin-blog-posts-v7"],
  { revalidate: 3600, tags: ["linkedin-feed"] },
);
