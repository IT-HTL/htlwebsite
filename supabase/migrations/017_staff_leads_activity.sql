-- =============================================================================
-- Prioridad media — Bandeja de leads + auditoría operativa staff
-- Ejecutar tras 016_staff_role_audit.sql
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Leads / cotizaciones (bandeja staff)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.staff_leads (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  source TEXT NOT NULL CHECK (source IN ('tme_quote', 'palletizer', 'contact')),
  status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in_progress', 'closed')),
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  company TEXT,
  subject TEXT,
  summary TEXT,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  resend_message_id TEXT,
  assigned_to UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  assigned_at TIMESTAMPTZ,
  staff_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS staff_leads_status_created_idx
  ON public.staff_leads (status, created_at DESC);

CREATE INDEX IF NOT EXISTS staff_leads_source_created_idx
  ON public.staff_leads (source, created_at DESC);

CREATE INDEX IF NOT EXISTS staff_leads_assigned_idx
  ON public.staff_leads (assigned_to, created_at DESC)
  WHERE assigned_to IS NOT NULL;

CREATE OR REPLACE FUNCTION public.staff_leads_touch_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS staff_leads_updated_at ON public.staff_leads;
CREATE TRIGGER staff_leads_updated_at
  BEFORE UPDATE ON public.staff_leads
  FOR EACH ROW
  EXECUTE FUNCTION public.staff_leads_touch_updated_at();

ALTER TABLE public.staff_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_leads FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.staff_leads FROM PUBLIC, anon, authenticated;

GRANT SELECT, UPDATE ON TABLE public.staff_leads TO authenticated;

DROP POLICY IF EXISTS "staff_leads_select_staff" ON public.staff_leads;
CREATE POLICY "staff_leads_select_staff" ON public.staff_leads
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "staff_leads_update_staff" ON public.staff_leads;
CREATE POLICY "staff_leads_update_staff" ON public.staff_leads
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

COMMENT ON TABLE public.staff_leads IS
  'Bandeja de leads/cotizaciones capturados desde el sitio (TME, paletizador, contacto).';

-- -----------------------------------------------------------------------------
-- Auditoría operativa (acciones de negocio staff)
-- -----------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.staff_activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
  action_type TEXT NOT NULL,
  entity_type TEXT,
  entity_id TEXT,
  summary TEXT,
  meta JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS staff_activity_log_created_idx
  ON public.staff_activity_log (created_at DESC);

CREATE INDEX IF NOT EXISTS staff_activity_log_action_created_idx
  ON public.staff_activity_log (action_type, created_at DESC);

CREATE INDEX IF NOT EXISTS staff_activity_log_actor_created_idx
  ON public.staff_activity_log (actor_id, created_at DESC)
  WHERE actor_id IS NOT NULL;

ALTER TABLE public.staff_activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_activity_log FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.staff_activity_log FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.staff_activity_log TO authenticated;

DROP POLICY IF EXISTS "staff_activity_select_staff" ON public.staff_activity_log;
CREATE POLICY "staff_activity_select_staff" ON public.staff_activity_log
  FOR SELECT TO authenticated
  USING (public.is_staff());

COMMENT ON TABLE public.staff_activity_log IS
  'Registro operativo: ofertas, correos masivos, descuentos especiales, leads, etc.';
