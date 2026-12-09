-- =============================================================================
-- Plantillas HTML de correo (firmas / comunicados) — solo admin
-- Ejecutar en SQL Editor tras 010_special_discounts_notify_prefs.sql.
-- =============================================================================

CREATE TABLE public.staff_email_templates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  html_content TEXT NOT NULL,
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT staff_email_templates_name_nonempty CHECK (char_length(trim(name)) > 0),
  CONSTRAINT staff_email_templates_subject_nonempty CHECK (char_length(trim(subject)) > 0),
  CONSTRAINT staff_email_templates_html_nonempty CHECK (char_length(html_content) > 0)
);

CREATE TABLE public.staff_email_template_sends (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id UUID NOT NULL REFERENCES public.staff_email_templates(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient_email TEXT NOT NULL,
  subject TEXT NOT NULL,
  sent_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  resend_id TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX staff_email_templates_created_at_idx
  ON public.staff_email_templates (created_at DESC);

CREATE INDEX staff_email_template_sends_template_idx
  ON public.staff_email_template_sends (template_id, created_at DESC);

DROP TRIGGER IF EXISTS trg_staff_email_templates_updated_at ON public.staff_email_templates;
CREATE TRIGGER trg_staff_email_templates_updated_at
  BEFORE UPDATE ON public.staff_email_templates
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

ALTER TABLE public.staff_email_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff_email_template_sends ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.staff_email_templates TO authenticated;
GRANT SELECT, INSERT ON public.staff_email_template_sends TO authenticated;

DROP POLICY IF EXISTS "staff_email_templates_admin_all" ON public.staff_email_templates;
CREATE POLICY "staff_email_templates_admin_all" ON public.staff_email_templates
  FOR ALL TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "staff_email_template_sends_admin_select" ON public.staff_email_template_sends;
CREATE POLICY "staff_email_template_sends_admin_select" ON public.staff_email_template_sends
  FOR SELECT TO authenticated
  USING (public.is_admin());

DROP POLICY IF EXISTS "staff_email_template_sends_admin_insert" ON public.staff_email_template_sends;
CREATE POLICY "staff_email_template_sends_admin_insert" ON public.staff_email_template_sends
  FOR INSERT TO authenticated
  WITH CHECK (public.is_admin());

COMMENT ON TABLE public.staff_email_templates IS
  'Plantillas HTML de correo cargadas por admin. El HTML se envía sin modificar.';
COMMENT ON TABLE public.staff_email_template_sends IS
  'Historial de envíos de plantillas HTML a clientes registrados.';
