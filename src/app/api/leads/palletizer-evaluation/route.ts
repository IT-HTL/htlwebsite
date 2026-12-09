/**
 * POST /api/leads/palletizer-evaluation
 * Lead técnico de paletizado → admin HTL vía Resend (adjunto opcional).
 */

import { NextResponse } from "next/server";

import { clientIpFromRequest, rateLimit } from "@/lib/api-rate-limit";
import { tooManyRequests } from "@/lib/api-request";
import { buildPalletizerEvaluationEmail, type ConfiguratorEvaluationDetails, type PalletizerEvaluationEmailInput } from "@/lib/palletizer-evaluation-email";
import { sendResendEmail } from "@/lib/resend-mail";

/** Destino de prueba. Las cotizaciones siguen en su lista habitual. */
const PALLETIZER_EVALUATION_TO = ["fsanchez@htlelec.com"] as const;

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMIT = 8;
const WINDOW_MS = 15 * 60 * 1000;
const MAX_FILE_BYTES = 8 * 1024 * 1024;
const ALLOWED_EXT = new Set([
  "pdf",
  "dwg",
  "jpg",
  "jpeg",
  "png",
]);

function str(v: FormDataEntryValue | null, max = 500): string {
  if (typeof v !== "string") return "";
  return v.trim().slice(0, max);
}

function isEmail(v: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) && v.length < 180;
}

function text(value: unknown, max = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

const CONFIGURATOR_KEYS = [
  "productType",
  "length",
  "width",
  "height",
  "weightLb",
  "orientation",
  "cadence",
  "palletSize",
  "maxHeightMm",
  "slipSheets",
  "stations",
  "pattern",
  "space",
  "infeedExisting",
] as const;

function configuratorFrom(value: unknown): ConfiguratorEvaluationDetails | null {
  if (!value || typeof value !== "object") return null;
  const source = value as Record<string, unknown>;
  const details = {} as ConfiguratorEvaluationDetails;
  for (const key of CONFIGURATOR_KEYS) details[key] = text(source[key], 80);
  return details;
}

async function deliver(
  input: PalletizerEvaluationEmailInput,
  files: Array<{ filename: string; content: string; contentType?: string }>,
  summary: string,
  payload: Record<string, unknown>,
) {
  const { subject, html, attachments } = await buildPalletizerEvaluationEmail(input);
  try {
    const result = await sendResendEmail({
      to: [...PALLETIZER_EVALUATION_TO],
      subject,
      html,
      replyTo: input.email,
      attachments: attachments.length ? attachments : undefined,
      files: files.length ? files : undefined,
    });
    if (!result.sent) {
      return NextResponse.json(
        { error: result.reason },
        { status: result.reason === "missing_resend_key" ? 503 : 500 },
      );
    }

    const { insertStaffLead } = await import("@/lib/staff-leads");
    const { logStaffActivity } = await import("@/lib/staff-activity");
    const leadResult = await insertStaffLead({
      source: "palletizer",
      customer_name: input.name,
      customer_email: input.email,
      customer_phone: input.phone || null,
      company: input.company || null,
      subject,
      summary: summary.slice(0, 500),
      resend_message_id: result.id ?? null,
      payload,
    });
    if (leadResult.ok) {
      await logStaffActivity({
        actionType: "lead_received",
        entityType: "staff_lead",
        entityId: leadResult.id,
        summary: subject,
        meta: { source: "palletizer", customer_email: input.email },
      });
    }

    return NextResponse.json({ ok: true, id: result.id });
  } catch (err) {
    console.error("[palletizer-evaluation]", err);
    return NextResponse.json({ error: "send_failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const ip = clientIpFromRequest(request);
  const limited = rateLimit(`palletizer-eval:${ip}`, LIMIT, WINDOW_MS);
  if (!limited.ok) {
    return tooManyRequests(limited.retryAfterSec);
  }

  const contentType = request.headers.get("content-type") ?? "";
  if (contentType.includes("application/json")) {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "invalid_form" }, { status: 400 });
    }
    const record = body && typeof body === "object" ? (body as Record<string, unknown>) : {};
    const locale = text(record.locale, 8) === "en" ? "en" : "es";
    const name = text(record.name, 120);
    const email = text(record.email, 180).toLowerCase();
    const phone = text(record.phone, 40);
    const phoneExtension = text(record.phoneExtension, 8).replace(/\D/g, "");
    const configurator = configuratorFrom(record.configurator);
    const pagePath = text(record.pagePath, 200);
    const utmSource = text(record.utm_source, 80);
    const utmMedium = text(record.utm_medium, 80);
    const utmCampaign = text(record.utm_campaign, 80);
    const utmContent = text(record.utm_content, 80);
    const phoneDigits = phone.replace(/\D/g, "");
    if (!name || !isEmail(email) || phoneDigits.length < 7 || !configurator) {
      return NextResponse.json({ error: "validation" }, { status: 400 });
    }
    if (phoneExtension && !/^\d{1,8}$/.test(phoneExtension)) {
      return NextResponse.json({ error: "validation" }, { status: 400 });
    }
    return deliver(
      {
        locale,
        name,
        email,
        company: "",
        phone,
        phoneExtension,
        product: "",
        weight: "",
        dimensions: "",
        boxesPerMin: "",
        palletType: "",
        pattern: "",
        palletHeight: "",
        layout: "",
        pagePath,
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        attachmentName: null,
        configurator,
      },
      [],
      [configurator.productType, `${configurator.weightLb} lb`, configurator.cadence, configurator.maxHeightMm]
        .filter(Boolean)
        .join(" · "),
      {
        source: "configurator",
        locale,
        phoneExtension,
        pagePath,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
        utm_content: utmContent,
        configurator,
      },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "invalid_form" }, { status: 400 });
  }

  const locale = str(form.get("locale"), 8) === "en" ? "en" : "es";
  const name = str(form.get("name"), 120);
  const email = str(form.get("email"), 180).toLowerCase();
  const company = str(form.get("company"), 160);
  const phone = str(form.get("phone"), 40);
  const product = str(form.get("product"), 80);
  const weight = str(form.get("weight"), 40);
  const dimensions = str(form.get("dimensions"), 80);
  const boxesPerMin = str(form.get("boxesPerMin"), 40);
  const palletType = str(form.get("palletType"), 80);
  const pattern = str(form.get("pattern"), 80);
  const palletHeight = str(form.get("palletHeight"), 40);
  const layout = str(form.get("layout"), 800);
  const pagePath = str(form.get("pagePath"), 200);
  const utm_source = str(form.get("utm_source"), 80);
  const utm_medium = str(form.get("utm_medium"), 80);
  const utm_campaign = str(form.get("utm_campaign"), 80);
  const utm_content = str(form.get("utm_content"), 80);

  if (!name || !isEmail(email)) {
    return NextResponse.json({ error: "validation" }, { status: 400 });
  }

  const files: Array<{ filename: string; content: string; contentType?: string }> = [];
  const file = form.get("file");
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json({ error: "file_too_large" }, { status: 400 });
    }
    const fname = file.name || "attachment";
    const ext = fname.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_EXT.has(ext)) {
      return NextResponse.json({ error: "file_type" }, { status: 400 });
    }
    const buf = Buffer.from(await file.arrayBuffer());
    const contentType =
      file.type ||
      (ext === "pdf"
        ? "application/pdf"
        : ext === "png"
          ? "image/png"
          : ext === "dwg"
            ? "application/acad"
            : "image/jpeg");
    files.push({
      filename: fname.slice(0, 180),
      content: buf.toString("base64"),
      contentType,
    });
  }

  return deliver(
    {
      locale,
      name,
      email,
      company,
      phone,
      phoneExtension: "",
      product,
      weight,
      dimensions,
      boxesPerMin,
      palletType,
      pattern,
      palletHeight,
      layout,
      pagePath,
      utmSource: utm_source,
      utmMedium: utm_medium,
      utmCampaign: utm_campaign,
      utmContent: utm_content,
      attachmentName: files[0]?.filename ?? null,
      configurator: null,
    },
    files,
    [product, weight, dimensions].filter(Boolean).join(" · "),
    {
      source: "landing",
      locale,
      product,
      weight,
      dimensions,
      boxesPerMin,
      palletType,
      pattern,
      palletHeight,
      layout,
      pagePath,
      utm_source,
      utm_medium,
      utm_campaign,
      utm_content,
      attachment: files[0]?.filename ?? null,
    },
  );
}
