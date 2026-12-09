/**
 * MFA TOTP para staff, con step-up anti-reuso (un código = una operación).
 */

import "server-only";

import { createHash } from "crypto";
import type { SupabaseClient } from "@supabase/supabase-js";

import {
  latestMfaTimestampMs,
  type AmrLike,
} from "@/lib/staff-session-policy";
import { createServiceClient } from "@/lib/supabase/service-client";

export type StaffMfaVerifyResult =
  | { ok: true }
  | { ok: false; error: string; status: number };

/** Ventana máxima tras el verify para considerar el MFA “fresco” en step-up. */
export const STAFF_MFA_STEPUP_MAX_AGE_MS = 90 * 1000;

/** Los recibos de código caducan; no bloquear códigos legítimos del futuro lejano. */
const RECEIPT_TTL_MS = 2 * 60 * 1000;

function normalizeTotp(code: string): string {
  return code.trim().replace(/\s+/g, "");
}

function hashTotpCode(userId: string, purpose: string, code: string): string {
  return createHash("sha256")
    .update(`htl-mfa-stepup:v1:${userId}:${purpose}:${code}`)
    .digest("hex");
}

async function claimStepUpCode(opts: {
  userId: string;
  purpose: string;
  codeHash: string;
}): Promise<"claimed" | "reused" | "unavailable"> {
  const admin = createServiceClient();
  if (!admin) return "unavailable";

  // Limpieza ligera de recibos viejos (best-effort)
  const cutoff = new Date(Date.now() - RECEIPT_TTL_MS * 3).toISOString();
  void Promise.resolve(
    admin.from("staff_mfa_stepup_receipts").delete().lt("created_at", cutoff),
  ).catch(() => undefined);

  const { error } = await admin.from("staff_mfa_stepup_receipts").insert({
    user_id: opts.userId,
    purpose: opts.purpose,
    code_hash: opts.codeHash,
  });

  if (!error) return "claimed";
  if (error.code === "23505") return "reused"; // unique_violation
  console.error("[staff-mfa] claim failed", error.message);
  return "unavailable";
}

async function releaseStepUpClaim(opts: {
  userId: string;
  purpose: string;
  codeHash: string;
}): Promise<void> {
  const admin = createServiceClient();
  if (!admin) return;
  await admin
    .from("staff_mfa_stepup_receipts")
    .delete()
    .eq("user_id", opts.userId)
    .eq("purpose", opts.purpose)
    .eq("code_hash", opts.codeHash);
}

async function readAmrTimestamp(
  supabase: SupabaseClient,
): Promise<number | null> {
  const { data, error } =
    await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error || !data) return null;
  return latestMfaTimestampMs(
    data.currentAuthenticationMethods as AmrLike[] | null | undefined,
  );
}

/** Verifica TOTP fresco (operaciones que no requieren anti-reuso estricto). */
export async function verifyStaffMfaTotp(
  supabase: SupabaseClient,
  code: string,
): Promise<StaffMfaVerifyResult> {
  const normalized = normalizeTotp(code);
  if (!/^\d{6}$/.test(normalized)) {
    return { ok: false, error: "mfa_code_required", status: 400 };
  }

  const factors = await supabase.auth.mfa.listFactors();
  if (factors.error) {
    return { ok: false, error: factors.error.message, status: 400 };
  }

  const totp = factors.data.totp.find((f) => f.status === "verified");
  if (!totp) {
    return { ok: false, error: "mfa_not_enrolled", status: 403 };
  }

  const verified = await supabase.auth.mfa.challengeAndVerify({
    factorId: totp.id,
    code: normalized,
  });
  if (verified.error || !verified.data) {
    return { ok: false, error: "mfa_invalid", status: 401 };
  }

  return { ok: true };
}

/**
 * Step-up MFA: el código solo puede usarse una vez por propósito
 * (p. ej. descarga de constancia). Exige AMR fresco tras el verify.
 */
export async function verifyStaffMfaTotpStepUp(
  supabase: SupabaseClient,
  opts: { userId: string; purpose: string; code: string },
): Promise<StaffMfaVerifyResult> {
  const normalized = normalizeTotp(opts.code);
  if (!/^\d{6}$/.test(normalized)) {
    return { ok: false, error: "mfa_code_required", status: 400 };
  }

  const purpose = opts.purpose.trim().slice(0, 80);
  if (!purpose) {
    return { ok: false, error: "mfa_purpose_required", status: 400 };
  }

  const codeHash = hashTotpCode(opts.userId, purpose, normalized);
  const claim = await claimStepUpCode({
    userId: opts.userId,
    purpose,
    codeHash,
  });
  if (claim === "reused") {
    return { ok: false, error: "mfa_code_reused", status: 401 };
  }
  if (claim === "unavailable") {
    return { ok: false, error: "mfa_replay_store_unavailable", status: 503 };
  }

  const beforeTs = await readAmrTimestamp(supabase);

  const factors = await supabase.auth.mfa.listFactors();
  if (factors.error) {
    await releaseStepUpClaim({
      userId: opts.userId,
      purpose,
      codeHash,
    });
    return { ok: false, error: factors.error.message, status: 400 };
  }

  const totp = factors.data.totp.find((f) => f.status === "verified");
  if (!totp) {
    await releaseStepUpClaim({
      userId: opts.userId,
      purpose,
      codeHash,
    });
    return { ok: false, error: "mfa_not_enrolled", status: 403 };
  }

  const verified = await supabase.auth.mfa.challengeAndVerify({
    factorId: totp.id,
    code: normalized,
  });

  if (verified.error || !verified.data) {
    await releaseStepUpClaim({
      userId: opts.userId,
      purpose,
      codeHash,
    });
    return { ok: false, error: "mfa_invalid", status: 401 };
  }

  const afterTs = await readAmrTimestamp(supabase);
  const now = Date.now();

  if (afterTs == null) {
    await releaseStepUpClaim({
      userId: opts.userId,
      purpose,
      codeHash,
    });
    return { ok: false, error: "mfa_not_fresh", status: 401 };
  }

  // El verify debe refrescar el timestamp MFA (o, en el peor caso, ser muy reciente).
  if (beforeTs != null && afterTs <= beforeTs) {
    // Algunos clients no avanzan el AMR al milisegundo; exigir frescura absoluta.
    if (now - afterTs > STAFF_MFA_STEPUP_MAX_AGE_MS) {
      await releaseStepUpClaim({
        userId: opts.userId,
        purpose,
        codeHash,
      });
      return { ok: false, error: "mfa_not_fresh", status: 401 };
    }
  }

  if (now - afterTs > STAFF_MFA_STEPUP_MAX_AGE_MS) {
    await releaseStepUpClaim({
      userId: opts.userId,
      purpose,
      codeHash,
    });
    return { ok: false, error: "mfa_not_fresh", status: 401 };
  }

  return { ok: true };
}
