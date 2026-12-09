/**
 * Envío de correo Resend (patrón compartido welcome / security / cotizaciones).
 */

import type { InlineEmailAttachment } from "@/lib/email-inline-images";

export async function sendResendEmail(opts: {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
  /** Imágenes embebidas (cid:…) para Outlook escritorio. */
  attachments?: InlineEmailAttachment[];
  /** Archivos descargables, por ejemplo la orden de compra en PDF. */
  files?: Array<{ filename: string; content: string; contentType?: string }>;
}): Promise<
  | { sent: true; id?: string }
  | { sent: false; reason: "missing_resend_key" | "no_recipients" }
> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { sent: false, reason: "missing_resend_key" };
  }
  const to = (Array.isArray(opts.to) ? opts.to : [opts.to])
    .map((e) => e.trim())
    .filter((e) => e.includes("@"));
  if (to.length === 0) {
    return { sent: false, reason: "no_recipients" };
  }
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    "HTL Electronics <noreply@htlelectronics.com>";
  const attachments = [
    ...(opts.attachments?.map((a) => ({
      filename: a.filename,
      content: a.content,
      content_id: a.contentId,
      ...(a.contentType ? { content_type: a.contentType } : {}),
    })) ?? []),
    ...(opts.files?.map((file) => ({
      filename: file.filename,
      content: file.content,
      ...(file.contentType ? { content_type: file.contentType } : {}),
    })) ?? []),
  ];
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject: opts.subject,
      html: opts.html,
      ...(opts.replyTo ? { reply_to: opts.replyTo } : {}),
      ...(attachments.length ? { attachments } : {}),
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Resend error ${res.status}: ${body}`);
  }
  let id: string | undefined;
  try {
    const json = (await res.json()) as { id?: string };
    id = json.id;
  } catch {
    /* ignore */
  }
  return { sent: true, id };
}

export type ResendEmailLookup =
  | { ok: true; id: string; lastEvent: string }
  | { ok: false; reason: "missing_resend_key" | "not_found" | "resend_error" };

/** Consulta last_event de un correo ya enviado (GET /emails/{id}). */
export async function getResendEmail(id: string): Promise<ResendEmailLookup> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, reason: "missing_resend_key" };
  }
  const res = await fetch(
    `https://api.resend.com/emails/${encodeURIComponent(id)}`,
    {
      method: "GET",
      headers: { Authorization: `Bearer ${apiKey}` },
    },
  );
  if (res.status === 404) {
    return { ok: false, reason: "not_found" };
  }
  if (!res.ok) {
    return { ok: false, reason: "resend_error" };
  }
  const json = (await res.json().catch(() => ({}))) as {
    id?: string;
    last_event?: string;
  };
  const lastEvent =
    typeof json.last_event === "string" ? json.last_event.trim() : "";
  if (!lastEvent) {
    return { ok: false, reason: "resend_error" };
  }
  return { ok: true, id: json.id ?? id, lastEvent };
}
