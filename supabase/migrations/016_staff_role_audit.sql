-- =============================================================================
-- Fase 6 (continuidad) — Auditoría de promoción / revocación staff
-- Ejecutar tras 015.
-- =============================================================================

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
    'staff_role_revoked'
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
    'staff_role_revoked'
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
