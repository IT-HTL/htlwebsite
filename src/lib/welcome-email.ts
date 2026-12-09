/**
 * HTML del correo de bienvenida HTL (post-registro / post-OAuth).
 * Botón → login de producción. No usa variables Go de Supabase.
 */

export const WELCOME_EMAIL_SUBJECT = "¡Bienvenido a HTL Electronics!";

export function buildWelcomeEmailHtml(loginUrl: string): string {
  const safeLogin = loginUrl.replace(/"/g, "&quot;");
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>Bienvenido a HTL Electronics</title>
  <style>
    :root { color-scheme: light dark; }
    @media (prefers-color-scheme: dark) {
      .email-bg { background-color: #0b1220 !important; }
      .email-card { background-color: #111827 !important; border-color: #334155 !important; }
      .email-hero { background-color: #111827 !important; }
      .email-section { background-color: #0f172a !important; border-color: #334155 !important; }
      .text-title { color: #f8fafc !important; }
      .text-body { color: #cbd5e1 !important; }
      .text-strong { color: #f1f5f9 !important; }
    }
  </style>
</head>
<body class="email-bg" style="margin:0;padding:0;background:#f4f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" bgcolor="#f4f4f6" class="email-bg" style="background:#f4f4f6;">
    <tr><td align="center" style="padding:30px 10px;">
      <table width="100%" class="email-card" bgcolor="#ffffff" style="max-width:580px;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
        <tr><td height="6" bgcolor="#e11d48" style="background:#e11d48;font-size:0;">&nbsp;</td></tr>
        <tr>
          <td class="email-hero" bgcolor="#ffffff" align="center" style="padding:32px 40px 16px;background:#ffffff;">
            <img src="cid:htl-logo" width="180" height="60" alt="HTL Electronics" style="display:block;margin:0 auto;width:180px;max-width:100%;height:auto;border:0;" />
          </td>
        </tr>
        <tr>
          <td class="email-hero" bgcolor="#ffffff" style="padding:0 40px 32px;background:#ffffff;text-align:center;">
            <div style="font-size:12px;font-weight:700;color:#e11d48;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">Registro Exitoso</div>
            <h1 class="text-title" style="margin:0 0 16px;font-size:26px;font-weight:800;color:#0f172a;">¡Bienvenido a nuestra plataforma!</h1>
            <p class="text-body" style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#334155;text-align:left;">
              Tu cuenta ha sido habilitada exitosamente. Te invitamos a explorar HTL Electronics para encontrar productos a buen precio y componentes de alta calidad, cotizar en tiempo real y descubrir nuestras soluciones industriales.
            </p>
            <a href="${safeLogin}" style="display:inline-block;padding:14px 28px;border-radius:8px;background:#e11d48;color:#ffffff!important;font-weight:bold;font-size:14px;text-decoration:none;">
              Acceder a mi cuenta &nbsp;&rarr;
            </a>
          </td>
        </tr>
        <tr>
          <td class="email-section" bgcolor="#f8fafc" style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:28px 40px;">
            <p class="text-title" style="margin:0 0 10px;font-size:16px;font-weight:800;color:#0f172a;">Explora el catálogo</p>
            <p class="text-body" style="margin:0;font-size:14px;line-height:1.6;color:#334155;">
              Revisa componentes HTL y TME, precios competitivos y stock actualizado. Empieza desde la tienda o busca por fabricante.
            </p>
          </td>
        </tr>
        <tr>
          <td bgcolor="#0f172a" style="background:#0f172a;padding:28px 40px;text-align:center;">
            <p style="margin:0;font-size:11px;color:#94a3b8;">&copy; 2026 HTL Electronics · <a href="https://www.htlelectronics.com" style="color:#cbd5e1;">www.htlelectronics.com</a></p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}
