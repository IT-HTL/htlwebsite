/**
 * MFA TOTP fresco obligatorio para escritura de blog vía sesión staff.
 * Cookie legacy / API key no requieren MFA.
 */

import { NextResponse } from "next/server";

import { isStaffBlogWriter } from "@/lib/blog-api-auth";
import { verifyStaffMfaTotp } from "@/lib/staff-mfa";
import { createClient } from "@/lib/supabase/server";

export type BlogWritePayloadResult =
  | { ok: true; payload: Record<string, unknown> }
  | { ok: false; response: NextResponse };

export function stripMfaCodeFromBody(body: unknown): {
  payload: Record<string, unknown>;
  code?: string;
} {
  if (!body || typeof body !== "object") {
    return { payload: {} };
  }
  const raw = { ...(body as Record<string, unknown>) };
  const code = typeof raw.code === "string" ? raw.code : undefined;
  delete raw.code;
  return { payload: raw, code };
}

export async function requireStaffMfaForBlogWrite(
  body: unknown,
): Promise<BlogWritePayloadResult> {
  const { payload, code } = stripMfaCodeFromBody(body);
  const isStaff = await isStaffBlogWriter();
  if (!isStaff) {
    return { ok: true, payload };
  }

  const supabase = await createClient();
  if (!supabase) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: "supabase_not_configured" },
        { status: 503 },
      ),
    };
  }

  const mfa = await verifyStaffMfaTotp(supabase, code ?? "");
  if (!mfa.ok) {
    return {
      ok: false,
      response: NextResponse.json(
        { ok: false, error: mfa.error },
        { status: mfa.status },
      ),
    };
  }

  return { ok: true, payload };
}
