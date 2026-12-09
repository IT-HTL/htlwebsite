/**
 * Plantilla HTML de cotización TME → admin HTL (Resend).
 * Diseño light-first premium (meta color-scheme: light) — estable en Outlook claro/oscuro.
 * Logos + miniaturas CID. Datos de envío siempre visibles (acordeones HTML no son fiables en Outlook).
 * Solo servidor — no importar desde Client Components.
 */

import type { Locale } from "@/data/navigation";
import type { InlineEmailAttachment } from "@/lib/email-inline-images";
import {
  loadLocalInlineImage,
  loadQuoteProductInlineImage,
} from "@/lib/email-inline-images";
import {
  resolveQuoteMessageCatalog,
  type QuoteMessageCatalog,
} from "@/lib/tme-quote-message";

export {
  defaultQuoteCustomerMessage,
  resolveQuoteMessageCatalog,
} from "@/lib/tme-quote-message";
export type { QuoteMessageCatalog } from "@/lib/tme-quote-message";

export type QuoteEmailLine = {
  name: string;
  mpn: string;
  sku: string;
  brand: string;
  qty: number;
  stockQuantity: number | null;
  stockLabel: string;
  tmeSource: boolean;
  /** URL pública de miniatura (TME / site). */
  imageUrl?: string | null;
};

export type QuoteEmailShipping = {
  fullName: string;
  label?: string | null;
  street: string;
  exteriorNumber: string;
  interiorNumber?: string | null;
  neighborhood?: string | null;
  city: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
  visibleInCart: boolean;
};

export type BuildTmeQuoteEmailInput = {
  lines: QuoteEmailLine[];
  customerMessage: string;
  customerEmail?: string | null;
  customerName?: string | null;
  locale: Locale;
  /** Dirección predeterminada / visible en carrito (si hay sesión). */
  shipping?: QuoteEmailShipping | null;
};

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function nl2br(value: string): string {
  return escapeHtml(value).replace(/\r\n|\n|\r/g, "<br/>");
}

function shippingFieldRows(
  shipping: QuoteEmailShipping | null | undefined,
  L: "es" | "en",
): Array<[string, string]> {
  if (!shipping) return [];
  const yes = L === "es" ? "Sí" : "Yes";
  const no = L === "es" ? "No" : "No";
  const filled = (value: string | null | undefined) => {
    const text = value?.trim() ?? "";
    return text && !/^(n\/a|na|—|-)$/i.test(text);
  };
  const rows: Array<[string, string]> = [];
  if (filled(shipping.fullName)) {
    rows.push([L === "es" ? "Nombre completo" : "Full name", shipping.fullName.trim()]);
  }
  if (filled(shipping.street)) {
    rows.push([L === "es" ? "Calle" : "Street", shipping.street.trim()]);
  }
  if (filled(shipping.exteriorNumber)) {
    rows.push([
      L === "es" ? "Núm. exterior" : "Exterior #",
      shipping.exteriorNumber.trim(),
    ]);
  }
  if (typeof shipping.interiorNumber === "string" && filled(shipping.interiorNumber)) {
    rows.push([
      L === "es" ? "Núm. interior" : "Interior #",
      shipping.interiorNumber.trim(),
    ]);
  }
  if (shipping.neighborhood?.trim()) {
    rows.push([
      L === "es" ? "Colonia" : "Neighborhood",
      shipping.neighborhood,
    ]);
  }
  rows.push(
    [L === "es" ? "Ciudad" : "City", shipping.city],
    [L === "es" ? "Código postal" : "Postal code", shipping.postalCode],
    [L === "es" ? "País" : "Country", shipping.country],
  );
  if (shipping.label?.trim()) {
    rows.push([L === "es" ? "Etiqueta" : "Label", shipping.label]);
  }
  rows.push(
    [
      L === "es" ? "Predeterminada" : "Default",
      shipping.isDefault ? yes : no,
    ],
    [
      L === "es" ? "Visible en carrito" : "Visible in cart",
      shipping.visibleInCart ? yes : no,
    ],
  );
  return rows;
}

function buildShippingSectionHtml(
  shipping: QuoteEmailShipping | null | undefined,
  L: "es" | "en",
): string {
  const title =
    L === "es" ? "Datos de envío del usuario" : "Customer shipping details";
  const empty =
    L === "es"
      ? "Sin dirección de envío registrada (invitado o cuenta sin dirección)."
      : "No shipping address on file (guest or account without an address).";
  const fieldLabel = L === "es" ? "Campo" : "Field";
  const valueLabel = L === "es" ? "Dato" : "Value";
  const fieldRows = shippingFieldRows(shipping, L);

  const body = fieldRows.length
    ? fieldRows
        .map(
          ([label, value]) => `<tr>
            <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:12px;font-weight:600;color:#64748b;width:38%;vertical-align:top;">${escapeHtml(label)}</td>
            <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:13px;color:#0f172a;vertical-align:top;">${escapeHtml(value || "—")}</td>
          </tr>`,
        )
        .join("")
    : `<tr>
        <td colspan="2" style="padding:14px 12px;font-size:13px;line-height:1.5;color:#64748b;">${empty}</td>
      </tr>`;

  // Siempre visible: mismo lenguaje visual que “Productos solicitados”.
  // Los acordeones HTML no funcionan de forma fiable en Outlook escritorio.
  return `
          <p style="margin:22px 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#e11d48;">
            ${title}
          </p>
          <table width="100%" role="presentation" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;overflow:hidden;">
            <thead>
              <tr style="background:#f8fafc;">
                <th align="left" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">${fieldLabel}</th>
                <th align="left" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">${valueLabel}</th>
              </tr>
            </thead>
            <tbody>${body}</tbody>
          </table>`;
}

export function buildTmeQuoteEmailSubject(
  locale: Locale,
  lineCount: number,
  catalog: QuoteMessageCatalog = "tme",
): string {
  if (locale === "en") {
    if (catalog === "htl") {
      return lineCount <= 1
        ? "HTL Components quote request — HTL Electronics"
        : `HTL Components quote request (${lineCount} items) — HTL Electronics`;
    }
    if (catalog === "mixed") {
      return lineCount <= 1
        ? "HTL quote request — HTL Electronics"
        : `HTL quote request (${lineCount} items) — HTL Electronics`;
    }
    return lineCount <= 1
      ? "TME quote request — HTL Electronics"
      : `TME quote request (${lineCount} items) — HTL Electronics`;
  }
  if (catalog === "htl") {
    return lineCount <= 1
      ? "Solicitud de cotización HTL Components — HTL Electronics"
      : `Solicitud de cotización HTL Components (${lineCount} ítems) — HTL Electronics`;
  }
  if (catalog === "mixed") {
    return lineCount <= 1
      ? "Solicitud de cotización HTL — HTL Electronics"
      : `Solicitud de cotización HTL (${lineCount} ítems) — HTL Electronics`;
  }
  return lineCount <= 1
    ? "Solicitud de cotización TME — HTL Electronics"
    : `Solicitud de cotización TME (${lineCount} ítems) — HTL Electronics`;
}

export async function buildTmeQuoteEmailPayload(
  input: BuildTmeQuoteEmailInput,
): Promise<{ html: string; attachments: InlineEmailAttachment[] }> {
  const L = input.locale === "en" ? "en" : "es";
  const catalog = resolveQuoteMessageCatalog(input.lines);
  const attachments: InlineEmailAttachment[] = [];

  const htlLogo = await loadLocalInlineImage(
    "brand/email/htl-partner-logo.png",
    "htl-logo",
  );
  if (htlLogo) attachments.push(htlLogo);

  const showTmeBrand = catalog === "tme" || catalog === "mixed";
  const tmeLogo = showTmeBrand
    ? await loadLocalInlineImage("brand/email/tme-partner-logo.png", "tme-logo")
    : null;
  if (tmeLogo) attachments.push(tmeLogo);

  const htlSrc = htlLogo ? "cid:htl-logo" : "";
  const tmeSrc = tmeLogo ? "cid:tme-logo" : "";

  const catalogBadge =
    catalog === "htl"
      ? L === "es"
        ? "Cotización catálogo HTL Components"
        : "HTL Components catalog quote"
      : catalog === "mixed"
        ? L === "es"
          ? "Cotización HTL Electronics"
          : "HTL Electronics quote"
        : L === "es"
          ? "Cotización catálogo TME"
          : "TME catalog quote";

  const emailTitle =
    catalog === "htl"
      ? L === "es"
        ? "Cotización HTL Components"
        : "HTL Components quote"
      : catalog === "mixed"
        ? L === "es"
          ? "Cotización HTL"
          : "HTL quote"
        : L === "es"
          ? "Cotización TME"
          : "TME quote";

  const footerBrand =
    catalog === "htl"
      ? "HTL Electronics · HTL Components"
      : showTmeBrand
        ? "HTL Electronics × TME"
        : "HTL Electronics";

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

  const imgLabel = L === "es" ? "Img" : "Img";
  const qtyLabel = L === "es" ? "Cant." : "Qty";
  const stockLabel = L === "es" ? "Stock" : "Stock";
  const productLabel = L === "es" ? "Producto" : "Product";

  const rows = input.lines
    .map((line, i) => {
      const stock =
        line.stockQuantity != null
          ? `${line.stockQuantity.toLocaleString(L === "es" ? "es-MX" : "en-US")} · ${escapeHtml(line.stockLabel)}`
          : escapeHtml(line.stockLabel);
      const thumb = productCids[i]
        ? `<img src="${productCids[i]}" width="56" height="56" alt="" style="display:block;width:56px;height:56px;object-fit:contain;border:1px solid #e2e8f0;border-radius:6px;background:#ffffff;" />`
        : `<div style="width:56px;height:56px;border:1px solid #e2e8f0;border-radius:6px;background:#f1f5f9;"></div>`;
      return `<tr>
        <td style="padding:10px 8px;border-top:1px solid #e2e8f0;width:64px;vertical-align:middle;">${thumb}</td>
        <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:13px;color:#0f172a;vertical-align:middle;">
          <strong>${escapeHtml(line.name)}</strong><br/>
          <span style="color:#64748b;font-size:12px;">${escapeHtml(line.brand)}</span>
        </td>
        <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:13px;color:#334155;font-family:Consolas,monospace;vertical-align:middle;">${escapeHtml(line.mpn)}</td>
        <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:13px;color:#334155;text-align:center;vertical-align:middle;">${line.qty}</td>
        <td style="padding:10px 12px;border-top:1px solid #e2e8f0;font-size:13px;color:#334155;vertical-align:middle;">${stock}</td>
      </tr>`;
    })
    .join("");

  const customerBlock =
    input.customerEmail || input.customerName
      ? `<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#334155;">
          <strong>${L === "es" ? "Cliente" : "Customer"}:</strong>
          ${escapeHtml(input.customerName?.trim() || "—")}<br/>
          <strong>Email:</strong> ${escapeHtml(input.customerEmail?.trim() || "—")}
        </p>`
      : `<p style="margin:0 0 16px;font-size:13px;line-height:1.6;color:#64748b;">
          ${L === "es" ? "Solicitud enviada sin sesión (invitado)." : "Request sent without a signed-in session (guest)."}
        </p>`;

  const waiting =
    L === "es"
      ? "Estado: en espera de respuesta del equipo HTL."
      : "Status: awaiting a reply from the HTL team.";

  /** Assets 960×320 → display 180×60 (retina). Fondo blanco opaco, mismo tamaño. */
  const logoW = 180;
  const logoH = 60;
  const logosRow = showTmeBrand
    ? `
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>
      <td align="center" valign="middle" width="46%" style="padding:4px 8px;">
        ${
          htlSrc
            ? `<img src="${htlSrc}" width="${logoW}" height="${logoH}" alt="HTL Electronics" style="display:block;margin:0 auto;width:${logoW}px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;" />`
            : `<span style="font-weight:800;color:#e11d48;font-size:18px;">HTL Electronics</span>`
        }
      </td>
      <td align="center" valign="middle" width="8%" style="font-size:16px;color:#94a3b8;font-weight:700;line-height:1;">×</td>
      <td align="center" valign="middle" width="46%" style="padding:4px 8px;">
        ${
          tmeSrc
            ? `<img src="${tmeSrc}" width="${logoW}" height="${logoH}" alt="TME" style="display:block;margin:0 auto;width:${logoW}px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;" />`
            : `<span style="font-weight:800;color:#254aa5;font-size:18px;">TME</span>`
        }
      </td>
    </tr></table>`
    : `
    <table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>
      <td align="center" valign="middle" style="padding:4px 8px;">
        ${
          htlSrc
            ? `<img src="${htlSrc}" width="${logoW}" height="${logoH}" alt="HTL Electronics" style="display:block;margin:0 auto;width:${logoW}px;max-width:100%;height:auto;border:0;outline:none;text-decoration:none;" />`
            : `<span style="font-weight:800;color:#e11d48;font-size:18px;">HTL Electronics</span>`
        }
      </td>
    </tr></table>`;

  const messageBlock = `
          <div style="border:1px solid #e2e8f0;border-radius:10px;background:#f8fafc;padding:16px 18px;margin-top:18px;">
            <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#64748b;">
              ${L === "es" ? "Mensaje del cliente" : "Customer message"}
            </p>
            <p style="margin:0;font-size:14px;line-height:1.65;color:#334155;">${nl2br(input.customerMessage.trim() || "—")}</p>
          </div>`;

  const html = `<!DOCTYPE html>
<html lang="${L}" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light only" />
  <meta name="supported-color-schemes" content="light" />
  <title>${emailTitle}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style type="text/css">
    :root { color-scheme: light only; supported-color-schemes: light; }
  </style>
</head>
<body style="margin:0;padding:0;background:#f4f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" role="presentation" style="background:#f4f4f6;"><tr><td align="center" style="padding:28px 10px;">
    <table width="100%" role="presentation" style="max-width:640px;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
      <tr><td height="6" style="background:#e11d48;font-size:0;line-height:0;">&nbsp;</td></tr>
      <tr>
        <td style="padding:28px 28px 12px;text-align:center;background:#ffffff;">
          ${logosRow}
          <div style="margin-top:18px;font-size:11px;font-weight:700;color:#e11d48;letter-spacing:1px;text-transform:uppercase;">
            ${catalogBadge}
          </div>
          <h1 style="margin:8px 0 0;font-size:22px;font-weight:800;color:#0f172a;">
            ${L === "es" ? "Nueva solicitud de cotización" : "New quote request"}
          </h1>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 24px 8px;background:#ffffff;">
          ${customerBlock}
          <p style="margin:0 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#e11d48;">
            ${L === "es" ? "Productos solicitados" : "Requested products"}
          </p>
          <table width="100%" role="presentation" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:collapse;overflow:hidden;">
            <thead>
              <tr style="background:#f8fafc;">
                <th align="left" style="padding:10px 8px;font-size:11px;color:#64748b;text-transform:uppercase;width:64px;">${imgLabel}</th>
                <th align="left" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">${productLabel}</th>
                <th align="left" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">MPN</th>
                <th align="center" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">${qtyLabel}</th>
                <th align="left" style="padding:10px 12px;font-size:11px;color:#64748b;text-transform:uppercase;">${stockLabel}</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
          <p style="margin:16px 0 0;font-size:13px;font-weight:600;color:#0f172a;">${waiting}</p>
          ${messageBlock}
          ${buildShippingSectionHtml(input.shipping, L)}
        </td>
      </tr>
      <tr>
        <td bgcolor="#0f172a" style="background-color:#0f172a;padding:20px 32px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#94a3b8;">
            ${footerBrand} ·
            <a href="https://www.htlelectronics.com" style="color:#cbd5e1;text-decoration:none;">www.htlelectronics.com</a>
          </p>
        </td>
      </tr>
    </table>
  </td></tr></table>
</body>
</html>`;

  return { html, attachments };
}

/** @deprecated prefer buildTmeQuoteEmailPayload */
export async function buildTmeQuoteEmailHtml(
  input: BuildTmeQuoteEmailInput,
): Promise<string> {
  const { html } = await buildTmeQuoteEmailPayload(input);
  return html;
}
