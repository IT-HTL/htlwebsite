import { NextResponse } from "next/server";

import {
  listQuoteInboxEmails,
  parseInboxEmails,
  replaceQuoteInboxEmails,
} from "@/lib/commerce-quotes";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;
  const emails = await listQuoteInboxEmails();
  return NextResponse.json({ ok: true, emails });
}

export async function PUT(request: Request) {
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;
  let body: { emails?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const emails = parseInboxEmails(body.emails);
  if (!emails) {
    return NextResponse.json({ ok: false, error: "invalid_emails" }, { status: 400 });
  }
  const saved = await replaceQuoteInboxEmails(emails, auth.user.id);
  if (!saved.ok) {
    return NextResponse.json({ ok: false, error: saved.error }, { status: 503 });
  }
  return NextResponse.json({ ok: true, emails });
}
