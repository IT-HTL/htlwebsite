import type { InlineEmailAttachment } from "@/lib/email-inline-images";
import {
  loadLocalInlineImage,
  loadQuoteProductInlineImage,
} from "@/lib/email-inline-images";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import type { QuotationRecord } from "@/lib/commerce-quotes";
import { availableTotal, formatMoney, formatQuoteDeadline, QUOTE_VALID_DAYS } from "@/lib/quote-validity";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function money(amount: number | null, currency: string): string {
  if (amount == null) return "—";
  return `${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

export async function buildQuoteResponseEmail(quote: QuotationRecord): Promise<{
  subject: string;
  html: string;
  attachments: InlineEmailAttachment[];
}> {
  const es = quote.locale !== "en";
  const next = encodeURIComponent("/cuenta/panel/cotizaciones");
  const href = `${SITE_URL}/cuenta/login?next=${next}`;
  const attachments: InlineEmailAttachment[] = [];
  const hasTme = quote.lines.some((line) => line.tmeSource);

  const htlLogo = await loadLocalInlineImage("brand/email/htl-partner-logo.png", "htl-logo");
  if (htlLogo) attachments.push(htlLogo);
  const tmeLogo = hasTme
    ? await loadLocalInlineImage("brand/email/tme-partner-logo.png", "tme-logo")
    : null;
  if (tmeLogo) attachments.push(tmeLogo);

  const htlSrc = htlLogo ? "cid:htl-logo" : "";
  const tmeSrc = tmeLogo ? "cid:tme-logo" : "";
  const logoW = 180;
  const logoH = 60;
  const logosRow = hasTme
    ? `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>
        <td align="center" valign="middle" width="46%" style="padding:4px 8px;">
          ${htlSrc ? `<img src="${htlSrc}" width="${logoW}" height="${logoH}" alt="HTL Electronics" style="display:block;margin:0 auto;width:${logoW}px;max-width:100%;height:auto;border:0;" />` : `<span style="font-weight:800;color:#e11d48;font-size:18px;">HTL Electronics</span>`}
        </td>
        <td align="center" valign="middle" width="8%" style="font-size:16px;color:#94a3b8;font-weight:700;">×</td>
        <td align="center" valign="middle" width="46%" style="padding:4px 8px;">
          ${tmeSrc ? `<img src="${tmeSrc}" width="${logoW}" height="${logoH}" alt="TME" style="display:block;margin:0 auto;width:${logoW}px;max-width:100%;height:auto;border:0;" />` : `<span style="font-weight:800;color:#254aa5;font-size:18px;">TME</span>`}
        </td>
      </tr></table>`
    : `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>
        <td align="center" style="padding:4px 8px;">
          ${htlSrc ? `<img src="${htlSrc}" width="${logoW}" height="${logoH}" alt="HTL Electronics" style="display:block;margin:0 auto;width:${logoW}px;max-width:100%;height:auto;border:0;" />` : `<span style="font-weight:800;color:#e11d48;font-size:18px;">HTL Electronics</span>`}
        </td>
      </tr></table>`;

  const productCids: Array<string | null> = [];
  for (let i = 0; i < quote.lines.length; i += 1) {
    const url = quote.lines[i]?.imageUrl?.trim();
    if (!url) {
      productCids.push(null);
      continue;
    }
    const cid = `product-${i}`;
    const inline = await loadQuoteProductInlineImage(url, cid);
    if (inline) {
      attachments.push(inline);
      productCids.push(`cid:${cid}`);
    } else {
      productCids.push(null);
    }
  }

  const rows = quote.lines
    .map((line, i) => {
      const available = line.availability === "available";
      const state = available
        ? es
          ? "Disponible"
          : "Available"
        : es
          ? "No disponible"
          : "Unavailable";
      const thumb = productCids[i]
        ? `<img src="${productCids[i]}" width="56" height="56" alt="" style="display:block;width:56px;height:56px;object-fit:contain;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;" />`
        : `<div style="width:56px;height:56px;border:1px solid #e2e8f0;border-radius:6px;background:#f1f5f9;"></div>`;
      return `<tr>
        <td style="padding:10px 8px;border-top:1px solid #e2e8f0;width:64px;vertical-align:middle;">${thumb}</td>
        <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:13px;color:#0f172a;vertical-align:middle;">
          <strong>${esc(line.name)}</strong><br/>
          <span style="color:#64748b;font-size:12px;font-family:Consolas,monospace;">${esc(line.mpn)} · ${line.qty}</span>
        </td>
        <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:13px;color:#334155;vertical-align:middle;">${state}</td>
        <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:13px;color:#0f172a;vertical-align:middle;">${available ? money(line.unitPrice, line.currency) : "—"}</td>
        <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:13px;color:#334155;vertical-align:middle;">${line.adminNote ? esc(line.adminNote) : "—"}</td>
      </tr>`;
    })
    .join("");

  const availableCount = quote.lines.filter((line) => line.availability === "available").length;
  const unavailableCount = quote.lines.length - availableCount;
  const allUnavailable = quote.lines.length > 0 && availableCount === 0;
  const quoted = availableTotal(quote.lines);
  const quotedAmount = formatMoney(quoted.amount, quoted.currency);
  const validUntil = formatQuoteDeadline(quote.respondedAt, es ? "es" : "en")?.replace(/\.$/, "") ?? "";
  const unavailableNote =
    unavailableCount === 0
      ? ""
      : es
        ? allUnavailable
          ? unavailableCount === 1
            ? "Por el momento no contamos con este producto. Vamos a trabajar en cotizar su disponibilidad lo antes posible y te escribiremos en cuanto la tengamos."
            : "Por el momento no contamos con estos productos. Vamos a trabajar en cotizar su disponibilidad lo antes posible y te escribiremos en cuanto la tengamos."
          : unavailableCount === 1
            ? "Por el momento no contamos con uno de los productos de tu lista. Vamos a trabajar en cotizar su disponibilidad lo antes posible. Los que sí están disponibles ya tienen precio para que puedas continuar."
            : "Por el momento no contamos con algunos productos de tu lista. Vamos a trabajar en cotizar su disponibilidad lo antes posible. Los que sí están disponibles ya tienen precio para que puedas continuar."
        : allUnavailable
          ? unavailableCount === 1
            ? "We do not have this product available right now. We will work on quoting its availability as soon as possible and write to you when we have it."
            : "We do not have these products available right now. We will work on quoting their availability as soon as possible and write to you when we have it."
          : unavailableCount === 1
            ? "We do not have one product on your list available right now. We will work on quoting its availability as soon as possible. The ones we do have already include a price so you can continue."
            : "We do not have some products on your list available right now. We will work on quoting their availability as soon as possible. The ones we do have already include a price so you can continue.";
  const subject = es
    ? `${SITE_NAME} · Respuesta a tu cotización ${quote.publicCode}`
    : `${SITE_NAME} · Reply to your quote ${quote.publicCode}`;

  const html = `<!DOCTYPE html>
<html lang="${es ? "es" : "en"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light" />
  <title>${esc(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f4f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" role="presentation" style="background:#f4f4f6;"><tr><td align="center" style="padding:28px 10px;">
    <table width="100%" role="presentation" style="max-width:640px;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
      <tr><td height="6" style="background:#e11d48;font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr>
        <td style="padding:28px 28px 12px;text-align:center;background:#ffffff;">
          ${logosRow}
          <div style="margin-top:18px;font-size:11px;font-weight:700;color:#e11d48;letter-spacing:1px;text-transform:uppercase;">
            ${es ? "Respuesta de cotización" : "Quote reply"}
          </div>
          <h1 style="margin:8px 0 0;font-size:22px;font-weight:800;color:#0f172a;">
            ${es ? "Tu cotización ya tiene respuesta" : "Your quote has a reply"}
          </h1>
          <p style="margin:8px 0 0;font-size:13px;color:#64748b;">${esc(quote.publicCode)}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 24px 24px;background:#ffffff;">
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">
            ${
              es
                ? "Revisamos la lista que enviaste. Cada producto incluye su imagen, disponibilidad, precio y la nota de HTL."
                : "We reviewed the list you sent. Each product includes its image, availability, price, and HTL's note."
            }
          </p>
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#e11d48;">
            ${es ? "Productos cotizados" : "Quoted products"}
          </p>
          <table width="100%" role="presentation" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;">
            <thead>
              <tr style="background:#f8fafc;">
                <th align="left" style="padding:10px 8px;font-size:11px;color:#64748b;text-transform:uppercase;">Img</th>
                <th align="left" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">${es ? "Producto" : "Product"}</th>
                <th align="left" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">${es ? "Estado" : "Status"}</th>
                <th align="left" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">${es ? "Precio" : "Price"}</th>
                <th align="left" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">${es ? "Nota" : "Note"}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          ${
            unavailableNote
              ? `<p style="margin:16px 0 0;padding:12px 14px;background:#fff7ed;border:1px solid #fed7aa;border-radius:8px;font-size:14px;line-height:1.6;color:#334155;">${unavailableNote}</p>`
              : ""
          }
          ${
            allUnavailable
              ? ""
              : `<p style="margin:16px 0 0;font-size:14px;line-height:1.6;color:#334155;">${
                  es
                    ? `El total a transferir es <strong>${esc(quotedAmount)}</strong>. Esta cotización es válida ${QUOTE_VALID_DAYS} días${validUntil ? `, hasta el ${esc(validUntil)}` : ""}. Después de esa fecha hay que solicitarla de nuevo.`
                    : `The amount to transfer is <strong>${esc(quotedAmount)}</strong>. This quote is valid for ${QUOTE_VALID_DAYS} days${validUntil ? `, until ${esc(validUntil)}` : ""}. After that, request it again.`
                }</p>`
          }
          <p style="margin:22px 0 0;text-align:center;">
            <a href="${href}" style="display:inline-block;background:#e11d48;color:#ffffff;text-decoration:none;font-weight:700;border-radius:8px;padding:14px 22px;">${
              allUnavailable
                ? es
                  ? "Ver mi cotización"
                  : "View my quote"
                : es
                  ? "Continuar con mi compra"
                  : "Continue my purchase"
            }</a>
          </p>
          <p style="margin:14px 0 0;color:#64748b;font-size:12px;line-height:1.5;text-align:center;">
            ${
              allUnavailable
                ? es
                  ? "El botón abre HTL, te pide iniciar sesión y te deja en Cotizaciones para seguir esta solicitud."
                  : "The button opens HTL, asks you to sign in, and lands on Quotes so you can follow this request."
                : es
                  ? "El botón abre HTL, te pide iniciar sesión y te deja en Cotizaciones para realizar la compra."
                  : "The button opens HTL, asks you to sign in, and lands on Quotes so you can place the purchase."
            }
          </p>
        </td>
      </tr>
      <tr>
        <td style="background:#0f172a;padding:20px 32px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#94a3b8;">
            ${hasTme ? "HTL Electronics × TME" : "HTL Electronics"} ·
            <a href="https://www.htlelectronics.com" style="color:#cbd5e1;text-decoration:none;">www.htlelectronics.com</a>
          </p>
        </td>
      </tr>
    </table>
  </td></tr></table>
</body>
</html>`;

  return { subject, html, attachments };
}
