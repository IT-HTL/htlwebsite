import {
  buildSitemapTxt,
  SITEMAP_CACHE_HEADERS,
} from "@/lib/sitemap";

export async function GET() {
  const txt = await buildSitemapTxt();

  return new Response(txt, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      ...SITEMAP_CACHE_HEADERS,
    },
  });
}
