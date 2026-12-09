-- =============================================================================
-- Prioridad 3 — Endurecer RPCs SECURITY DEFINER (redeem + grants)
-- Ejecutar en SQL Editor de Supabase tras 001–004.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.redeem_discount_code(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_code TEXT;
  v_dc public.discount_codes%ROWTYPE;
  v_count INTEGER;
BEGIN
  IF v_user IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  v_code := upper(trim(coalesce(p_code, '')));

  -- Límites básicos: evita payloads raros / abuso
  IF length(v_code) < 3 OR length(v_code) > 40 THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_code');
  END IF;

  IF v_code !~ '^[A-Z0-9_-]+$' THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_code');
  END IF;

  SELECT * INTO v_dc
  FROM public.discount_codes
  WHERE upper(code) = v_code AND active = true
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_code');
  END IF;

  IF v_dc.expires_at IS NOT NULL AND v_dc.expires_at < now() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.user_discount_codes
    WHERE user_id = v_user AND discount_code_id = v_dc.id
  ) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_redeemed');
  END IF;

  IF v_dc.max_redemptions IS NOT NULL THEN
    SELECT count(*) INTO v_count
    FROM public.user_discount_codes WHERE discount_code_id = v_dc.id;
    IF v_count >= v_dc.max_redemptions THEN
      RETURN jsonb_build_object('ok', false, 'error', 'max_redemptions');
    END IF;
  END IF;

  INSERT INTO public.user_discount_codes (user_id, discount_code_id)
  VALUES (v_user, v_dc.id);

  RETURN jsonb_build_object(
    'ok', true,
    'code', v_dc.code,
    'discount_percent', v_dc.discount_percent,
    'description', v_dc.description
  );
END;
$$;

-- claim_welcome_onboarding ya exige auth.uid() + perfil completo; reafirmar grants
REVOKE ALL ON FUNCTION public.redeem_discount_code(TEXT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.claim_welcome_onboarding() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.redeem_discount_code(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_welcome_onboarding() TO authenticated;
