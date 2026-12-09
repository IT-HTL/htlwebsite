/**
 * Correo al asignar un descuento especial a un cliente.
 */

export function buildSpecialDiscountEmailHtml(opts: {
  title: string;
  percent: number;
  description?: string | null;
  expiresAt?: string | null;
  panelUrl: string;
  locale?: "es" | "en";
}): { subject: string; html: string } {
  const L = opts.locale === "en" ? "en" : "es";
  const subject =
    L === "es"
      ? `Tu descuento especial HTL: ${opts.percent}%`
      : `Your HTL special discount: ${opts.percent}%`;
  const safePanel = opts.panelUrl.replace(/"/g, "&quot;");
  const exp =
    opts.expiresAt &&
    (() => {
      try {
        return new Date(opts.expiresAt).toLocaleDateString(
          L === "es" ? "es-MX" : "en-US",
        );
      } catch {
        return null;
      }
    })();

  const html = `<!DOCTYPE html>
<html lang="${L}">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background:#f4f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" style="background:#f4f4f6;"><tr><td align="center" style="padding:30px 10px;">
  <table width="100%" style="max-width:580px;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
    <tr><td height="6" style="background:#e11d48;font-size:0;">&nbsp;</td></tr>
    <tr><td style="padding:32px 40px 12px;text-align:center;">
      <img src="https://i.postimg.cc/Gh887HGh/htl-logo.png" width="160" alt="HTL Electronics" style="display:block;max-width:160px;height:auto;border:0;" />
    </td></tr>
    <tr><td style="padding:0 40px 28px;text-align:center;">
      <div style="font-size:12px;font-weight:700;color:#e11d48;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">
        ${L === "es" ? "Descuento especial" : "Special discount"}
      </div>
      <h1 style="margin:0 0 12px;font-size:24px;font-weight:800;color:#0f172a;">${opts.title}</h1>
      <p style="margin:0 0 8px;font-size:28px;font-weight:800;color:#e11d48;">${opts.percent}%</p>
      ${
        opts.description
          ? `<p style="margin:12px 0 0;font-size:15px;line-height:1.6;color:#334155;text-align:left;">${opts.description}</p>`
          : ""
      }
      ${
        exp
          ? `<p style="margin:12px 0 0;font-size:13px;color:#64748b;">${L === "es" ? "Vigencia hasta" : "Valid until"} ${exp}</p>`
          : ""
      }
      <p style="margin:20px 0 28px;font-size:15px;line-height:1.6;color:#334155;text-align:left;">
        ${
          L === "es"
            ? "Actívalo en tu panel o desde el carrito antes de cotizar. El porcentaje se incluirá en tu correo de cotización."
            : "Activate it in your panel or from the cart before quoting. The percentage will be included in your quote email."
        }
      </p>
      <a href="${safePanel}" style="display:inline-block;padding:14px 28px;border-radius:8px;background:#e11d48;color:#ffffff!important;font-weight:bold;font-size:14px;text-decoration:none;">
        ${L === "es" ? "Activar en mi cuenta" : "Activate in my account"}
      </a>
    </td></tr>
    <tr><td style="background:#0f172a;padding:24px 40px;text-align:center;">
      <p style="margin:0;font-size:11px;color:#94a3b8;">&copy; 2026 HTL Electronics</p>
    </td></tr>
  </table>
  </td></tr></table>
</body></html>`;

  return { subject, html };
}
