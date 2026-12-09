-- Cotizaciones, compras y bandeja de correos de cotización.
-- Lectura del dueño o del staff. Escritura solo vía service role (API).

CREATE TABLE IF NOT EXISTS public.quote_inbox_recipients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT quote_inbox_recipients_email_fmt
    CHECK (email = lower(email) AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' AND char_length(email) <= 180)
);

CREATE UNIQUE INDEX IF NOT EXISTS quote_inbox_recipients_email_key
  ON public.quote_inbox_recipients (email);

CREATE TABLE IF NOT EXISTS public.customer_quotations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  public_code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  customer_email TEXT NOT NULL,
  customer_name TEXT,
  customer_message TEXT NOT NULL DEFAULT '',
  locale TEXT NOT NULL DEFAULT 'es' CHECK (locale IN ('es', 'en')),
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'attended', 'converted')),
  shipping JSONB,
  responded_by UUID,
  responded_by_email TEXT,
  responded_by_name TEXT,
  responded_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT customer_quotations_code_len CHECK (char_length(public_code) BETWEEN 8 AND 40)
);

CREATE INDEX IF NOT EXISTS customer_quotations_user_created_idx
  ON public.customer_quotations (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS customer_quotations_status_created_idx
  ON public.customer_quotations (status, created_at DESC);

CREATE TABLE IF NOT EXISTS public.customer_quotation_lines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL REFERENCES public.customer_quotations(id) ON DELETE CASCADE,
  position INTEGER NOT NULL CHECK (position >= 0 AND position < 80),
  name TEXT NOT NULL,
  mpn TEXT NOT NULL,
  sku TEXT NOT NULL DEFAULT '',
  brand TEXT NOT NULL DEFAULT '',
  qty INTEGER NOT NULL CHECK (qty >= 1 AND qty <= 99999),
  tme_source BOOLEAN NOT NULL DEFAULT false,
  image_url TEXT,
  unit_price NUMERIC(14, 2),
  currency TEXT NOT NULL DEFAULT 'USD',
  availability TEXT CHECK (availability IN ('available', 'unavailable')),
  admin_note TEXT,
  CONSTRAINT customer_quotation_lines_unique_pos UNIQUE (quotation_id, position),
  CONSTRAINT customer_quotation_lines_note_len CHECK (admin_note IS NULL OR char_length(admin_note) <= 500)
);

CREATE INDEX IF NOT EXISTS customer_quotation_lines_quote_idx
  ON public.customer_quotation_lines (quotation_id, position);

CREATE TABLE IF NOT EXISTS public.customer_purchases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quotation_id UUID NOT NULL UNIQUE REFERENCES public.customer_quotations(id) ON DELETE RESTRICT,
  public_code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending_payment'
    CHECK (status IN ('pending_payment', 'verifying', 'in_delivery')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  paid_at TIMESTAMPTZ,
  receipt_filename TEXT,
  receipt_uploaded_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS customer_purchases_user_created_idx
  ON public.customer_purchases (user_id, created_at DESC);

-- Binario del comprobante: sin GRANT a clientes. Solo la API con service role.
CREATE TABLE IF NOT EXISTS public.customer_purchase_receipts (
  purchase_id UUID PRIMARY KEY REFERENCES public.customer_purchases(id) ON DELETE CASCADE,
  content_type TEXT NOT NULL,
  filename TEXT NOT NULL,
  byte_size INTEGER NOT NULL CHECK (byte_size > 0 AND byte_size <= 5242880),
  sha256_hex TEXT NOT NULL CHECK (sha256_hex ~ '^[a-f0-9]{64}$'),
  payload BYTEA NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.commerce_payment_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  clabe TEXT NOT NULL DEFAULT 'XXXXXXXXXXXXXXXXXX',
  bank_name TEXT NOT NULL DEFAULT '',
  account_holder TEXT NOT NULL DEFAULT '',
  reference_hint TEXT NOT NULL DEFAULT ''
);

INSERT INTO public.commerce_payment_settings (id)
VALUES (1)
ON CONFLICT (id) DO NOTHING;

ALTER TABLE public.quote_inbox_recipients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quote_inbox_recipients FORCE ROW LEVEL SECURITY;
ALTER TABLE public.customer_quotations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_quotations FORCE ROW LEVEL SECURITY;
ALTER TABLE public.customer_quotation_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_quotation_lines FORCE ROW LEVEL SECURITY;
ALTER TABLE public.customer_purchases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_purchases FORCE ROW LEVEL SECURITY;
ALTER TABLE public.customer_purchase_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_purchase_receipts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.commerce_payment_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commerce_payment_settings FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.quote_inbox_recipients FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.customer_quotations FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.customer_quotation_lines FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.customer_purchases FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.customer_purchase_receipts FROM PUBLIC, anon, authenticated;
REVOKE ALL ON TABLE public.commerce_payment_settings FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE public.customer_quotations TO authenticated;
GRANT SELECT ON TABLE public.customer_quotation_lines TO authenticated;
GRANT SELECT ON TABLE public.customer_purchases TO authenticated;
GRANT SELECT ON TABLE public.commerce_payment_settings TO authenticated;
GRANT SELECT ON TABLE public.quote_inbox_recipients TO authenticated;

DROP POLICY IF EXISTS "quotations_select_own_or_staff" ON public.customer_quotations;
CREATE POLICY "quotations_select_own_or_staff"
  ON public.customer_quotations FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL AND (user_id = auth.uid() OR public.is_staff()));

DROP POLICY IF EXISTS "quotation_lines_select_own_or_staff" ON public.customer_quotation_lines;
CREATE POLICY "quotation_lines_select_own_or_staff"
  ON public.customer_quotation_lines FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.customer_quotations q
      WHERE q.id = quotation_id
        AND (q.user_id = auth.uid() OR public.is_staff())
    )
  );

DROP POLICY IF EXISTS "purchases_select_own_or_staff" ON public.customer_purchases;
CREATE POLICY "purchases_select_own_or_staff"
  ON public.customer_purchases FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL AND (user_id = auth.uid() OR public.is_staff()));

DROP POLICY IF EXISTS "payment_settings_select_auth" ON public.commerce_payment_settings;
CREATE POLICY "payment_settings_select_auth"
  ON public.commerce_payment_settings FOR SELECT TO authenticated
  USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "quote_inbox_select_staff" ON public.quote_inbox_recipients;
CREATE POLICY "quote_inbox_select_staff"
  ON public.quote_inbox_recipients FOR SELECT TO authenticated
  USING (public.is_staff());

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
    BEGIN
      ALTER PUBLICATION supabase_realtime ADD TABLE public.customer_quotations;
    EXCEPTION
      WHEN duplicate_object THEN NULL;
    END;
  END IF;
END $$;
