import {
  brandLettermarkSvg,
  resolveBrandDomain,
  resolveBrandSimpleIcon,
} from "@/lib/brand-logo";

export const runtime = "nodejs";

function candidateUrls(brand: string, domain: string | null, size: number): string[] {
  const s = Math.min(256, Math.max(32, size));
  const urls: string[] = [];

  const simpleSlug = resolveBrandSimpleIcon(brand);
  if (simpleSlug) {
    // Simple Icons CDN — SVG oficiales de marcas tech/industriales
    urls.push(`https://cdn.simpleicons.org/${encodeURIComponent(simpleSlug)}`);
    urls.push(
      `https://cdn.jsdelivr.net/npm/simple-icons@v13/icons/${encodeURIComponent(simpleSlug)}.svg`,
    );
  }

  if (domain) {
    urls.push(
      `https://www.google.com/s2/favicons?domain=${encodeURIComponent(domain)}&sz=${s}`,
      `https://www.google.com/s2/favicons?domain_url=${encodeURIComponent(`https://${domain}`)}&sz=${s}`,
      `https://t1.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=${encodeURIComponent(`https://${domain}`)}&size=${s}`,
      `https://icons.duckduckgo.com/ip3/${encodeURIComponent(domain)}.ico`,
      `https://logo.clearbit.com/${encodeURIComponent(domain)}`,
    );
  }

  return urls;
}

async function fetchLogoBytes(
  url: string,
): Promise<{ bytes: ArrayBuffer; contentType: string } | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const res = await fetch(url, {
      headers: {
        Accept: "image/svg+xml,image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        "User-Agent":
          "Mozilla/5.0 (compatible; HTLWebSite/1.0; +https://htl.com.mx)",
      },
      next: { revalidate: 604800 },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    const contentType = res.headers.get("content-type") ?? "";
    const looksImage =
      contentType.includes("image") ||
      contentType.includes("icon") ||
      contentType.includes("svg") ||
      url.endsWith(".svg") ||
      url.endsWith(".ico");
    if (!looksImage && !contentType.includes("octet-stream")) return null;
    const bytes = await res.arrayBuffer();
    if (bytes.byteLength < 40) return null;
    const inferred =
      contentType.split(";")[0] ||
      (url.includes(".svg") ? "image/svg+xml" : "image/png");
    return { bytes, contentType: inferred };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const brand = (searchParams.get("brand") ?? "").trim();
  const size = Math.min(
    256,
    Math.max(32, Number(searchParams.get("size") ?? "128") || 128),
  );

  if (!brand) {
    return new Response(brandLettermarkSvg("?", size), {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=86400",
      },
    });
  }

  const domain = resolveBrandDomain(brand);
  for (const url of candidateUrls(brand, domain, size)) {
    const hit = await fetchLogoBytes(url);
    if (hit) {
      return new Response(hit.bytes, {
        headers: {
          "Content-Type": hit.contentType,
          "Cache-Control":
            "public, max-age=604800, stale-while-revalidate=86400",
          "X-Brand-Logo-Source": (() => {
            try {
              return new URL(url).hostname;
            } catch {
              return "remote";
            }
          })(),
        },
      });
    }
  }

  return new Response(brandLettermarkSvg(brand, size), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Brand-Logo-Source": "lettermark",
    },
  });
}
