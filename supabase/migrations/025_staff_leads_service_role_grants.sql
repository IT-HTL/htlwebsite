-- =============================================================================
-- Fix: permitir INSERT/UPDATE de leads desde la API (service_role).
-- Tras REVOKE en 017, algunos proyectos nuevos no dejan insertar con la
-- service_role key → /api/leads/contact responde 500 { error: "save" }.
-- Ejecutar en SQL Editor del proyecto HTL (ubdqyhvfujqsfjaghsul).
-- =============================================================================

GRANT ALL ON TABLE public.staff_leads TO service_role;
GRANT ALL ON TABLE public.staff_activity_log TO service_role;

-- Por si el rol de la API no hereda defaults del proyecto nuevo:
GRANT USAGE ON SCHEMA public TO service_role;
