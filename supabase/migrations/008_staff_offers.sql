-- =============================================================================
-- Fase 3 Staff — CRUD de ofertas (ops/admin)
-- Ejecutar en SQL Editor tras 007_staff_roles.sql.
-- Soft-delete: active = false (sin DELETE físico).
-- =============================================================================

-- Escritura para rol authenticated; RLS limita a is_staff()
GRANT SELECT, INSERT, UPDATE ON TABLE public.offers TO authenticated;

-- Staff ve todas (activas e inactivas, globales y personales)
DROP POLICY IF EXISTS "offers_select_staff" ON public.offers;
CREATE POLICY "offers_select_staff" ON public.offers
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "offers_insert_staff" ON public.offers;
CREATE POLICY "offers_insert_staff" ON public.offers
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "offers_update_staff" ON public.offers;
CREATE POLICY "offers_update_staff" ON public.offers
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

COMMENT ON POLICY "offers_select_staff" ON public.offers IS
  'Staff (ops/admin) lee todas las ofertas, incluidas inactivas.';
COMMENT ON POLICY "offers_insert_staff" ON public.offers IS
  'Staff crea ofertas globales o personales.';
COMMENT ON POLICY "offers_update_staff" ON public.offers IS
  'Staff edita ofertas y activa/desactiva (soft).';
