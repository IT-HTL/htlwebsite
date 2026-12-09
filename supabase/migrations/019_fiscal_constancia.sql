-- =============================================================================
-- Constancia de situación fiscal (PDF cifrado, acceso solo autenticado)
-- Metadatos en BD; el binario vive en storage privado (Vercel Blob).
-- Clientes: solo SELECT de sus filas. Escritura vía service role (API).
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.user_fiscal_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  storage_pathname TEXT NOT NULL,
  storage_backend TEXT NOT NULL DEFAULT 'vercel_blob'
    CHECK (storage_backend IN ('vercel_blob')),
  original_filename TEXT NOT NULL,
  content_type TEXT NOT NULL DEFAULT 'application/pdf'
    CHECK (content_type = 'application/pdf'),
  byte_size INTEGER NOT NULL
    CHECK (byte_size > 0 AND byte_size <= 10485760),
  sha256_hex TEXT NOT NULL
    CHECK (sha256_hex ~ '^[a-f0-9]{64}$'),
  status TEXT NOT NULL DEFAULT 'active'
    CHECK (status IN ('active', 'replaced', 'deleted')),
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  replaced_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  CONSTRAINT user_fiscal_documents_filename_len
    CHECK (char_length(original_filename) BETWEEN 1 AND 180),
  CONSTRAINT user_fiscal_documents_path_len
    CHECK (char_length(storage_pathname) BETWEEN 8 AND 512)
);

COMMENT ON TABLE public.user_fiscal_documents IS
  'Metadatos de constancia fiscal. El PDF se cifra en servidor antes de storage.';

CREATE UNIQUE INDEX IF NOT EXISTS user_fiscal_documents_one_active_per_user
  ON public.user_fiscal_documents (user_id)
  WHERE status = 'active';

CREATE INDEX IF NOT EXISTS user_fiscal_documents_user_uploaded_idx
  ON public.user_fiscal_documents (user_id, uploaded_at DESC);

ALTER TABLE public.user_fiscal_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_fiscal_documents FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.user_fiscal_documents FROM PUBLIC, anon, authenticated;

-- Cliente: solo lectura de sus propios metadatos (sin path expuesto en UI pública vía API filtrada)
GRANT SELECT ON TABLE public.user_fiscal_documents TO authenticated;

DROP POLICY IF EXISTS "user_fiscal_documents_select_own" ON public.user_fiscal_documents;
CREATE POLICY "user_fiscal_documents_select_own"
  ON public.user_fiscal_documents
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL AND user_id = auth.uid());

DROP POLICY IF EXISTS "user_fiscal_documents_select_staff" ON public.user_fiscal_documents;
CREATE POLICY "user_fiscal_documents_select_staff"
  ON public.user_fiscal_documents
  FOR SELECT TO authenticated
  USING (public.is_staff());

-- ---------------------------------------------------------------------------
-- Auditoría: nuevos tipos de evento
-- ---------------------------------------------------------------------------
ALTER TABLE public.security_audit_events
  DROP CONSTRAINT IF EXISTS security_audit_events_event_type_check;

ALTER TABLE public.security_audit_events
  ADD CONSTRAINT security_audit_events_event_type_check
  CHECK (event_type IN (
    'login_failed',
    'login_success',
    'signup_requested',
    'password_changed',
    'password_recovery_requested',
    'email_change_requested',
    'mfa_enabled',
    'mfa_disabled',
    'sessions_revoked_global',
    'welcome_claimed',
    'staff_role_granted',
    'staff_role_revoked',
    'fiscal_constancia_uploaded',
    'fiscal_constancia_downloaded',
    'fiscal_constancia_deleted',
    'staff_fiscal_constancia_downloaded'
  ));

CREATE OR REPLACE FUNCTION public.log_security_event(
  p_event_type TEXT,
  p_meta JSONB DEFAULT '{}'::jsonb,
  p_ip TEXT DEFAULT NULL,
  p_user_agent TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_type TEXT := trim(coalesce(p_event_type, ''));
  v_meta JSONB := coalesce(p_meta, '{}'::jsonb);
  v_ip TEXT := NULLIF(left(trim(coalesce(p_ip, '')), 80), '');
  v_ua TEXT := NULLIF(left(trim(coalesce(p_user_agent, '')), 220), '');
  v_allowed TEXT[] := ARRAY[
    'login_failed',
    'login_success',
    'signup_requested',
    'password_changed',
    'password_recovery_requested',
    'email_change_requested',
    'mfa_enabled',
    'mfa_disabled',
    'sessions_revoked_global',
    'welcome_claimed',
    'staff_role_granted',
    'staff_role_revoked',
    'fiscal_constancia_uploaded',
    'fiscal_constancia_downloaded',
    'fiscal_constancia_deleted',
    'staff_fiscal_constancia_downloaded'
  ];
BEGIN
  IF NOT (v_type = ANY (v_allowed)) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_type');
  END IF;

  IF v_user IS NULL THEN
    IF v_type NOT IN (
      'login_failed',
      'password_recovery_requested',
      'signup_requested'
    ) THEN
      RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
    END IF;
    IF pg_column_size(v_meta) > 1024 THEN
      v_meta := '{}'::jsonb;
    END IF;
    INSERT INTO public.security_audit_events (user_id, event_type, meta, ip, user_agent)
    VALUES (NULL, v_type, v_meta, v_ip, v_ua);
    RETURN jsonb_build_object('ok', true);
  END IF;

  IF pg_column_size(v_meta) > 2048 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'meta_too_large');
  END IF;

  INSERT INTO public.security_audit_events (user_id, event_type, meta, ip, user_agent)
  VALUES (v_user, v_type, v_meta, v_ip, v_ua);

  RETURN jsonb_build_object('ok', true);
END;
$$;

REVOKE ALL ON FUNCTION public.log_security_event(TEXT, JSONB, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.log_security_event(TEXT, JSONB, TEXT, TEXT) TO authenticated, anon;
