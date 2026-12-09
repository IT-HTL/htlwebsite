-- =============================================================================
-- Fase 4 Staff — CRUD de códigos de descuento (ops/admin)
-- Ejecutar en SQL Editor tras 008_staff_offers.sql.
-- Soft-delete: active = false (sin DELETE físico).
-- =============================================================================

GRANT SELECT, INSERT, UPDATE ON TABLE public.discount_codes TO authenticated;

-- Contadores de canjes en la consola (solo lectura)
GRANT SELECT ON TABLE public.user_discount_codes TO authenticated;

DROP POLICY IF EXISTS "discount_codes_select_staff" ON public.discount_codes;
CREATE POLICY "discount_codes_select_staff" ON public.discount_codes
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "discount_codes_insert_staff" ON public.discount_codes;
CREATE POLICY "discount_codes_insert_staff" ON public.discount_codes
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "discount_codes_update_staff" ON public.discount_codes;
CREATE POLICY "discount_codes_update_staff" ON public.discount_codes
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "user_discount_codes_select_staff" ON public.user_discount_codes;
CREATE POLICY "user_discount_codes_select_staff" ON public.user_discount_codes
  FOR SELECT TO authenticated
  USING (public.is_staff());

COMMENT ON POLICY "discount_codes_select_staff" ON public.discount_codes IS
  'Staff lee todos los códigos, incluidos inactivos.';
COMMENT ON POLICY "discount_codes_insert_staff" ON public.discount_codes IS
  'Staff crea códigos canjeables.';
COMMENT ON POLICY "discount_codes_update_staff" ON public.discount_codes IS
  'Staff edita códigos y activa/desactiva (soft).';
COMMENT ON POLICY "user_discount_codes_select_staff" ON public.user_discount_codes IS
  'Staff consulta canjes para contadores (sin insertar ni borrar).';
