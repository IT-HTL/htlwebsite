/**
 * Confirmación al cliente cuando HTL ya guardó su cotización.
 * Piezas solo HTL: logo HTL. Si hay piezas TME: HTL y TME.
 * Un fallo de este correo no debe deshacer la cotización ni el aviso al equipo.
 */

import type { InlineEmailAttachment } from "@/lib/email-inline-images";
import {
  loadLocalInlineImage,
  loadQuoteProductInlineImage,
} from "@/lib/email-inline-images";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { sendResendEmail } from "@/lib/resend-mail";

const RESPONSE_DAYS = 3;

export type QuoteReceivedLine = {
  name: string;
  mpn: string;
  qty: number;
  brand?: string;
  tmeSource?: boolean;
  imageUrl?: string | null;
};

export type QuoteReceivedEmailInput = {
  publicCode: string;
  customerEmail: string;
  customerName?: string | null;
  locale: "es" | "en";
  lines: QuoteReceivedLine[];
};

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function firstName(value: string | null | undefined): string {
  const token = value?.trim().split(/\s+/)[0] ?? "";
  return token.slice(0, 80);
}

export async function buildQuoteReceivedEmail(input: QuoteReceivedEmailInput): Promise<{
  subject: string;
  html: string;
  attachments: InlineEmailAttachment[];
}> {
  const es = input.locale !== "en";
  const hasTme = input.lines.some((line) => line.tmeSource);
  const name = firstName(input.customerName);
  const next = encodeURIComponent("/cuenta/panel/cotizaciones");
  const href = `${SITE_URL}/cuenta/login?next=${next}`;
  const attachments: InlineEmailAttachment[] = [];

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
  for (let i = 0; i < input.lines.length; i += 1) {
    const url = input.lines[i]?.imageUrl?.trim();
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

  const rows = input.lines
    .map((line, i) => {
      const brand = line.brand?.trim();
      const thumb = productCids[i]
        ? `<img src="${productCids[i]}" width="56" height="56" alt="" style="display:block;width:56px;height:56px;object-fit:contain;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;" />`
        : `<div style="width:56px;height:56px;border:1px solid #e2e8f0;border-radius:6px;background:#f1f5f9;"></div>`;
      return `<tr>
        <td style="padding:10px 8px;border-top:1px solid #e2e8f0;width:64px;vertical-align:middle;">${thumb}</td>
        <td style="padding:10px 12px;border-top:1px solid #e2e8f0;vertical-align:middle;">
          <div style="font-size:14px;font-weight:700;color:#0f172a;line-height:1.4;">${esc(line.name)}</div>
          <div style="margin-top:2px;font-size:12px;color:#64748b;font-family:Consolas,monospace;">${esc(line.mpn)}${brand ? ` · ${esc(brand)}` : ""}</div>
          <div style="margin-top:2px;font-size:12px;color:#334155;">${es ? "Cantidad" : "Quantity"} ${line.qty}</div>
        </td>
      </tr>`;
    })
    .join("");

  const hello = name
    ? es
      ? `Hola ${esc(name)},`
      : `Hello ${esc(name)},`
    : es
      ? "Hola,"
      : "Hello,";
  const subject = es
    ? `${SITE_NAME} · Recibimos tu cotización ${input.publicCode}`
    : `${SITE_NAME} · We received your quote ${input.publicCode}`;
  const tmeNote = hasTme
    ? es
      ? "Tu lista incluye piezas del catálogo TME. Las revisaremos junto con el resto, en la misma respuesta."
      : "Your list includes parts from the TME catalog. We will review them together with the rest, in the same reply."
    : "";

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
            ${es ? "Cotización recibida" : "Quote received"}
          </div>
          <h1 style="margin:8px 0 0;font-size:22px;font-weight:800;color:#0f172a;line-height:1.25;">
            ${es ? "Recibimos tu cotización" : "We received your quote"}
          </h1>
          <p style="margin:8px 0 0;font-size:13px;color:#64748b;">${esc(input.publicCode)}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 24px 24px;background:#ffffff;">
          <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">${hello}</p>
          <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">
            ${
              es
                ? `Gracias por tu confianza. Tu solicitud <strong>${esc(input.publicCode)}</strong> ya está con nosotros. El equipo de HTL va a cotejar cada producto de tu lista y te enviará la respuesta a este correo en un plazo no mayor a ${RESPONSE_DAYS} días.`
                : `Thank you for trusting us. Your request <strong>${esc(input.publicCode)}</strong> is already with us. The HTL team will review every product on your list and reply to this email within ${RESPONSE_DAYS} days.`
            }
          </p>
          ${
            tmeNote
              ? `<p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">${tmeNote}</p>`
              : ""
          }
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">
            ${
              es
                ? "En esa respuesta verás la disponibilidad y el siguiente paso para continuar tu compra. No necesitas hacer nada más por ahora."
                : "That reply will show availability and the next step to continue your purchase. You do not need to do anything else for now."
            }
          </p>
          <table align="center" cellpadding="0" cellspacing="0" role="presentation" style="margin:0 auto 18px;">
            <tr>
              <td style="background:#fff1f2;border:1px solid #fecdd3;border-radius:999px;padding:8px 14px;font-size:12px;font-weight:700;color:#be123c;">
                ${es ? `Respuesta en un plazo no mayor a ${RESPONSE_DAYS} días` : `Reply within ${RESPONSE_DAYS} days`}
              </td>
            </tr>
          </table>
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#e11d48;">
            ${es ? "Productos de tu solicitud" : "Products in your request"}
          </p>
          <table width="100%" role="presentation" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;">
            <tbody>${rows}</tbody>
          </table>
          <p style="margin:22px 0 0;text-align:center;">
            <a href="${href}" style="display:inline-block;background:#e11d48;color:#ffffff;text-decoration:none;font-weight:700;border-radius:8px;padding:14px 22px;">${
              es ? "Ver mi cotización" : "View my quote"
            }</a>
          </p>
          <p style="margin:14px 0 0;color:#64748b;font-size:12px;line-height:1.5;text-align:center;">
            ${
              es
                ? "El botón abre HTL, te pide iniciar sesión y te deja en Cotizaciones para seguir este folio."
                : "The button opens HTL, asks you to sign in, and lands on Quotes so you can follow this folio."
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

export async function sendQuoteReceivedEmail(input: QuoteReceivedEmailInput): Promise<boolean> {
  const to = input.customerEmail.trim();
  if (!to.includes("@")) return false;
  const built = await buildQuoteReceivedEmail(input);
  const result = await sendResendEmail({
    to,
    subject: built.subject,
    html: built.html,
    attachments: built.attachments,
  });
  return result.sent;
}
