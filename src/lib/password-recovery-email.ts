/**
 * Correo branded de restablecer contraseña (enviado vía Resend).
 * Evita la plantilla default de Supabase Auth.
 */

export const PASSWORD_RECOVERY_SUBJECT =
  "Restablece tu contraseña — HTL Electronics";

export function buildPasswordRecoveryEmailHtml(confirmUrl: string): string {
  const safeUrl = confirmUrl.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="es">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
  <meta name="color-scheme" content="light dark" />
  <title>Restablecer contraseña — HTL Electronics</title>
  <style type="text/css">
    :root { color-scheme: light dark; }
    @media (prefers-color-scheme: dark) {
      .email-bg { background-color: #0b1220 !important; }
      .email-card { background-color: #111827 !important; border-color: #334155 !important; }
      .email-hero { background-color: #111827 !important; }
      .text-title { color: #f8fafc !important; }
      .text-body { color: #cbd5e1 !important; }
      .text-muted { color: #94a3b8 !important; }
    }
  </style>
</head>
<body class="email-bg" style="margin:0;padding:0;background-color:#f4f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#f4f4f6" class="email-bg" style="background-color:#f4f4f6;">
    <tr>
      <td align="center" style="padding:30px 10px;">
        <table border="0" cellpadding="0" cellspacing="0" width="100%" bgcolor="#ffffff" class="email-card" style="max-width:580px;background-color:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
          <tr>
            <td height="6" bgcolor="#e11d48" style="background-color:#e11d48;font-size:0;line-height:0;">&nbsp;</td>
          </tr>
          <tr>
            <td align="center" class="email-hero" bgcolor="#ffffff" style="padding:32px 40px 16px;background-color:#ffffff;">
              <img src="cid:htl-logo" width="160" alt="HTL Electronics" border="0" style="display:block;max-width:160px;height:auto;border:0;" />
            </td>
          </tr>
          <tr>
            <td align="center" class="email-hero" bgcolor="#ffffff" style="padding:0 40px 32px;background-color:#ffffff;">
              <div style="font-size:12px;font-weight:700;color:#e11d48;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">
                Seguridad de la cuenta
              </div>
              <h1 class="text-title" style="margin:0 0 16px;font-size:24px;font-weight:800;color:#0f172a;">
                Restablece tu contraseña
              </h1>
              <p class="text-body" style="margin:0 0 28px;font-size:15px;line-height:1.6;color:#334155;text-align:left;">
                Recibimos una solicitud para cambiar la contraseña de tu cuenta en HTL Electronics.
                Si fuiste tú, pulsa el botón. En la siguiente pantalla confirma para continuar
                (así el enlace no se invalida si tu correo lo escanea automáticamente).
              </p>
              <table border="0" cellpadding="0" cellspacing="0" align="center">
                <tr>
                  <td align="center" bgcolor="#e11d48" style="border-radius:8px;background-color:#e11d48;">
                    <a href="${safeUrl}" target="_blank" style="font-family:'Segoe UI',Arial,sans-serif;font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none;display:inline-block;padding:14px 28px;border-radius:8px;background-color:#e11d48;">
                      Crear nueva contraseña &nbsp;&rarr;
                    </a>
                  </td>
                </tr>
              </table>
              <p class="text-muted" style="margin:20px 0 0;font-size:12px;line-height:1.5;color:#64748b;text-align:center;">
                Si no solicitaste este cambio, ignora este correo. Tu contraseña actual no se modifica.
              </p>
            </td>
          </tr>
          <tr>
            <td bgcolor="#0f172a" style="background-color:#0f172a;padding:22px 40px;text-align:center;">
              <p style="margin:0;font-size:11px;color:#94a3b8;">
                &copy; 2026 HTL Electronics · <a href="https://www.htlelectronics.com" style="color:#cbd5e1;">www.htlelectronics.com</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
