import { NextResponse } from "next/server";

import { getCommerceService } from "@/lib/commerce-quotes";
import { logStaffActivity } from "@/lib/staff-activity";
import { verifyStaffMfaTotpStepUp } from "@/lib/staff-mfa";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type PaymentSettings = {
  clabe: string;
  bankName: string;
  accountHolder: string;
  referenceHint: string;
};

function mapRow(row: {
  clabe: string | null;
  bank_name: string | null;
  account_holder: string | null;
  reference_hint: string | null;
}): PaymentSettings {
  return {
    clabe: row.clabe || "XXXXXXXXXXXXXXXXXX",
    bankName: row.bank_name || "",
    accountHolder: row.account_holder || "",
    referenceHint: row.reference_hint || "",
  };
}

const EDIT_PURPOSE = "payment_settings_edit";
const EDIT_WINDOW_MS = 10 * 60 * 1000;

function normalizeClabe(raw: string): string | null {
  const compact = raw.replace(/\s+/g, "").toUpperCase();
  if (/^X{18}$/.test(compact) || /^\d{18}$/.test(compact)) return compact;
  return null;
}

export async function GET() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;
  const db = getCommerceService();
  if (!db) return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  const { data } = await db
    .from("commerce_payment_settings")
    .select("clabe, bank_name, account_holder, reference_hint")
    .eq("id", 1)
    .maybeSingle();
  return NextResponse.json({
    ok: true,
    settings: mapRow(
      data ?? {
        clabe: "XXXXXXXXXXXXXXXXXX",
        bank_name: "",
        account_holder: "",
        reference_hint: "",
      },
    ),
  });
}

export async function POST(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const auth = await requireStaffSession(supabase, { admin: true });
  if (!auth.ok) return auth.response;
  let body: { mfaCode?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const mfa = await verifyStaffMfaTotpStepUp(supabase, {
    userId: auth.user.id,
    purpose: EDIT_PURPOSE,
    code: typeof body.mfaCode === "string" ? body.mfaCode : "",
  });
  if (!mfa.ok) {
    return NextResponse.json({ ok: false, error: mfa.error }, { status: mfa.status });
  }
  return NextResponse.json({ ok: true });
}

export async function PATCH(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const auth = await requireStaffSession(supabase, { admin: true });
  if (!auth.ok) return auth.response;
  let body: Partial<PaymentSettings>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const clabe = normalizeClabe(String(body.clabe ?? ""));
  const bankName = String(body.bankName ?? "").trim().slice(0, 80);
  const accountHolder = String(body.accountHolder ?? "").trim().slice(0, 120);
  const referenceHint = String(body.referenceHint ?? "").trim().slice(0, 160);
  if (!clabe) {
    return NextResponse.json({ ok: false, error: "invalid_clabe" }, { status: 400 });
  }
  const db = getCommerceService();
  if (!db) return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  const since = new Date(Date.now() - EDIT_WINDOW_MS).toISOString();
  const { data: unlock } = await db
    .from("staff_mfa_stepup_receipts")
    .select("id")
    .eq("user_id", auth.user.id)
    .eq("purpose", EDIT_PURPOSE)
    .gte("created_at", since)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!unlock?.id) {
    return NextResponse.json({ ok: false, error: "mfa_required" }, { status: 401 });
  }
  const { error } = await db.from("commerce_payment_settings").upsert({
    id: 1,
    clabe,
    bank_name: bankName,
    account_holder: accountHolder,
    reference_hint: referenceHint,
  });
  if (error) {
    console.error("[payment settings]", error);
    return NextResponse.json({ ok: false, error: "save_failed" }, { status: 500 });
  }
  await db
    .from("staff_mfa_stepup_receipts")
    .delete()
    .eq("user_id", auth.user.id)
    .eq("purpose", EDIT_PURPOSE);
  await logStaffActivity({
    actorId: auth.user.id,
    actionType: "payment_settings_updated",
    entityType: "commerce_payment_settings",
    entityId: "1",
    summary: "Datos de transferencia actualizados",
    meta: { clabeReady: /^\d{18}$/.test(clabe) },
  });
  return NextResponse.json({
    ok: true,
    settings: { clabe, bankName, accountHolder, referenceHint },
  });
}
