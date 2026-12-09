import { unstable_cache } from "next/cache";

import type { BlogBentoSize, BlogPost } from "@/data/blog-types";
import type { Locale } from "@/data/navigation";
import { SOCIAL_YOUTUBE_URL, YOUTUBE_RSS_URL } from "@/lib/constants";

type RssVideo = {
  videoId: string;
  title: string;
  description: string;
  publishedAt: string;
  thumbnailUrl: string;
};

function decodeXml(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractTag(block: string, tag: string): string {
  const re = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(re);
  return match?.[1]?.trim() ?? "";
}

function extractAttr(block: string, tag: string, attr: string): string {
  const re = new RegExp(`<${tag}[^>]*${attr}="([^"]+)"`, "i");
  const match = block.match(re);
  return match?.[1]?.trim() ?? "";
}

function parseYouTubeRss(xml: string): RssVideo[] {
  const entries: RssVideo[] = [];
  const entryRe = /<entry>([\s\S]*?)<\/entry>/gi;
  let match: RegExpExecArray | null;

  while ((match = entryRe.exec(xml)) !== null) {
    const block = match[1];
    const videoId = extractTag(block, "yt:videoId");
    if (!videoId) continue;

    const title = decodeXml(extractTag(block, "title"));
    const publishedRaw = extractTag(block, "published");
    const description = decodeXml(extractTag(block, "media:description"));
    const thumbnailFromRss = extractAttr(block, "media:thumbnail", "url");
    const thumbnailUrl =
      thumbnailFromRss ||
      `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

    entries.push({
      videoId,
      title: title || "HTL Electronics",
      description,
      publishedAt: publishedRaw.slice(0, 10) || new Date().toISOString().slice(0, 10),
      thumbnailUrl,
    });
  }

  return entries;
}

function toLocalized(text: string): Record<Locale, string> {
  return { es: text, en: text };
}

function truncate(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max - 1).trim()}…`;
}

function assignBentoSize(index: number): BlogBentoSize {
  if (index === 0) return "featured";
  if (index <= 2) return "tall";
  return "compact";
}

function mapVideoToBlogPost(video: RssVideo, index: number): BlogPost {
  const bodyText = video.description.trim() || video.title;
  const excerpt = truncate(bodyText, 220);

  return {
    id: `yt-${video.videoId}`,
    source: "youtube",
    category: "youtube",
    bentoSize: assignBentoSize(index),
    title: toLocalized(video.title),
    excerpt: toLocalized(excerpt),
    body: toLocalized(bodyText),
    publishedAt: video.publishedAt,
    imageUrl: video.thumbnailUrl,
    youtubeVideoId: video.videoId,
    youtubeUrl: `https://www.youtube.com/watch?v=${video.videoId}`,
  };
}

export async function fetchYouTubeBlogPosts(): Promise<BlogPost[]> {
  try {
    const res = await fetch(YOUTUBE_RSS_URL, {
      next: { revalidate: 3600 },
      headers: { Accept: "application/atom+xml, application/xml, text/xml" },
    });
    if (!res.ok) return [];

    const xml = await res.text();
    const videos = parseYouTubeRss(xml);

    return videos
      .map((video, index) => mapVideoToBlogPost(video, index))
      .sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
      )
      .map((post, index) => ({
        ...post,
        bentoSize: assignBentoSize(index),
      }));
  } catch (error) {
    console.warn("[youtube-feed] No se pudieron obtener videos:", error);
    return [];
  }
}

/** Caché de 1 h — feed RSS público del canal HTL. */
export const getYouTubeBlogPosts = unstable_cache(
  fetchYouTubeBlogPosts,
  ["htl-youtube-blog-posts"],
  { revalidate: 3600, tags: ["youtube-feed"] },
);

/** URL del canal para CTAs externos. */
export { SOCIAL_YOUTUBE_URL };
