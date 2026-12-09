-- =============================================================================
-- Correos externos (no registrados) + agrupación por lote (batch_id)
-- =============================================================================

ALTER TABLE public.staff_email_template_sends
  ALTER COLUMN user_id DROP NOT NULL;

ALTER TABLE public.staff_email_template_sends
  ADD COLUMN IF NOT EXISTS recipient_type TEXT NOT NULL DEFAULT 'registered',
  ADD COLUMN IF NOT EXISTS batch_id UUID;

ALTER TABLE public.staff_email_template_sends
  DROP CONSTRAINT IF EXISTS staff_email_template_sends_recipient_type_check;

ALTER TABLE public.staff_email_template_sends
  ADD CONSTRAINT staff_email_template_sends_recipient_type_check
  CHECK (recipient_type IN ('registered', 'external'));

ALTER TABLE public.staff_email_template_sends
  DROP CONSTRAINT IF EXISTS staff_email_template_sends_recipient_link_check;

ALTER TABLE public.staff_email_template_sends
  ADD CONSTRAINT staff_email_template_sends_recipient_link_check
  CHECK (
    (recipient_type = 'registered' AND user_id IS NOT NULL)
    OR (recipient_type = 'external' AND user_id IS NULL)
  );

CREATE INDEX IF NOT EXISTS staff_email_template_sends_batch_idx
  ON public.staff_email_template_sends (batch_id, created_at DESC)
  WHERE batch_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS staff_email_template_sends_external_daily_idx
  ON public.staff_email_template_sends (sent_by, created_at DESC)
  WHERE recipient_type = 'external';

COMMENT ON COLUMN public.staff_email_template_sends.recipient_type IS
  'registered = cliente en profiles; external = correo sin cuenta.';
COMMENT ON COLUMN public.staff_email_template_sends.batch_id IS
  'Agrupa envíos masivos (clientes o externos) en un solo historial.';
