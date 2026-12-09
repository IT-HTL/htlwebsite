-- =============================================================================
-- Estado de entrega de plantillas HTML (Resend: delivered / bounced / failed)
-- Ejecutar en SQL Editor tras 011_staff_email_templates.sql.
-- =============================================================================

ALTER TABLE public.staff_email_template_sends
  ADD COLUMN IF NOT EXISTS delivery_status TEXT NOT NULL DEFAULT 'sent',
  ADD COLUMN IF NOT EXISTS last_event TEXT,
  ADD COLUMN IF NOT EXISTS delivery_status_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS last_event_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS failure_reason TEXT,
  ADD COLUMN IF NOT EXISTS delivery_checked_at TIMESTAMPTZ;

ALTER TABLE public.staff_email_template_sends
  DROP CONSTRAINT IF EXISTS staff_email_template_sends_delivery_status_check;

ALTER TABLE public.staff_email_template_sends
  ADD CONSTRAINT staff_email_template_sends_delivery_status_check
  CHECK (
    delivery_status IN (
      'queued',
      'sent',
      'delayed',
      'delivered',
      'opened',
      'clicked',
      'complained',
      'bounced',
      'failed'
    )
  );

UPDATE public.staff_email_template_sends
SET
  delivery_status = COALESCE(delivery_status, 'sent'),
  delivery_status_at = COALESCE(delivery_status_at, created_at),
  last_event = COALESCE(last_event, 'sent'),
  last_event_at = COALESCE(last_event_at, created_at)
WHERE delivery_status_at IS NULL;

CREATE INDEX IF NOT EXISTS staff_email_template_sends_resend_id_idx
  ON public.staff_email_template_sends (resend_id)
  WHERE resend_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS staff_email_template_sends_delivery_status_idx
  ON public.staff_email_template_sends (template_id, delivery_status, created_at DESC);

GRANT UPDATE ON public.staff_email_template_sends TO authenticated;

DROP POLICY IF EXISTS "staff_email_template_sends_admin_update" ON public.staff_email_template_sends;
CREATE POLICY "staff_email_template_sends_admin_update" ON public.staff_email_template_sends
  FOR UPDATE TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

COMMENT ON COLUMN public.staff_email_template_sends.delivery_status IS
  'Estado Resend: sent/delayed en tránsito; delivered recibido; opened/clicked interacción; bounced/failed no recibido.';
