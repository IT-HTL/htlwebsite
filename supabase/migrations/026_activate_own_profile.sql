-- =============================================================================
-- Activar cuenta propia tras completar registro (OAuth / email).
-- El cliente NO puede hacer PATCH account_status → active (trigger 003/004).
-- Esta RPC SECURITY DEFINER es el camino permitido.
-- =============================================================================

CREATE OR REPLACE FUNCTION public.activate_own_profile()
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid UUID := auth.uid();
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'not_authenticated';
  END IF;

  UPDATE public.profiles
  SET account_status = 'active', updated_at = now()
  WHERE id = v_uid
    AND account_status = 'pending';
END;
$$;

REVOKE ALL ON FUNCTION public.activate_own_profile() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.activate_own_profile() TO authenticated;

COMMENT ON FUNCTION public.activate_own_profile() IS
  'Marca account_status=active para auth.uid(). Usar tras completar perfil B2C/B2B.';
