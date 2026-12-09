-- =============================================================================
-- Borrado de registros de envío + realtime para el panel
-- Ejecutar en SQL Editor tras 014_staff_email_open_pixel.sql.
-- =============================================================================

GRANT DELETE ON public.staff_email_template_sends TO authenticated;

DROP POLICY IF EXISTS "staff_email_template_sends_admin_delete" ON public.staff_email_template_sends;
CREATE POLICY "staff_email_template_sends_admin_delete" ON public.staff_email_template_sends
  FOR DELETE TO authenticated
  USING (public.is_admin());

ALTER TABLE public.staff_email_template_sends REPLICA IDENTITY FULL;

DO $$
BEGIN
  ALTER PUBLICATION supabase_realtime ADD TABLE public.staff_email_template_sends;
EXCEPTION
  WHEN duplicate_object THEN NULL;
  WHEN undefined_object THEN NULL;
END $$;
