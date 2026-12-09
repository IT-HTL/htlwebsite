import { NextResponse } from "next/server";

import {
  asFulfillmentStage,
  updatePurchaseFulfillment,
  type FulfillmentStage,
} from "@/lib/commerce-quotes";
import { logStaffActivity } from "@/lib/staff-activity";
import { requireStaffSession } from "@/lib/staff-session";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

function clip(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const text = value.trim().slice(0, max);
  return text || null;
}

function etaOf(value: unknown): string | null | "invalid" {
  if (value == null || value === "") return null;
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return "invalid";
  const year = Number(value.slice(0, 4));
  if (year < 2024 || year > 2035) return "invalid";
  return value;
}

export async function PATCH(request: Request, { params }: Params) {
  const { id } = await params;
  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.json({ ok: false, error: "config" }, { status: 503 });
  }
  const auth = await requireStaffSession(supabase);
  if (!auth.ok) return auth.response;

  let body: {
    stage?: unknown;
    carrier?: unknown;
    tracking?: unknown;
    eta?: unknown;
    note?: unknown;
  };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "invalid_json" }, { status: 400 });
  }
  const stage = asFulfillmentStage(body.stage);
  if (body.stage !== stage) {
    return NextResponse.json({ ok: false, error: "invalid_stage" }, { status: 400 });
  }
  const eta = etaOf(body.eta);
  if (eta === "invalid") {
    return NextResponse.json({ ok: false, error: "invalid_eta" }, { status: 400 });
  }
  const saved = await updatePurchaseFulfillment({
    purchaseId: id,
    stage: stage as FulfillmentStage,
    carrier: clip(body.carrier, 80),
    tracking: clip(body.tracking, 40),
    eta,
    note: clip(body.note, 240),
  });
  if (!saved.ok) {
    const status = saved.error === "not_found" ? 404 : saved.error === "not_paid" ? 409 : 400;
    return NextResponse.json({ ok: false, error: saved.error }, { status });
  }
  await logStaffActivity({
    actorId: auth.user.id,
    actionType: "purchase_fulfillment_updated",
    entityType: "customer_purchase",
    entityId: id,
    summary: `Recorrido ${saved.purchase.publicCode} · ${saved.purchase.fulfillmentStage}`,
    meta: {
      publicCode: saved.purchase.publicCode,
      stage: saved.purchase.fulfillmentStage,
    },
  });
  return NextResponse.json({ ok: true, purchase: saved.purchase });
}
