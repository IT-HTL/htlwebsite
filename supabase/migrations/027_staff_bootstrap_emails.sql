-- =============================================================================
-- Auto-staff: correos HTL listados → app_metadata.role = admin al registrarse.
-- No afecta a otros usuarios; promoción adicional queda en la UI admin.
-- =============================================================================

CREATE TABLE IF NOT EXISTS public.staff_bootstrap_emails (
  email TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.staff_bootstrap_emails IS
  'Correos que reciben rol admin automáticamente al crear auth.users.';

REVOKE ALL ON TABLE public.staff_bootstrap_emails FROM PUBLIC, anon, authenticated;

INSERT INTO public.staff_bootstrap_emails (email) VALUES
  ('hleach@htlelec.com'),
  ('xquintero@htlelec.com'),
  ('kfigueroa@htlelec.com'),
  ('jcruz@htlelec.com'),
  ('lrios@htlelec.com'),
  ('fsanchez@htlelec.com')
ON CONFLICT (email) DO NOTHING;

CREATE OR REPLACE FUNCTION public.maybe_grant_bootstrap_staff()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_email TEXT := lower(trim(BOTH FROM COALESCE(NEW.email, '')));
BEGIN
  IF v_email = '' THEN
    RETURN NEW;
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.staff_bootstrap_emails e WHERE e.email = v_email
  ) THEN
    -- No pisar un rol staff ya asignado (ops/admin).
    IF COALESCE(NEW.raw_app_meta_data->>'role', '') NOT IN ('ops', 'admin') THEN
      NEW.raw_app_meta_data :=
        COALESCE(NEW.raw_app_meta_data, '{}'::jsonb)
        || jsonb_build_object('role', 'admin');
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auth_bootstrap_staff ON auth.users;
CREATE TRIGGER trg_auth_bootstrap_staff
  BEFORE INSERT OR UPDATE OF email ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.maybe_grant_bootstrap_staff();

COMMENT ON FUNCTION public.maybe_grant_bootstrap_staff() IS
  'BEFORE INSERT/UPDATE email en auth.users: admin si el correo está en staff_bootstrap_emails.';

-- Usuarios ya existentes con esos correos
UPDATE auth.users u
SET raw_app_meta_data =
  COALESCE(u.raw_app_meta_data, '{}'::jsonb) || jsonb_build_object('role', 'admin')
FROM public.staff_bootstrap_emails e
WHERE lower(trim(BOTH FROM COALESCE(u.email, ''))) = e.email
  AND COALESCE(u.raw_app_meta_data->>'role', '') NOT IN ('ops', 'admin');
