-- Onboarding de bienvenida (notificación + flag idempotente)
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS onboarding_welcome_at TIMESTAMPTZ;

CREATE OR REPLACE FUNCTION public.claim_welcome_onboarding()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_already TIMESTAMPTZ;
BEGIN
  IF v_user IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  SELECT onboarding_welcome_at INTO v_already
  FROM public.profiles
  WHERE id = v_user;

  IF v_already IS NOT NULL THEN
    RETURN jsonb_build_object('ok', true, 'already', true, 'send_email', false);
  END IF;

  -- Solo clientes con datos mínimos de perfil
  IF NOT EXISTS (
    SELECT 1 FROM public.profiles p
    WHERE p.id = v_user
      AND (
        (p.category = 'personal' AND coalesce(p.first_name, '') <> '' AND coalesce(p.last_name, '') <> '')
        OR
        (p.category = 'business' AND coalesce(p.company_name, '') <> '' AND coalesce(p.tax_id, '') <> '')
      )
  ) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'profile_incomplete', 'send_email', false);
  END IF;

  INSERT INTO public.notifications (user_id, type, title, message, link, read)
  VALUES (
    v_user,
    'system',
    '¡Bienvenido a HTL Electronics!',
    'Te invitamos a conocer y explorar la plataforma para encontrar productos a buen precio y componentes de alta calidad. Revisa el catálogo HTL y TME, cotiza y descubre nuestras soluciones.',
    '/electronic-components/tienda',
    false
  );

  UPDATE public.profiles
  SET onboarding_welcome_at = now(), updated_at = now()
  WHERE id = v_user;

  RETURN jsonb_build_object('ok', true, 'already', false, 'send_email', true);
END;
$$;

GRANT EXECUTE ON FUNCTION public.claim_welcome_onboarding() TO authenticated;
