-- =============================================================================
-- Estados opened / clicked (pixel y clics de Resend)
-- Ejecutar en SQL Editor tras 012_staff_email_delivery_status.sql.
-- =============================================================================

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

COMMENT ON COLUMN public.staff_email_template_sends.delivery_status IS
  'Estado Resend: sent/delayed en tránsito; delivered recibido; opened/clicked interacción; bounced/failed no recibido.';
