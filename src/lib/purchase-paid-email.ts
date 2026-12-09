/**
 * Correo al cliente cuando un administrador confirma que el pago ya se recibió.
 * Misma presentación que el aviso de cotización: logos HTL y TME, y la orden adjunta.
 */

import type { InlineEmailAttachment } from "@/lib/email-inline-images";
import { loadLocalInlineImage } from "@/lib/email-inline-images";
import { getCommerceService, getQuotationById } from "@/lib/commerce-quotes";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import { buildPurchaseOrderPdf } from "@/lib/purchase-order-pdf";
import { sendResendEmail } from "@/lib/resend-mail";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export async function sendPurchasePaidEmail(purchaseId: string): Promise<boolean> {
  const db = getCommerceService();
  if (!db) return false;
  const { data: purchase } = await db
    .from("customer_purchases")
    .select("id, public_code, user_id, quotation_id, status, created_at")
    .eq("id", purchaseId)
    .maybeSingle();
  if (!purchase || purchase.status !== "in_delivery") return false;
  const quote = await getQuotationById(db, purchase.quotation_id);
  if (!quote?.customerEmail) return false;

  const { data: profile } = await db
    .from("profiles")
    .select(
      "first_name, last_name, company_name, legal_name, email, tax_id, phone, corporate_phone",
    )
    .eq("id", purchase.user_id)
    .maybeSingle();
  const { data: pay } = await db
    .from("commerce_payment_settings")
    .select("clabe, bank_name, account_holder, reference_hint")
    .eq("id", 1)
    .maybeSingle();

  const person = [profile?.first_name, profile?.last_name].filter(Boolean).join(" ");
  const pdf = await buildPurchaseOrderPdf({
    purchaseCode: purchase.public_code,
    createdAt: purchase.created_at,
    documentTitle: "Confirmación de orden",
    statusLabel: "Pago recibido",
    paid: true,
    quote,
    customer: {
      name: person || quote.customerName || "Cliente",
      email: profile?.email || quote.customerEmail,
      company: profile?.legal_name || profile?.company_name || "",
      taxId: profile?.tax_id || "",
      phone: profile?.corporate_phone || profile?.phone || "",
    },
    clabe: pay?.clabe || "XXXXXXXXXXXXXXXXXX",
    bankName: pay?.bank_name || "",
    accountHolder: pay?.account_holder || "",
    referenceHint: pay?.reference_hint || "",
  });

  const es = quote.locale !== "en";
  const next = encodeURIComponent("/cuenta/panel/ordenes");
  const href = `${SITE_URL}/cuenta/login?next=${next}`;
  const attachments: InlineEmailAttachment[] = [];
  const htlLogo = await loadLocalInlineImage("brand/email/htl-partner-logo.png", "htl-logo");
  if (htlLogo) attachments.push(htlLogo);
  const tmeLogo = await loadLocalInlineImage("brand/email/tme-partner-logo.png", "tme-logo");
  if (tmeLogo) attachments.push(tmeLogo);
  const htlSrc = htlLogo ? "cid:htl-logo" : "";
  const tmeSrc = tmeLogo ? "cid:tme-logo" : "";
  const logoW = 180;
  const logoH = 60;
  const logosRow = `<table width="100%" cellpadding="0" cellspacing="0" role="presentation"><tr>
        <td align="center" valign="middle" width="46%" style="padding:4px 8px;">
          ${htlSrc ? `<img src="${htlSrc}" width="${logoW}" height="${logoH}" alt="HTL Electronics" style="display:block;margin:0 auto;width:${logoW}px;max-width:100%;height:auto;border:0;" />` : `<span style="font-weight:800;color:#e11d48;font-size:18px;">HTL Electronics</span>`}
        </td>
        <td align="center" valign="middle" width="8%" style="font-size:16px;color:#94a3b8;font-weight:700;">×</td>
        <td align="center" valign="middle" width="46%" style="padding:4px 8px;">
          ${tmeSrc ? `<img src="${tmeSrc}" width="${logoW}" height="${logoH}" alt="TME" style="display:block;margin:0 auto;width:${logoW}px;max-width:100%;height:auto;border:0;" />` : `<span style="font-weight:800;color:#254aa5;font-size:18px;">TME</span>`}
        </td>
      </tr></table>`;

  const subject = es
    ? `${SITE_NAME} · Compra procesada ${purchase.public_code}`
    : `${SITE_NAME} · Purchase processed ${purchase.public_code}`;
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
            ${es ? "Compra confirmada" : "Purchase confirmed"}
          </div>
          <h1 style="margin:8px 0 0;font-size:22px;font-weight:800;color:#0f172a;">
            ${es ? "HTL procesó tu compra" : "HTL processed your purchase"}
          </h1>
          <p style="margin:8px 0 0;font-size:13px;color:#64748b;">${esc(purchase.public_code)}</p>
        </td>
      </tr>
      <tr>
        <td style="padding:8px 24px 24px;background:#ffffff;">
          <p style="margin:0 0 14px;font-size:14px;line-height:1.6;color:#334155;">
            ${
              es
                ? `HTL ha procesado correctamente tu compra. El folio de tu confirmación de orden es <strong>${esc(purchase.public_code)}</strong>.`
                : `HTL has processed your purchase. Your order confirmation folio is <strong>${esc(purchase.public_code)}</strong>.`
            }
          </p>
          <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">
            ${
              es
                ? "Adjuntamos la confirmación de orden. También está en Facturas: ahí se guardan las compras de tu panel una vez que el pago quedó verificado."
                : "The order confirmation is attached. It is also in Invoices: that section keeps the purchases from your panel once the payment has been verified."
            }
          </p>
          <p style="margin:22px 0 0;text-align:center;">
            <a href="${href}" style="display:inline-block;background:#e11d48;color:#ffffff;text-decoration:none;font-weight:700;border-radius:8px;padding:14px 22px;">${
              es ? "Ver mis facturas" : "View my invoices"
            }</a>
          </p>
          <p style="margin:18px 0 0;font-size:14px;line-height:1.6;color:#334155;">
            ${
              es
                ? "Te invitamos a seguir visitando HTL Electronics. Más adelante podrás acceder a códigos promocionales y ofertas exclusivas que HTL tiene para sus clientes."
                : "We invite you to keep visiting HTL Electronics. Later you will be able to access promotional codes and exclusive offers HTL has for its customers."
            }
          </p>
          <p style="margin:14px 0 0;text-align:center;">
            <a href="https://www.htlelectronics.com" style="color:#e11d48;font-size:13px;font-weight:700;text-decoration:none;">www.htlelectronics.com</a>
          </p>
        </td>
      </tr>
      <tr>
        <td style="background:#0f172a;padding:20px 32px;text-align:center;">
          <p style="margin:0;font-size:11px;color:#94a3b8;">
            HTL Electronics × TME ·
            <a href="https://www.htlelectronics.com" style="color:#cbd5e1;text-decoration:none;">www.htlelectronics.com</a>
          </p>
        </td>
      </tr>
    </table>
  </td></tr></table>
</body>
</html>`;

  const result = await sendResendEmail({
    to: quote.customerEmail,
    subject,
    html,
    attachments,
    files: [
      {
        filename: `confirmacion-${purchase.public_code}.pdf`,
        content: pdf.toString("base64"),
        contentType: "application/pdf",
      },
    ],
  });
  return result.sent;
}
