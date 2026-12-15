-- =============================================================================
-- Fix: APIs staff de cotizaciones / compras usan service_role.
-- Tras REVOKE en 022, proyectos nuevos sin GRANT → 503 save_failed en
-- /api/staff/quote-inbox y fallos similares.
-- =============================================================================

GRANT ALL ON TABLE public.quote_inbox_recipients TO service_role;
GRANT ALL ON TABLE public.customer_quotations TO service_role;
GRANT ALL ON TABLE public.customer_quotation_lines TO service_role;
GRANT ALL ON TABLE public.customer_purchases TO service_role;
GRANT ALL ON TABLE public.customer_purchase_receipts TO service_role;
GRANT ALL ON TABLE public.commerce_payment_settings TO service_role;

GRANT USAGE ON SCHEMA public TO service_role;
