-- =============================================================================
-- Anti-reuso de códigos MFA (step-up staff, p. ej. descarga de constancia)
-- Un mismo TOTP no puede autorizar dos operaciones sensibles.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.staff_mfa_stepup_receipts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  purpose TEXT NOT NULL,
  code_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT staff_mfa_stepup_purpose_len CHECK (char_length(purpose) BETWEEN 1 AND 80),
  CONSTRAINT staff_mfa_stepup_hash_len CHECK (char_length(code_hash) = 64)
);

CREATE UNIQUE INDEX IF NOT EXISTS staff_mfa_stepup_receipts_uniq
  ON public.staff_mfa_stepup_receipts (user_id, purpose, code_hash);

CREATE INDEX IF NOT EXISTS staff_mfa_stepup_receipts_created_idx
  ON public.staff_mfa_stepup_receipts (created_at);

ALTER TABLE public.staff_mfa_stepup_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_mfa_stepup_receipts FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.staff_mfa_stepup_receipts FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE public.staff_mfa_stepup_receipts IS
  'Recibos de códigos MFA consumidos en step-up. Solo service role.';
