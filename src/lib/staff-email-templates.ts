/**
 * Plantillas HTML de correo para la consola admin (sin transformar el HTML).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

import type {
  DeliveryEvent,
  EmailDeliveryStatus,
} from "@/lib/staff-email-delivery";

export const STAFF_EMAIL_TEMPLATE_MAX_BYTES = 1_500_000;

export type StaffEmailTemplate = {
  id: string;
  name: string;
  subject: string;
  html_content: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type StaffEmailTemplateSend = {
  id: string;
  template_id: string;
  user_id: string | null;
  recipient_type: "registered" | "external";
  batch_id: string | null;
  recipient_email: string;
  subject: string;
  sent_by: string | null;
  resend_id: string | null;
  created_at: string;
  delivery_status: EmailDeliveryStatus | null;
  last_event: string | null;
  delivery_status_at: string | null;
  last_event_at: string | null;
  failure_reason: string | null;
  delivery_checked_at: string | null;
  events: DeliveryEvent[] | null;
  open_count: number | null;
  click_count: number | null;
  first_opened_at: string | null;
  open_token: string | null;
};

export type CreateStaffEmailTemplateInput = {
  name: string;
  subject: string;
  html_content: string;
};

/** Extrae <title> del HTML como sugerencia de asunto (no modifica el HTML). */
export function suggestSubjectFromHtml(html: string): string {
  const match = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return match?.[1]?.replace(/\s+/g, " ").trim() ?? "";
}

export async function listStaffEmailTemplates(
  supabase: SupabaseClient,
): Promise<StaffEmailTemplate[]> {
  const { data, error } = await supabase
    .from("staff_email_templates")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as StaffEmailTemplate[];
}

export async function getStaffEmailTemplate(
  supabase: SupabaseClient,
  id: string,
): Promise<StaffEmailTemplate | null> {
  const { data, error } = await supabase
    .from("staff_email_templates")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return data as StaffEmailTemplate | null;
}

export async function createStaffEmailTemplate(
  supabase: SupabaseClient,
  input: CreateStaffEmailTemplateInput,
  createdBy: string,
): Promise<StaffEmailTemplate> {
  const { data, error } = await supabase
    .from("staff_email_templates")
    .insert({
      name: input.name.trim(),
      subject: input.subject.trim(),
      html_content: input.html_content,
      created_by: createdBy,
    })
    .select("*")
    .single();
  if (error) throw error;
  return data as StaffEmailTemplate;
}

export async function updateStaffEmailTemplateMeta(
  supabase: SupabaseClient,
  id: string,
  input: { name?: string; subject?: string },
): Promise<void> {
  const patch: Record<string, string> = {};
  if (input.name !== undefined) patch.name = input.name.trim();
  if (input.subject !== undefined) patch.subject = input.subject.trim();
  const { error } = await supabase
    .from("staff_email_templates")
    .update(patch)
    .eq("id", id);
  if (error) throw error;
}

export async function deleteStaffEmailTemplate(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase
    .from("staff_email_templates")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export async function listStaffEmailTemplateSends(
  supabase: SupabaseClient,
  templateId: string,
  limit = 100,
): Promise<StaffEmailTemplateSend[]> {
  const { data, error } = await supabase
    .from("staff_email_template_sends")
    .select("*")
    .eq("template_id", templateId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []) as StaffEmailTemplateSend[];
}

export type StaffEmailSendWithTemplate = StaffEmailTemplateSend & {
  template_name: string | null;
};

export async function deleteStaffEmailTemplateSend(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase
    .from("staff_email_template_sends")
    .delete()
    .eq("id", id);
  if (error) throw error;
}

export async function listStaffEmailSendsByBatch(
  supabase: SupabaseClient,
  batchId: string,
): Promise<StaffEmailTemplateSend[]> {
  const { data, error } = await supabase
    .from("staff_email_template_sends")
    .select("*")
    .eq("batch_id", batchId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as StaffEmailTemplateSend[];
}

export async function listStaffEmailSendsForUser(
  supabase: SupabaseClient,
  userId: string,
  limit = 40,
): Promise<StaffEmailSendWithTemplate[]> {
  const { data, error } = await supabase
    .from("staff_email_template_sends")
    .select("*, staff_email_templates(name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw error;
  return (data ?? []).map((row) => {
    const rec = row as StaffEmailTemplateSend & {
      staff_email_templates?: { name?: string } | { name?: string }[] | null;
    };
    const joined = rec.staff_email_templates;
    const template_name = Array.isArray(joined)
      ? (joined[0]?.name ?? null)
      : (joined?.name ?? null);
    return { ...rec, template_name };
  });
}
