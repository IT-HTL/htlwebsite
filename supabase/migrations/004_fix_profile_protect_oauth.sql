-- =============================================================================
-- Fix: el trigger de columnas privilegiadas bloqueaba Auth OAuth
-- ("Error updating user") al marcar account_status = active desde
-- handle_auth_user_verified / handle_new_user (SECURITY DEFINER).
-- Ejecutar YA en el SQL Editor de Supabase si ya corriste el 003.
-- =============================================================================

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
    IF NOT (OLD.account_status = 'active' AND NEW.account_status = 'pending') THEN
      RAISE EXCEPTION 'profiles: account_status no puede elevarse desde el cliente';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;
