-- =============================================================================
-- Prioridad 1 — Endurecimiento RLS / privilegios de cliente
-- Ejecutar en SQL Editor de Supabase después de 001 y 002.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- 1) Impedir que el cliente manipule columnas privilegiadas del perfil
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.protect_profile_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Solo restringe al rol de API (PostgREST). Auth triggers / SECURITY DEFINER
  -- (postgres, supabase_admin, etc.) deben poder activar cuentas y onboarding.
  IF current_user NOT IN ('authenticated', 'anon') THEN
    RETURN NEW;
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.public_client_id := NULL;
    NEW.onboarding_welcome_at := NULL;
    NEW.account_status := 'pending';
    RETURN NEW;
  END IF;

  -- UPDATE: preservar columnas de sistema (cliente)
  IF NEW.id IS DISTINCT FROM OLD.id THEN
    RAISE EXCEPTION 'profiles: id inmutable';
  END IF;

  IF NEW.public_client_id IS DISTINCT FROM OLD.public_client_id THEN
    RAISE EXCEPTION 'profiles: public_client_id inmutable';
  END IF;

  IF NEW.created_at IS DISTINCT FROM OLD.created_at THEN
    RAISE EXCEPTION 'profiles: created_at inmutable';
  END IF;

  IF NEW.onboarding_welcome_at IS DISTINCT FROM OLD.onboarding_welcome_at THEN
    RAISE EXCEPTION 'profiles: onboarding_welcome_at solo vía claim_welcome_onboarding';
  END IF;

  IF NEW.account_status IS DISTINCT FROM OLD.account_status THEN
    -- Permitir solo degradar a pending (p. ej. cambio de correo pendiente)
    IF NOT (OLD.account_status = 'active' AND NEW.account_status = 'pending') THEN
      RAISE EXCEPTION 'profiles: account_status no puede elevarse desde el cliente';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_protect_privileged ON public.profiles;
CREATE TRIGGER trg_profiles_protect_privileged
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_profile_privileged_columns();

-- ---------------------------------------------------------------------------
-- 2) FORCE RLS + privilegios mínimos por tabla
-- ---------------------------------------------------------------------------
DO $$
DECLARE
  t TEXT;
  tables TEXT[] := ARRAY[
    'profiles',
    'shipping_addresses',
    'user_preferences',
    'wishlist_items',
    'notifications',
    'offers',
    'discount_codes',
    'user_discount_codes',
    'user_special_discounts',
    'orders',
    'order_items',
    'behavior_events'
  ];
BEGIN
  FOREACH t IN ARRAY tables LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE public.%I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM anon', t);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM authenticated', t);
  END LOOP;
END $$;

-- Lectura + escritura propia (limitada por políticas RLS existentes)
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.shipping_addresses TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.user_preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.wishlist_items TO authenticated;
GRANT SELECT, UPDATE ON TABLE public.notifications TO authenticated;
GRANT SELECT ON TABLE public.offers TO authenticated;
GRANT SELECT ON TABLE public.discount_codes TO authenticated;
GRANT SELECT, INSERT, DELETE ON TABLE public.user_discount_codes TO authenticated;
GRANT SELECT ON TABLE public.user_special_discounts TO authenticated;
GRANT SELECT ON TABLE public.orders TO authenticated;
GRANT SELECT ON TABLE public.order_items TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.behavior_events TO authenticated;

-- RPCs de cliente (idempotente)
GRANT EXECUTE ON FUNCTION public.redeem_discount_code(TEXT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.claim_welcome_onboarding() TO authenticated;

-- anon: sin acceso a tablas de cliente (Auth sigue en esquema auth.*)
REVOKE ALL ON FUNCTION public.redeem_discount_code(TEXT) FROM anon, PUBLIC;
REVOKE ALL ON FUNCTION public.claim_welcome_onboarding() FROM anon, PUBLIC;
