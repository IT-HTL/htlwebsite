/** Registro operativo desde el cliente staff (fire-and-forget). */
export function reportStaffActivity(input: {
  actionType: string;
  entityType?: string;
  entityId?: string;
  summary?: string;
  meta?: Record<string, unknown>;
}) {
  void fetch("/api/staff/activity", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      actionType: input.actionType,
      entityType: input.entityType,
      entityId: input.entityId,
      summary: input.summary,
      meta: input.meta,
    }),
  }).catch(() => undefined);
}
