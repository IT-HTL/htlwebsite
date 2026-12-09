/**
 * Correos de aviso de seguridad (cambio de contraseña / nuevo inicio de sesión).
 */

export function buildPasswordChangedEmailHtml(loginUrl: string): string {
  const safe = loginUrl.replace(/"/g, "&quot;");
  return securityShell({
    eyebrow: "Seguridad de la cuenta",
    title: "Tu contraseña fue actualizada",
    body: "Si fuiste tú, no necesitas hacer nada. Si no reconoces este cambio, inicia sesión y restablece tu contraseña de inmediato, o contacta a HTL.",
    ctaLabel: "Ir a mi cuenta",
    ctaUrl: safe,
  });
}

export function buildNewSignInEmailHtml(opts: {
  loginUrl: string;
  whenLabel: string;
  userAgent?: string;
}): string {
  const safe = opts.loginUrl.replace(/"/g, "&quot;");
  const ua = (opts.userAgent ?? "Desconocido")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .slice(0, 220);
  return securityShell({
    eyebrow: "Nuevo inicio de sesión",
    title: "Se detectó un acceso a tu cuenta",
    body: `Registramos un inicio de sesión el <strong>${opts.whenLabel}</strong>.<br/><br/>Dispositivo / navegador aproximado:<br/><span style="font-size:13px;color:#64748b;">${ua}</span><br/><br/>Si no fuiste tú, cambia tu contraseña y cierra todas las sesiones desde el panel de seguridad.`,
    ctaLabel: "Revisar seguridad",
    ctaUrl: safe,
  });
}

function securityShell(opts: {
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaUrl: string;
}): string {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="UTF-8" /><meta name="viewport" content="width=device-width, initial-scale=1.0" /></head>
<body style="margin:0;padding:0;background:#f4f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" style="background:#f4f4f6;"><tr><td align="center" style="padding:28px 10px;">
    <table width="100%" style="max-width:560px;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
      <tr><td height="6" style="background:#e11d48;font-size:0;">&nbsp;</td></tr>
      <tr><td style="padding:28px 36px;">
        <div style="font-size:11px;font-weight:700;color:#e11d48;letter-spacing:1px;text-transform:uppercase;margin-bottom:8px;">${opts.eyebrow}</div>
        <h1 style="margin:0 0 14px;font-size:22px;color:#0f172a;">${opts.title}</h1>
        <p style="margin:0 0 22px;font-size:14px;line-height:1.65;color:#334155;">${opts.body}</p>
        <a href="${opts.ctaUrl}" style="display:inline-block;padding:12px 22px;border-radius:8px;background:#e11d48;color:#fff!important;font-weight:bold;font-size:13px;text-decoration:none;">${opts.ctaLabel}</a>
      </td></tr>
      <tr><td style="background:#0f172a;padding:18px 36px;text-align:center;">
        <p style="margin:0;font-size:11px;color:#94a3b8;">HTL Electronics · Aviso automático de seguridad</p>
      </td></tr>
    </table>
  </td></tr></table>
</body></html>`;
}
