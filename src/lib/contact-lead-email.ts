    /**
 * Correo de una solicitud de contacto registrada en el sitio.
 * Misma tarjeta que el registro y la cotización. Solo marca HTL.
 */

import { contactCopy, type ContactInterestKey } from "@/data/contact-content";
import { loadLocalInlineImage, type InlineEmailAttachment } from "@/lib/email-inline-images";
import { CONTACT_LEAD_EMAILS, SITE_NAME, SITE_URL } from "@/lib/constants";

export type ContactLeadEmailInput = {
  locale: "es" | "en";
  name: string;
  email: string;
  phone?: string;
  company?: string;
  interest?: string;
  message?: string;
  pagePath?: string;
  pageUrl?: string;
  channel?: "floating" | "page";
};

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function row(label: string, value: string): string {
  if (!value) return "";
  return `<tr>
    <td style="padding:10px 0;border-bottom:1px solid #e2e8f0;font-size:13px;color:#64748b;width:38%;vertical-align:top;">${label}</td>
    <td class="text-strong" style="padding:10px 0;border-bottom:1px solid #e2e8f0;font-size:14px;color:#0f172a;font-weight:600;vertical-align:top;">${value}</td>
  </tr>`;
}

function interestLabel(interest: string | undefined, es: boolean): string {
  if (!interest || !(interest in contactCopy.interests)) return "";
  return contactCopy.interests[interest as ContactInterestKey][es ? "es" : "en"];
}

export async function buildContactLeadEmail(
  input: ContactLeadEmailInput,
): Promise<{ subject: string; html: string; attachments: InlineEmailAttachment[] }> {
  const es = input.locale !== "en";
  const attachments: InlineEmailAttachment[] = [];
  const logo = await loadLocalInlineImage("brand/email/htl-mark-transparent.png", "htl-logo");
  if (logo) attachments.push(logo);
  const logoHtml = logo
    ? `<img src="cid:htl-logo" width="220" height="234" alt="HTL Electronics" style="display:block;margin:0 auto;width:220px;max-width:72%;height:auto;border:0;" />`
    : `<span style="font-weight:800;color:#e11d48;font-size:22px;">HTL Electronics</span>`;

  const subject = es
    ? `${SITE_NAME} · Solicitud de contacto — ${input.name}`
    : `${SITE_NAME} · Contact request — ${input.name}`;

  const exactUrl = input.pageUrl && /^https?:\/\//i.test(input.pageUrl) ? input.pageUrl : "";
  const path = input.pagePath?.startsWith("/") ? input.pagePath : "/contacto";
  const href = exactUrl || `${SITE_URL.replace(/\/$/, "")}${path}`;
  const pageLabel = exactUrl || path;
  const channelLabel =
    input.channel === "floating"
      ? es
        ? "Botón de contacto"
        : "Contact button"
      : es
        ? "Página de contacto"
        : "Contact page";
  const emailValue = `<a class="link-strong" href="mailto:${esc(input.email)}" style="color:#0f172a;text-decoration:none;">${esc(input.email)}</a>`;
  const phoneValue = input.phone
    ? `<a class="link-strong" href="tel:${esc(input.phone.replace(/[^\d+]/g, ""))}" style="color:#0f172a;text-decoration:none;">${esc(input.phone)}</a>`
    : "";

  const rows = [
    row(es ? "Nombre" : "Name", esc(input.name)),
    row(es ? "Empresa" : "Company", esc(input.company ?? "")),
    row(es ? "Correo" : "Email", emailValue),
    row(es ? "Teléfono" : "Phone", phoneValue),
    row(es ? "Interés" : "Interest", esc(interestLabel(input.interest, es))),
    row(es ? "Mensaje" : "Message", esc(input.message ?? "").replace(/\n/g, "<br />")),
    row(es ? "Idioma" : "Language", es ? "Español" : "English"),
    row(
      es ? "URL de origen" : "Source URL",
      `<a href="${esc(href)}" style="color:#e11d48;text-decoration:none;word-break:break-all;">${esc(pageLabel)}</a>`,
    ),
    row(es ? "Canal" : "Channel", esc(channelLabel)),
    row(
      es ? "Notificado a" : "Notified",
      esc(CONTACT_LEAD_EMAILS.join(", ")),
    ),
  ].join("");

  const html = `<!DOCTYPE html>
<html lang="${es ? "es" : "en"}">
<head>
  <meta charset="utf-8" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <style>
    @media (prefers-color-scheme: dark) {
      .email-bg { background-color: #0b1220 !important; }
      .email-card, .email-hero { background-color: #111827 !important; }
      .text-strong, .text-body, .text-muted { color: #e5e7eb !important; }
      .link-strong { color: #f1f5f9 !important; }
    }
  </style>
</head>
<body class="email-bg" style="margin:0;padding:0;background:#f4f6f8;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-bg" style="background:#f4f6f8;">
    <tr><td align="center" style="padding:28px 12px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="email-card" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;">
        <tr><td class="email-hero" align="center" bgcolor="#ffffff" style="padding:28px 24px 8px;background:#ffffff;">${logoHtml}</td></tr>
        <tr><td style="padding:8px 28px 4px;">
          <p style="margin:0;font-size:12px;letter-spacing:0.14em;text-transform:uppercase;color:#e11d48;font-weight:700;">${es ? "Contacto" : "Contact"}</p>
          <h1 class="text-strong" style="margin:8px 0 0;font-size:22px;line-height:1.3;color:#0f172a;">${es ? "Nueva solicitud de contacto" : "New contact request"}</h1>
          <p class="text-body" style="margin:12px 0 0;font-size:15px;line-height:1.55;color:#334155;">${es ? "La solicitud quedó registrada desde el sitio. Los datos se conservan para dar seguimiento." : "The request was registered from the site. The details are kept for follow-up."}</p>
        </td></tr>
        <tr><td style="padding:8px 28px 24px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rows}</table></td></tr>
        <tr><td style="padding:0 28px 28px;"><p class="text-muted" style="margin:0;font-size:12px;line-height:1.5;color:#64748b;">HTL Electronics</p></td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject, html, attachments };
}
