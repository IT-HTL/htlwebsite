-- =============================================================================
-- Timeline de eventos, contadores de apertura/clic y token del pixel HTL
-- Ejecutar en SQL Editor tras 013_staff_email_opened_clicked.sql.
-- =============================================================================

ALTER TABLE public.staff_email_template_sends
  ADD COLUMN IF NOT EXISTS events JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS open_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS click_count INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS first_opened_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS open_token UUID;

UPDATE public.staff_email_template_sends
SET open_token = gen_random_uuid()
WHERE open_token IS NULL;

ALTER TABLE public.staff_email_template_sends
  ALTER COLUMN open_token SET DEFAULT gen_random_uuid(),
  ALTER COLUMN open_token SET NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS staff_email_template_sends_open_token_idx
  ON public.staff_email_template_sends (open_token);

COMMENT ON COLUMN public.staff_email_template_sends.open_token IS
  'Token del pixel de apertura HTL (no modifica la plantilla guardada; se inyecta al enviar).';
