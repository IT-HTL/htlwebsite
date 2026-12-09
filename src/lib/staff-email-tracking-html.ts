/**
 * Tracking de apertura inyectado al HTML enviado (la plantilla guardada no se altera).
 * No reescribe <a href>: Resend ya hace el seguimiento de clics y envolverlos
 * rompe el destino (se pierde ?u=). La apertura va por pixel + imágenes.
 */

function trackingBaseUrl() {
  const env = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "");
  if (env && !/localhost|127\.0\.0\.1/i.test(env)) return env;
  return "https://www.htlelectronics.com";
}

export function staffOpenPixelUrl(token: string) {
  return `${trackingBaseUrl()}/api/t/o/${encodeURIComponent(token)}.gif`;
}

export function isSafeExternalHttpUrl(raw: string): boolean {
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.protocol !== "http:") return false;
    const host = url.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host.endsWith(".localhost") ||
      host === "127.0.0.1" ||
      host === "::1" ||
      host === "0.0.0.0"
    ) {
      return false;
    }
    if (
      /^(10\.|192\.168\.|169\.254\.)/.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function isTrackingUrl(url: string) {
  return url.includes("/api/t/") || url.includes("/api/email-track/");
}

function decodeHtmlUrl(raw: string) {
  return raw
    .trim()
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#38;/g, "&");
}

function wrapImage(token: string, src: string): string | null {
  const decoded = decodeHtmlUrl(src);
  if (!isSafeExternalHttpUrl(decoded) || isTrackingUrl(decoded)) return null;
  return `${trackingBaseUrl()}/api/t/i/${encodeURIComponent(token)}?u=${encodeURIComponent(decoded)}`;
}

function rewriteQuotedAttr(
  html: string,
  attrPattern: RegExp,
  token: string,
): string {
  return html.replace(attrPattern, (full, prefix: string, quote: string, src: string) => {
    const wrapped = wrapImage(token, src);
    if (!wrapped) return full;
    return `${prefix}${quote}${wrapped}${quote}`;
  });
}

function rewriteTrackedImages(html: string, token: string): string {
  let out = html;
  out = rewriteQuotedAttr(
    out,
    /(<img\b[^>]*?\bsrc\s*=\s*)(["'])(https?:\/\/[^"'>\s]+)\2/gi,
    token,
  );
  out = rewriteQuotedAttr(
    out,
    /(\bsrc\s*=\s*)(["'])(https?:\/\/[^"'>\s]+)\2/gi,
    token,
  );
  out = rewriteQuotedAttr(
    out,
    /(\bbackground\s*=\s*)(["'])(https?:\/\/[^"'>\s]+)\2/gi,
    token,
  );
  out = out.replace(
    /url\(\s*(['"]?)(https?:\/\/[^'")\s]+)\1\s*\)/gi,
    (full, quote: string, src: string) => {
      const wrapped = wrapImage(token, src);
      if (!wrapped) return full;
      const q = quote || "";
      return `url(${q}${wrapped}${q})`;
    },
  );
  return out;
}

function injectOpenPixel(html: string, token: string): string {
  const src = staffOpenPixelUrl(token);
  const pixel = `<img src="${src}" width="1" height="1" alt="" border="0" style="border:0;outline:none;text-decoration:none;height:1px;width:1px" />`;
  const block = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="1" height="1" style="border-collapse:collapse;line-height:1px;font-size:1px"><tr><td width="1" height="1" style="line-height:1px;font-size:1px">${pixel}</td></tr></table>`;
  if (/<body\b[^>]*>/i.test(html)) {
    return html
      .replace(/<body\b[^>]*>/i, (open) => `${open}${block}`)
      .replace(/<\/body>/i, `${block}</body>`);
  }
  return `${block}${html}${block}`;
}

/** Pixel + proxy de imágenes. No modifica href de enlaces ni la plantilla guardada. */
export function applyStaffEmailOpenTracking(html: string, token: string): string {
  return injectOpenPixel(rewriteTrackedImages(html, token), token);
}
