-- =============================================================================
-- Fix: APIs de constancia fiscal usan service_role para INSERT/UPDATE/DELETE.
-- Tras REVOKE en 019, proyectos nuevos sin GRANT → fallos en
-- /api/account/fiscal-constancia (upload/delete/download y meta vía admin).
-- Ejecutar en SQL Editor del proyecto HTL (ubdqyhvfujqsfjaghsul).
-- =============================================================================

GRANT ALL ON TABLE public.user_fiscal_documents TO service_role;

GRANT USAGE ON SCHEMA public TO service_role;
