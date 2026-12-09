import {
  buildSitemapXml,
  SITEMAP_CACHE_HEADERS,
} from "@/lib/sitemap";

export async function GET() {
  const xml = await buildSitemapXml();

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      ...SITEMAP_CACHE_HEADERS,
    },
  });
}
