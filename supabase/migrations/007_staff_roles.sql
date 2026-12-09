-- =============================================================================
-- Fase 1 Staff — Roles vía JWT app_metadata + lectura RLS para staff
-- Ejecutar en SQL Editor tras 001–006.
--
-- Asignar rol (Dashboard → Authentication → user → App Metadata):
--   { "role": "admin" }   -- o "ops"
-- Luego el usuario debe cerrar sesión y volver a entrar (refresh del JWT).
-- =============================================================================

CREATE OR REPLACE FUNCTION public.jwt_staff_role()
RETURNS TEXT
LANGUAGE sql
STABLE
AS $$
  SELECT NULLIF(
    TRIM(BOTH FROM COALESCE(
      auth.jwt() -> 'app_metadata' ->> 'role',
      ''
    )),
    ''
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT public.jwt_staff_role() IN ('ops', 'admin');
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
AS $$
  SELECT public.jwt_staff_role() = 'admin';
$$;

GRANT EXECUTE ON FUNCTION public.jwt_staff_role() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_staff() TO authenticated;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated;

COMMENT ON FUNCTION public.is_staff() IS
  'True si app_metadata.role es ops o admin (staff HTL). No editable por el cliente.';
COMMENT ON FUNCTION public.is_admin() IS
  'True si app_metadata.role es admin.';

-- Lectura de perfiles para staff (ops/admin). Clientes siguen con own-row.
DROP POLICY IF EXISTS "profiles_select_staff" ON public.profiles;
CREATE POLICY "profiles_select_staff" ON public.profiles
  FOR SELECT TO authenticated
  USING (public.is_staff());

-- Lectura de auditoría para staff
DROP POLICY IF EXISTS "security_audit_select_staff" ON public.security_audit_events;
CREATE POLICY "security_audit_select_staff" ON public.security_audit_events
  FOR SELECT TO authenticated
  USING (public.is_staff());
