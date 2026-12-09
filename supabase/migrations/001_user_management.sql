-- =============================================================================
-- HTL Website — Gestión de usuarios/clientes (Supabase Auth + PostgreSQL + RLS)
-- Ejecutar en el SQL Editor de Supabase o vía CLI: supabase db push
-- =============================================================================

-- Extensiones
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ---------------------------------------------------------------------------
-- Perfiles (vinculados 1:1 a auth.users)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  public_client_id TEXT UNIQUE,
  category TEXT NOT NULL CHECK (category IN ('personal', 'business')),
  email TEXT NOT NULL,
  phone TEXT,
  -- B2C
  first_name TEXT,
  last_name TEXT,
  birth_date DATE,
  -- B2B
  company_name TEXT,
  legal_name TEXT,
  department TEXT,
  tax_id TEXT,
  tax_regime TEXT,
  fiscal_address TEXT,
  cfdi_use TEXT,
  corporate_contact_id TEXT,
  corporate_email TEXT,
  corporate_phone TEXT,
  corporate_ext TEXT,
  -- Estado
  account_status TEXT NOT NULL DEFAULT 'pending'
    CHECK (account_status IN ('active', 'pending')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS profiles_public_client_id_idx
  ON public.profiles (public_client_id);
CREATE INDEX IF NOT EXISTS profiles_category_idx
  ON public.profiles (category);

-- Contador para ID público HTL-CL-####
CREATE SEQUENCE IF NOT EXISTS public.client_public_id_seq START 1000;

CREATE OR REPLACE FUNCTION public.generate_public_client_id()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.public_client_id IS NULL OR NEW.public_client_id = '' THEN
    NEW.public_client_id :=
      'HTL-CL-' || lpad(nextval('public.client_public_id_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_public_client_id ON public.profiles;
CREATE TRIGGER trg_profiles_public_client_id
  BEFORE INSERT ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.generate_public_client_id();

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_profiles_updated_at ON public.profiles;
CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Al crear usuario en Auth, crear perfil base desde metadata de registro
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  m JSONB := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb);
  cat TEXT := COALESCE(m->>'category', 'personal');
BEGIN
  INSERT INTO public.profiles (
    id, category, email, phone,
    first_name, last_name, birth_date,
    company_name, legal_name, department, tax_id, tax_regime,
    fiscal_address, cfdi_use, corporate_contact_id,
    corporate_email, corporate_phone, corporate_ext,
    account_status
  ) VALUES (
    NEW.id,
    CASE WHEN cat = 'business' THEN 'business' ELSE 'personal' END,
    COALESCE(NEW.email, m->>'email', ''),
    NULLIF(m->>'phone', ''),
    NULLIF(m->>'first_name', ''),
    NULLIF(m->>'last_name', ''),
    NULLIF(m->>'birth_date', '')::date,
    NULLIF(m->>'company_name', ''),
    NULLIF(m->>'legal_name', ''),
    NULLIF(m->>'department', ''),
    NULLIF(m->>'tax_id', ''),
    NULLIF(m->>'tax_regime', ''),
    NULLIF(m->>'fiscal_address', ''),
    NULLIF(m->>'cfdi_use', ''),
    NULLIF(m->>'corporate_contact_id', ''),
    NULLIF(m->>'corporate_email', ''),
    NULLIF(m->>'corporate_phone', ''),
    NULLIF(m->>'corporate_ext', ''),
    CASE WHEN NEW.email_confirmed_at IS NOT NULL THEN 'active' ELSE 'pending' END
  )
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_preferences (user_id, language)
  VALUES (NEW.id, COALESCE(NULLIF(m->>'language', ''), 'es'))
  ON CONFLICT (user_id) DO NOTHING;

  -- Dirección inicial B2C si vino en metadata
  IF cat = 'personal'
     AND NULLIF(m->>'postal_code', '') IS NOT NULL
     AND NULLIF(m->>'city', '') IS NOT NULL
     AND NULLIF(m->>'street', '') IS NOT NULL THEN
    INSERT INTO public.shipping_addresses (
      user_id, full_name, postal_code, city, street,
      exterior_number, interior_number, neighborhood, country,
      is_default, visible_in_cart
    ) VALUES (
      NEW.id,
      trim(both FROM concat_ws(' ', m->>'first_name', m->>'last_name')),
      m->>'postal_code',
      m->>'city',
      m->>'street',
      COALESCE(NULLIF(m->>'exterior_number', ''), 'S/N'),
      NULLIF(m->>'interior_number', ''),
      NULLIF(m->>'neighborhood', ''),
      'México',
      true,
      true
    );
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auth_user_created ON auth.users;
CREATE TRIGGER trg_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- Al verificar email, marcar cuenta activa
CREATE OR REPLACE FUNCTION public.handle_auth_user_verified()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.email_confirmed_at IS NOT NULL THEN
    UPDATE public.profiles
    SET account_status = 'active', updated_at = now()
    WHERE id = NEW.id AND account_status = 'pending';
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_auth_user_verified ON auth.users;
CREATE TRIGGER trg_auth_user_verified
  AFTER UPDATE OF email_confirmed_at ON auth.users
  FOR EACH ROW
  WHEN (OLD.email_confirmed_at IS NULL AND NEW.email_confirmed_at IS NOT NULL)
  EXECUTE FUNCTION public.handle_auth_user_verified();

-- ---------------------------------------------------------------------------
-- Direcciones de envío
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.shipping_addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  label TEXT,
  full_name TEXT NOT NULL,
  postal_code TEXT NOT NULL,
  city TEXT NOT NULL,
  street TEXT NOT NULL,
  exterior_number TEXT NOT NULL,
  interior_number TEXT,
  neighborhood TEXT,
  country TEXT NOT NULL DEFAULT 'México',
  is_default BOOLEAN NOT NULL DEFAULT false,
  visible_in_cart BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS shipping_addresses_user_id_idx
  ON public.shipping_addresses (user_id);

DROP TRIGGER IF EXISTS trg_shipping_addresses_updated_at ON public.shipping_addresses;
CREATE TRIGGER trg_shipping_addresses_updated_at
  BEFORE UPDATE ON public.shipping_addresses
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Solo una dirección predeterminada / visible por usuario
CREATE OR REPLACE FUNCTION public.enforce_exclusive_address_flags()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.is_default IS TRUE THEN
    UPDATE public.shipping_addresses
    SET is_default = false
    WHERE user_id = NEW.user_id AND id <> NEW.id AND is_default = true;
  END IF;
  IF NEW.visible_in_cart IS TRUE THEN
    UPDATE public.shipping_addresses
    SET visible_in_cart = false
    WHERE user_id = NEW.user_id AND id <> NEW.id AND visible_in_cart = true;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_exclusive_address_flags ON public.shipping_addresses;
CREATE TRIGGER trg_exclusive_address_flags
  BEFORE INSERT OR UPDATE OF is_default, visible_in_cart ON public.shipping_addresses
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_exclusive_address_flags();

-- ---------------------------------------------------------------------------
-- Preferencias de usuario
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_preferences (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  language TEXT NOT NULL DEFAULT 'es' CHECK (language IN ('es', 'en')),
  notify_product_offers BOOLEAN NOT NULL DEFAULT true,
  notify_global_discounts BOOLEAN NOT NULL DEFAULT true,
  notify_special_discounts BOOLEAN NOT NULL DEFAULT true,
  notify_new_products BOOLEAN NOT NULL DEFAULT true,
  notify_solutions BOOLEAN NOT NULL DEFAULT true,
  notify_blog_global BOOLEAN NOT NULL DEFAULT true,
  notify_blog_news BOOLEAN NOT NULL DEFAULT true,
  notify_blog_reports BOOLEAN NOT NULL DEFAULT true,
  notify_blog_certifies BOOLEAN NOT NULL DEFAULT true,
  notify_blog_events BOOLEAN NOT NULL DEFAULT true,
  smart_recommendations BOOLEAN NOT NULL DEFAULT false,
  analytics_consent BOOLEAN NOT NULL DEFAULT false,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

DROP TRIGGER IF EXISTS trg_user_preferences_updated_at ON public.user_preferences;
CREATE TRIGGER trg_user_preferences_updated_at
  BEFORE UPDATE ON public.user_preferences
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Wishlist / favoritos
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.wishlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_source TEXT NOT NULL CHECK (product_source IN ('htl', 'tme')),
  product_id TEXT NOT NULL,
  product_sku TEXT,
  product_name TEXT NOT NULL,
  product_brand TEXT,
  product_image TEXT,
  product_mpn TEXT,
  product_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_source, product_id)
);

CREATE INDEX IF NOT EXISTS wishlist_items_user_id_idx
  ON public.wishlist_items (user_id);

-- ---------------------------------------------------------------------------
-- Notificaciones
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type TEXT NOT NULL CHECK (type IN (
    'offer', 'discount', 'product', 'solution', 'blog', 'system', 'order'
  )),
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  link TEXT,
  read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS notifications_user_id_idx
  ON public.notifications (user_id);
CREATE INDEX IF NOT EXISTS notifications_unread_idx
  ON public.notifications (user_id, read) WHERE read = false;

-- ---------------------------------------------------------------------------
-- Ofertas (globales y personalizadas)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  discount_percent NUMERIC(5,2) NOT NULL CHECK (discount_percent > 0 AND discount_percent <= 100),
  scope TEXT NOT NULL CHECK (scope IN ('global', 'personal')),
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  product_ref TEXT,
  expires_at TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT offers_personal_needs_user CHECK (
    (scope = 'global' AND user_id IS NULL) OR
    (scope = 'personal' AND user_id IS NOT NULL)
  )
);

CREATE INDEX IF NOT EXISTS offers_scope_idx ON public.offers (scope, active);
CREATE INDEX IF NOT EXISTS offers_user_id_idx ON public.offers (user_id);

-- ---------------------------------------------------------------------------
-- Códigos de descuento
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.discount_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  description TEXT,
  discount_percent NUMERIC(5,2) NOT NULL CHECK (discount_percent > 0 AND discount_percent <= 100),
  expires_at TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT true,
  max_redemptions INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.user_discount_codes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  discount_code_id UUID NOT NULL REFERENCES public.discount_codes(id) ON DELETE CASCADE,
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, discount_code_id)
);

CREATE INDEX IF NOT EXISTS user_discount_codes_user_id_idx
  ON public.user_discount_codes (user_id);

-- ---------------------------------------------------------------------------
-- Descuentos especiales asignados al usuario
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.user_special_discounts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  discount_percent NUMERIC(5,2) NOT NULL,
  expires_at TIMESTAMPTZ,
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS user_special_discounts_user_id_idx
  ON public.user_special_discounts (user_id);

-- ---------------------------------------------------------------------------
-- Historial de transacciones / pedidos (estructura lista para e-commerce)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  order_number TEXT UNIQUE,
  status TEXT NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'processing', 'shipped', 'in_transit', 'delivered', 'cancelled', 'returned')),
  total_amount NUMERIC(12,2),
  currency TEXT DEFAULT 'MXN',
  tracking_code TEXT,
  tracking_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS orders_user_id_idx ON public.orders (user_id);

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TABLE IF NOT EXISTS public.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_source TEXT,
  product_id TEXT,
  product_name TEXT NOT NULL,
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC(12,2)
);

-- ---------------------------------------------------------------------------
-- Métricas de comportamiento (opt-in)
-- ---------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.behavior_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN (
    'page_view', 'click', 'search', 'cart_abandon', 'product_view', 'wishlist_add'
  )),
  path TEXT,
  meta JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS behavior_events_user_id_idx
  ON public.behavior_events (user_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shipping_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.wishlist_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.offers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_special_discounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.behavior_events ENABLE ROW LEVEL SECURITY;

-- Profiles
DROP POLICY IF EXISTS "profiles_select_own" ON public.profiles;
CREATE POLICY "profiles_select_own" ON public.profiles
  FOR SELECT TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- Shipping addresses
DROP POLICY IF EXISTS "addresses_all_own" ON public.shipping_addresses;
CREATE POLICY "addresses_all_own" ON public.shipping_addresses
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Preferences
DROP POLICY IF EXISTS "prefs_all_own" ON public.user_preferences;
CREATE POLICY "prefs_all_own" ON public.user_preferences
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Wishlist
DROP POLICY IF EXISTS "wishlist_all_own" ON public.wishlist_items;
CREATE POLICY "wishlist_all_own" ON public.wishlist_items
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Notifications
DROP POLICY IF EXISTS "notifications_select_own" ON public.notifications;
CREATE POLICY "notifications_select_own" ON public.notifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "notifications_update_own" ON public.notifications;
CREATE POLICY "notifications_update_own" ON public.notifications
  FOR UPDATE TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- Offers: globales activas + personales del usuario
DROP POLICY IF EXISTS "offers_select_visible" ON public.offers;
CREATE POLICY "offers_select_visible" ON public.offers
  FOR SELECT TO authenticated
  USING (
    active = true AND (
      scope = 'global' OR (scope = 'personal' AND user_id = auth.uid())
    )
  );

-- Discount codes: lectura de códigos activos (validación al canjear)
DROP POLICY IF EXISTS "discount_codes_select_active" ON public.discount_codes;
CREATE POLICY "discount_codes_select_active" ON public.discount_codes
  FOR SELECT TO authenticated USING (active = true);

DROP POLICY IF EXISTS "user_discount_codes_all_own" ON public.user_discount_codes;
CREATE POLICY "user_discount_codes_all_own" ON public.user_discount_codes
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "special_discounts_select_own" ON public.user_special_discounts;
CREATE POLICY "special_discounts_select_own" ON public.user_special_discounts
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id AND active = true);

-- Orders
DROP POLICY IF EXISTS "orders_select_own" ON public.orders;
CREATE POLICY "orders_select_own" ON public.orders
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "order_items_select_own" ON public.order_items;
CREATE POLICY "order_items_select_own" ON public.order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id = auth.uid()
    )
  );

-- Behavior
DROP POLICY IF EXISTS "behavior_all_own" ON public.behavior_events;
CREATE POLICY "behavior_all_own" ON public.behavior_events
  FOR ALL TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Función auxiliar: canjear código de descuento
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.redeem_discount_code(p_code TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_dc public.discount_codes%ROWTYPE;
  v_count INTEGER;
BEGIN
  IF v_user IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  SELECT * INTO v_dc
  FROM public.discount_codes
  WHERE upper(code) = upper(trim(p_code)) AND active = true
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'invalid_code');
  END IF;

  IF v_dc.expires_at IS NOT NULL AND v_dc.expires_at < now() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;

  IF EXISTS (
    SELECT 1 FROM public.user_discount_codes
    WHERE user_id = v_user AND discount_code_id = v_dc.id
  ) THEN
    RETURN jsonb_build_object('ok', false, 'error', 'already_redeemed');
  END IF;

  IF v_dc.max_redemptions IS NOT NULL THEN
    SELECT count(*) INTO v_count
    FROM public.user_discount_codes WHERE discount_code_id = v_dc.id;
    IF v_count >= v_dc.max_redemptions THEN
      RETURN jsonb_build_object('ok', false, 'error', 'max_redemptions');
    END IF;
  END IF;

  INSERT INTO public.user_discount_codes (user_id, discount_code_id)
  VALUES (v_user, v_dc.id);

  RETURN jsonb_build_object(
    'ok', true,
    'code', v_dc.code,
    'discount_percent', v_dc.discount_percent,
    'description', v_dc.description
  );
END;
$$;

GRANT EXECUTE ON FUNCTION public.redeem_discount_code(TEXT) TO authenticated;
