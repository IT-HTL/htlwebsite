/**
 * Mensajería externa: parseo de listas y cupo diario (50/día).
 */

import type { SupabaseClient } from "@supabase/supabase-js";

export const EXTERNAL_EMAIL_DAILY_LIMIT = 50;
export const EXTERNAL_EMAIL_BATCH_MAX = 50;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/i;

export function startOfUtcDay(date = new Date()): string {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

export function parseExternalEmailList(raw: string): {
  valid: string[];
  invalid: string[];
  duplicateCount: number;
} {
  const seen = new Set<string>();
  const valid: string[] = [];
  const invalid: string[] = [];
  let duplicateCount = 0;

  const lines = raw.split(/\r?\n/);
  for (const line of lines) {
    const cells = line.split(/[\t,;]+/);
    for (const cell of cells) {
      const trimmed = cell.trim();
      if (!trimmed) continue;
      const email = trimmed.toLowerCase();
      if (!EMAIL_RE.test(email)) {
        invalid.push(trimmed.slice(0, 120));
        continue;
      }
      if (seen.has(email)) {
        duplicateCount += 1;
        continue;
      }
      seen.add(email);
      valid.push(email);
    }
  }

  return { valid, invalid, duplicateCount };
}

export async function countExternalSendsToday(
  supabase: SupabaseClient,
  sentBy: string,
): Promise<number> {
  const { count, error } = await supabase
    .from("staff_email_template_sends")
    .select("*", { count: "exact", head: true })
    .eq("sent_by", sentBy)
    .eq("recipient_type", "external")
    .gte("created_at", startOfUtcDay());

  if (error) throw error;
  return count ?? 0;
}

export async function getExternalEmailQuota(
  supabase: SupabaseClient,
  sentBy: string,
): Promise<{ used: number; limit: number; remaining: number }> {
  const used = await countExternalSendsToday(supabase, sentBy);
  const limit = EXTERNAL_EMAIL_DAILY_LIMIT;
  return {
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}
