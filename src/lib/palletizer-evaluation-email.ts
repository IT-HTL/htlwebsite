import { CONFIG_RECOMMENDATIONS } from "@/data/palletizer-solution-content";
import { SITE_NAME, SITE_URL } from "@/lib/constants";
import type { InlineEmailAttachment } from "@/lib/email-inline-images";
import { loadLocalInlineImage } from "@/lib/email-inline-images";
import { assessPalletizerInput } from "@/lib/palletizer-provisional";

export type ConfiguratorEvaluationDetails = {
  productType: string;
  length: string;
  width: string;
  height: string;
  weightLb: string;
  orientation: string;
  cadence: string;
  palletSize: string;
  maxHeightMm: string;
  slipSheets: string;
  stations: string;
  pattern: string;
  space: string;
  infeedExisting: string;
};

export type PalletizerEvaluationEmailInput = {
  locale: "es" | "en";
  name: string;
  email: string;
  company: string;
  phone: string;
  phoneExtension: string;
  product: string;
  weight: string;
  dimensions: string;
  boxesPerMin: string;
  palletType: string;
  pattern: string;
  palletHeight: string;
  layout: string;
  pagePath: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  attachmentName: string | null;
  configurator: ConfiguratorEvaluationDetails | null;
};

const PRODUCT: Record<string, { es: string; en: string }> = {
  caja: { es: "Caja", en: "Case / box" },
  saco: { es: "Saco", en: "Bag" },
  cubeta: { es: "Cubeta", en: "Pail" },
  charola: { es: "Charola", en: "Tray" },
  otro: { es: "Otro", en: "Other" },
};

const PALLET: Record<string, { es: string; en: string }> = {
  "1200x1000": { es: "1200 × 1000 mm", en: "1200 × 1000 mm" },
  "1200x800": { es: "1200 × 800 mm", en: "1200 × 800 mm" },
  "48x40": { es: "48 × 40 in", en: "48 × 40 in" },
  otro: { es: "Otro", en: "Other" },
};

const PATTERN: Record<string, { es: string; en: string }> = {
  column: { es: "Columnar", en: "Column" },
  interlocked: { es: "Entrelazado", en: "Interlocked" },
  custom: { es: "Personalizado", en: "Custom" },
  unknown: { es: "Por definir", en: "To be defined" },
};

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function named(
  map: Record<string, { es: string; en: string }>,
  value: string,
  es: boolean,
): string {
  const hit = map[value];
  if (!hit) return value;
  return es ? hit.es : hit.en;
}

function withUnit(value: string, unit: string): string {
  if (!value) return "";
  if (/[a-z]/i.test(value)) return value;
  return `${value} ${unit}`;
}

function pageHref(pagePath: string): string {
  if (!pagePath) return "";
  if (/^https?:\/\//i.test(pagePath)) return pagePath;
  const path = pagePath.startsWith("/") ? pagePath : `/${pagePath}`;
  return `${SITE_URL}${path}`;
}

function row(label: string, value: string): string {
  if (!value) return "";
  return `<tr>
    <td class="text-body" width="38%" valign="top" style="padding:11px 14px;border-top:1px solid #e2e8f0;font-size:11px;font-weight:700;letter-spacing:0.04em;text-transform:uppercase;color:#64748b;">${esc(label)}</td>
    <td class="text-strong" valign="top" style="padding:11px 14px;border-top:1px solid #e2e8f0;font-size:14px;line-height:1.45;color:#0f172a;">${value}</td>
  </tr>`;
}

function section(title: string, rows: string): string {
  if (!rows.trim()) return "";
  return `<p style="margin:22px 0 8px;font-size:12px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;color:#e11d48;">${esc(title)}</p>
    <table width="100%" role="presentation" cellpadding="0" cellspacing="0" style="border:1px solid #e2e8f0;border-radius:8px;border-collapse:separate;border-spacing:0;overflow:hidden;">
      ${rows}
    </table>`;
}

function optionLabel(
  map: Record<string, readonly [string, string]>,
  value: string,
  es: boolean,
): string {
  const hit = map[value];
  return hit ? (es ? hit[0] : hit[1]) : value;
}

function finiteNumber(value: string): number | null {
  if (!value.trim()) return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function amount(n: number, digits: number, es: boolean): string {
  return n.toLocaleString(es ? "es-MX" : "en-US", {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits,
  });
}

const CFG_PRODUCT: Record<string, readonly [string, string]> = {
  caja: ["Caja de cartón estándar / corrugada", "Standard / corrugated carton"],
  saco: ["Saco / Bolsa", "Bag / sack"],
  charola: ["Charola termoformada", "Thermoformed tray"],
  paquete: ["Paquete termoencogible", "Shrink-wrapped pack"],
};
const CFG_ORIENTATION: Record<string, readonly [string, string]> = {
  short: ["Lado corto", "Short side"],
  long: ["Lado largo", "Long side"],
  variable: ["Variable / Rotada", "Variable / rotated"],
};
const CFG_PALLET: Record<string, readonly [string, string]> = {
  "48x40": ['48" × 40" (GMA)', '48" × 40" (GMA)'],
  "1200x1000": ["1200 × 1000 mm", "1200 × 1000 mm"],
  "1200x800": ["1200 × 800 mm", "1200 × 800 mm"],
  other: ["Otro / especial", "Other / custom"],
};
const CFG_SLIP: Record<string, readonly [string, string]> = {
  no: ["No", "No"],
  yes: ["Sí", "Yes"],
  tbd: ["Por definir", "TBD"],
};
const CFG_STATIONS: Record<string, readonly [string, string]> = {
  "1": ["Una posición", "One position"],
  "2": ["Dos posiciones", "Two positions"],
};
const CFG_PATTERN: Record<string, readonly [string, string]> = {
  column: ["Columnar / mismo acomodo", "Column / same layout"],
  interlock: ["Entrelazado", "Interlocked"],
  custom: ["Patrón personalizado", "Custom pattern"],
};
const CFG_SPACE: Record<string, readonly [string, string]> = {
  compact: ["Compacto (< 10 m²)", "Compact (< 10 m²)"],
  standard: ["Estándar (10–20 m²)", "Standard (10–20 m²)"],
  open: ["Amplio (> 20 m²)", "Open (> 20 m²)"],
};
const CFG_INFEED: Record<string, readonly [string, string]> = {
  yes: ["Sí, validar existente", "Yes, validate existing"],
  htl: ["Preferimos conveyor HTL", "Prefer HTL conveyor"],
  unsure: ["No estoy seguro", "Not sure yet"],
};

function configuratorRows(details: ConfiguratorEvaluationDetails, es: boolean): string {
  const dims = [details.length, details.width, details.height].filter(Boolean).join(" × ");
  return [
    row(es ? "Tipo de producto" : "Product type", esc(optionLabel(CFG_PRODUCT, details.productType, es))),
    row(es ? "Dimensiones" : "Dimensions", esc(dims ? `${dims} in` : "")),
    row(es ? "Peso por unidad" : "Unit weight", esc(details.weightLb ? `${details.weightLb} lb` : "")),
    row(es ? "Orientación de llegada" : "Infeed orientation", esc(optionLabel(CFG_ORIENTATION, details.orientation, es))),
    row(
      es ? "Cadencia objetivo" : "Target cadence",
      esc(details.cadence ? `${details.cadence} ${es ? "ciclos/min" : "cycles/min"}` : ""),
    ),
    row(es ? "Tamaño de pallet" : "Pallet size", esc(optionLabel(CFG_PALLET, details.palletSize, es))),
    row(es ? "Altura máxima de estiba" : "Max stack height", esc(details.maxHeightMm ? `${details.maxHeightMm} mm` : "")),
    row(es ? "Slip sheets o intercaladores" : "Slip sheets or tier sheets", esc(optionLabel(CFG_SLIP, details.slipSheets, es))),
    row(es ? "Posiciones de pallet" : "Pallet positions", esc(optionLabel(CFG_STATIONS, details.stations, es))),
    row(es ? "Patrón de apilado" : "Stacking pattern", esc(optionLabel(CFG_PATTERN, details.pattern, es))),
    row(es ? "Espacio disponible" : "Available space", esc(optionLabel(CFG_SPACE, details.space, es))),
    row(
      es ? "Conveyor de infeed" : "Infeed conveyor",
      esc(optionLabel(CFG_INFEED, details.infeedExisting, es)),
    ),
  ].join("");
}

function reviewRows(details: ConfiguratorEvaluationDetails, es: boolean): string {
  const assessment = assessPalletizerInput(
    {
      weightLb: finiteNumber(details.weightLb),
      cadence: finiteNumber(details.cadence),
      maxHeightMm: finiteNumber(details.maxHeightMm),
    },
    CONFIG_RECOMMENDATIONS,
  );
  const notes: Record<string, string> = {
    payload: es
      ? `Peso: ${amount(assessment.weightKg ?? 0, 1, es)} kg supera la capacidad nominal publicada (${amount(assessment.maxPayloadKg, 0, es)} kg).`
      : `Weight: ${amount(assessment.weightKg ?? 0, 1, es)} kg exceeds the published nominal capacity (${amount(assessment.maxPayloadKg, 0, es)} kg).`,
    cadence: es
      ? `Cadencia: ${amount(assessment.cadence ?? 0, 0, es)} ciclos/min supera la cadencia nominal publicada (${amount(assessment.maxCyclesMin, 0, es)} ciclos/min).`
      : `Cadence: ${amount(assessment.cadence ?? 0, 0, es)} cycles/min exceeds the published nominal cadence (${amount(assessment.maxCyclesMin, 0, es)} cycles/min).`,
    height: es
      ? `Altura: ${amount(assessment.heightMm ?? 0, 0, es)} mm supera la altura nominal publicada (${amount(assessment.maxHeightMm, 0, es)} mm).`
      : `Height: ${amount(assessment.heightMm ?? 0, 0, es)} mm exceeds the published nominal height (${amount(assessment.maxHeightMm, 0, es)} mm).`,
  };
  const result = assessment.limiting.length
    ? assessment.limiting.map((item) => notes[item]).join(" ")
    : es
      ? "Los datos quedan dentro de las capacidades nominales publicadas. La selección del modelo sigue en revisión de Ingeniería."
      : "The data stays within the published nominal capacities. Model selection still requires Engineering review.";
  const maxima = `${amount(assessment.maxPayloadKg, 0, es)} kg · ${amount(assessment.maxCyclesMin, 0, es)} ${es ? "ciclos/min" : "cycles/min"} · ${amount(assessment.maxHeightMm, 0, es)} mm`;
  return [
    row(es ? "Peso" : "Weight", assessment.weightKg != null ? esc(`${amount(assessment.weightKg, 1, es)} kg`) : ""),
    row(
      es ? "Cadencia" : "Cadence",
      assessment.cadence != null ? esc(`${amount(assessment.cadence, 0, es)} ${es ? "ciclos/min" : "cycles/min"}`) : "",
    ),
    row(es ? "Altura" : "Height", assessment.heightMm != null ? esc(`${amount(assessment.heightMm, 0, es)} mm`) : ""),
    row(es ? "Resultado" : "Result", esc(result)),
    row(es ? "Máximos nominales publicados" : "Published nominal maxima", esc(maxima)),
  ].join("");
}

export async function buildPalletizerEvaluationEmail(
  input: PalletizerEvaluationEmailInput,
): Promise<{ subject: string; html: string; attachments: InlineEmailAttachment[] }> {
  const es = input.locale !== "en";
  const attachments: InlineEmailAttachment[] = [];
  const logo = await loadLocalInlineImage("brand/email/htl-mark-transparent.png", "htl-logo");
  if (logo) attachments.push(logo);
  const logoHtml = logo
    ? `<img src="cid:htl-logo" width="220" height="234" alt="HTL Electronics" style="display:block;margin:0 auto;width:220px;max-width:72%;height:auto;border:0;" />`
    : `<span style="font-weight:800;color:#e11d48;font-size:22px;">HTL Electronics</span>`;

  const subject = es
    ? `${SITE_NAME} · Evaluación técnica de paletizado — ${input.name}`
    : `${SITE_NAME} · Palletizer technical evaluation — ${input.name}`;

  const href = pageHref(input.pagePath);
  const pageValue = href
    ? `<a href="${esc(href)}" style="color:#e11d48;text-decoration:none;">${esc(input.pagePath || href)}</a>`
    : "";
  const emailValue = `<a class="link-strong" href="mailto:${esc(input.email)}" style="color:#0f172a;text-decoration:none;">${esc(input.email)}</a>`;
  const phoneValue = input.phone
    ? `<a class="link-strong" href="tel:${esc(input.phone.replace(/[^\d+]/g, ""))}" style="color:#0f172a;text-decoration:none;">${esc(input.phone)}</a>`
    : "";

  const contact = [
    row(es ? "Nombre" : "Name", esc(input.name)),
    row(es ? "Correo" : "Email", emailValue),
    row(es ? "Empresa" : "Company", esc(input.company)),
    row(es ? "Teléfono" : "Phone", phoneValue),
    row(es ? "Extensión" : "Extension", esc(input.phoneExtension)),
  ].join("");

  const application = input.configurator
    ? configuratorRows(input.configurator, es)
    : [
        row(es ? "Producto" : "Product", esc(named(PRODUCT, input.product, es))),
        row(es ? "Peso por unidad" : "Unit weight", esc(withUnit(input.weight, "kg"))),
        row(es ? "Dimensiones" : "Dimensions", esc(input.dimensions)),
        row(es ? "Cadencia" : "Cadence", esc(withUnit(input.boxesPerMin, es ? "cajas/min" : "boxes/min"))),
        row(es ? "Tipo de pallet" : "Pallet type", esc(named(PALLET, input.palletType, es))),
        row(es ? "Patrón de estiba" : "Stacking pattern", esc(named(PATTERN, input.pattern, es))),
        row(es ? "Altura de pallet" : "Pallet height", esc(withUnit(input.palletHeight, "mm"))),
        row(es ? "Layout" : "Layout", esc(input.layout)),
      ].join("");
  const review = input.configurator ? reviewRows(input.configurator, es) : "";
  const lead = input.configurator
    ? es
      ? "Un visitante completó el configurador de paletizado y dejó sus datos de contacto para revisión de Ingeniería. Responder a este correo escribe directamente al solicitante."
      : "A visitor completed the palletizer configurator and left contact details for Engineering review. Replying to this message writes directly to the requester."
    : es
      ? "Un visitante envió los datos de su línea para revisión de Ingeniería. Responder a este correo escribe directamente al solicitante."
      : "A visitor sent line data for Engineering review. Replying to this message writes directly to the requester.";

  const origin = [
    row(
      es ? "Origen de la solicitud" : "Request origin",
      esc(
        input.configurator
          ? es
            ? "Configurador"
            : "Configurator"
          : es
            ? "Formulario de la página"
            : "Page form",
      ),
    ),
    row(es ? "Idioma de la solicitud" : "Request language", es ? "Español" : "English"),
    row(es ? "Página" : "Page", pageValue),
    row("utm_source", esc(input.utmSource)),
    row("utm_medium", esc(input.utmMedium)),
    row("utm_campaign", esc(input.utmCampaign)),
    row("utm_content", esc(input.utmContent)),
    row(
      es ? "Archivo adjunto" : "Attachment",
      esc(input.attachmentName || (es ? "Sin archivo" : "No file")),
    ),
  ].join("");

  const html = `<!DOCTYPE html>
<html lang="${es ? "es" : "en"}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light dark" />
  <title>${esc(subject)}</title>
  <style>
    :root { color-scheme: light dark; }
    @media (prefers-color-scheme: dark) {
      .email-bg { background-color: #0b1220 !important; }
      .email-card { background-color: #111827 !important; border-color: #334155 !important; }
      .email-hero { background-color: #111827 !important; }
      .email-section { background-color: #0f172a !important; }
      .text-title { color: #f8fafc !important; }
      .text-body { color: #cbd5e1 !important; }
      .text-strong { color: #f1f5f9 !important; }
      .link-strong { color: #f1f5f9 !important; }
    }
  </style>
</head>
<body class="email-bg" style="margin:0;padding:0;background:#f4f4f6;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" bgcolor="#f4f4f6" class="email-bg" role="presentation" style="background:#f4f4f6;">
    <tr><td align="center" style="padding:30px 10px;">
      <table width="100%" class="email-card" bgcolor="#ffffff" role="presentation" style="max-width:640px;background:#ffffff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
        <tr><td height="6" bgcolor="#e11d48" style="background:#e11d48;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr>
          <td class="email-hero" bgcolor="#ffffff" align="center" style="padding:32px 32px 8px;background:#ffffff;">
            ${logoHtml}
          </td>
        </tr>
        <tr>
          <td class="email-hero" bgcolor="#ffffff" align="center" style="padding:8px 32px 8px;background:#ffffff;">
            <div style="font-size:12px;font-weight:700;color:#e11d48;letter-spacing:1px;text-transform:uppercase;">
              ${es ? "Solicitud recibida" : "Request received"}
            </div>
            <h1 class="text-title" style="margin:8px 0 0;font-size:24px;font-weight:800;color:#0f172a;line-height:1.25;">
              ${es ? "Evaluación técnica de paletizado" : "Palletizer technical evaluation"}
            </h1>
          </td>
        </tr>
        <tr>
          <td class="email-section" bgcolor="#ffffff" style="padding:8px 32px 28px;background:#ffffff;">
            <p class="text-body" style="margin:0 0 4px;font-size:14px;line-height:1.6;color:#334155;">
              ${lead}
            </p>
            ${section(es ? "Contacto" : "Contact", contact)}
            ${section(es ? "Aplicación" : "Application", application)}
            ${section(es ? "Revisión" : "Review", review)}
            ${section(es ? "Origen" : "Source", origin)}
          </td>
        </tr>
        <tr>
          <td bgcolor="#0f172a" style="background:#0f172a;padding:22px 32px;text-align:center;">
            <p style="margin:0;font-size:11px;color:#94a3b8;">&copy; 2026 HTL Electronics · <a href="${esc(SITE_URL)}" style="color:#cbd5e1;text-decoration:none;">www.htlelectronics.com</a></p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

  return { subject, html, attachments };
}
