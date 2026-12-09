-- =============================================================================
-- Prioridad 4 — Auditoría de eventos de seguridad (clientes)
-- Ejecutar en SQL Editor tras 001–005.
-- No incluye roles staff/admin (aparte del blog BLOG_API_SECRET).
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.security_audit_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'login_failed',
    'login_success',
    'signup_requested',
    'password_changed',
    'password_recovery_requested',
    'email_change_requested',
    'mfa_enabled',
    'mfa_disabled',
    'sessions_revoked_global',
    'welcome_claimed'
  )),
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  ip TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS security_audit_events_user_created_idx
  ON public.security_audit_events (user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS security_audit_events_type_created_idx
  ON public.security_audit_events (event_type, created_at DESC);

ALTER TABLE public.security_audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.security_audit_events FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.security_audit_events FROM PUBLIC, anon, authenticated;

-- El usuario solo lee SUS eventos (panel futuro / soporte)
GRANT SELECT ON TABLE public.security_audit_events TO authenticated;

DROP POLICY IF EXISTS "security_audit_select_own" ON public.security_audit_events;
CREATE POLICY "security_audit_select_own" ON public.security_audit_events
  FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL AND user_id = auth.uid());

-- Inserción solo vía RPC (SECURITY DEFINER)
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
    'welcome_claimed'
  ];
BEGIN
  IF NOT (v_type = ANY (v_allowed)) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_type');
  END IF;

  -- Eventos sin sesión (sin PII de email en meta)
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
