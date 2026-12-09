-- =============================================================================
-- Fase 5 Staff/Cliente — Descuentos especiales, activación, notifs, prefs UI
-- Ejecutar en SQL Editor tras 009_staff_discount_codes.sql.
-- =============================================================================

-- ---------------------------------------------------------------------------
-- Especiales: columna de activación por el cliente
-- ---------------------------------------------------------------------------
ALTER TABLE public.user_special_discounts
  ADD COLUMN IF NOT EXISTS activated_at TIMESTAMPTZ;

COMMENT ON COLUMN public.user_special_discounts.activated_at IS
  'NULL = disponible sin activar. Timestamp = el cliente lo activó para cotizar.';

-- Preferencias de apariencia sincronizadas con localStorage
ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS theme_mode TEXT NOT NULL DEFAULT 'dark'
    CHECK (theme_mode IN ('dark', 'light'));

ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS accent_mode TEXT NOT NULL DEFAULT 'coral'
    CHECK (accent_mode IN ('coral', 'neon'));

-- ---------------------------------------------------------------------------
-- RLS staff CRUD especiales
-- ---------------------------------------------------------------------------
GRANT SELECT, INSERT, UPDATE ON TABLE public.user_special_discounts TO authenticated;

DROP POLICY IF EXISTS "special_discounts_select_staff" ON public.user_special_discounts;
CREATE POLICY "special_discounts_select_staff" ON public.user_special_discounts
  FOR SELECT TO authenticated
  USING (public.is_staff());

DROP POLICY IF EXISTS "special_discounts_insert_staff" ON public.user_special_discounts;
CREATE POLICY "special_discounts_insert_staff" ON public.user_special_discounts
  FOR INSERT TO authenticated
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "special_discounts_update_staff" ON public.user_special_discounts;
CREATE POLICY "special_discounts_update_staff" ON public.user_special_discounts
  FOR UPDATE TO authenticated
  USING (public.is_staff())
  WITH CHECK (public.is_staff());

-- Cliente ve disponibles (staff active) propios, activados o no
DROP POLICY IF EXISTS "special_discounts_select_own" ON public.user_special_discounts;
CREATE POLICY "special_discounts_select_own" ON public.user_special_discounts
  FOR SELECT TO authenticated
  USING (auth.uid() = user_id AND active = true);

-- ---------------------------------------------------------------------------
-- Activar especial (solo activated_at; no permite alterar %)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.activate_user_special_discount(p_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user UUID := auth.uid();
  v_row public.user_special_discounts%ROWTYPE;
BEGIN
  IF v_user IS NULL THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_authenticated');
  END IF;

  SELECT * INTO v_row
  FROM public.user_special_discounts
  WHERE id = p_id AND user_id = v_user
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF v_row.active IS NOT TRUE THEN
    RETURN jsonb_build_object('ok', false, 'error', 'inactive');
  END IF;

  IF v_row.expires_at IS NOT NULL AND v_row.expires_at < now() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'expired');
  END IF;

  IF v_row.activated_at IS NOT NULL THEN
    RETURN jsonb_build_object(
      'ok', true,
      'already', true,
      'discount_percent', v_row.discount_percent,
      'title', v_row.title
    );
  END IF;

  UPDATE public.user_special_discounts
  SET activated_at = now()
  WHERE id = p_id;

  RETURN jsonb_build_object(
    'ok', true,
    'already', false,
    'discount_percent', v_row.discount_percent,
    'title', v_row.title
  );
END;
$$;

REVOKE ALL ON FUNCTION public.activate_user_special_discount(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.activate_user_special_discount(UUID) TO authenticated;

-- ---------------------------------------------------------------------------
-- Insertar notificación (staff) — bypasa RLS de notifications
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.staff_insert_notification(
  p_user_id UUID,
  p_type TEXT,
  p_title TEXT,
  p_message TEXT,
  p_link TEXT DEFAULT NULL
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_id UUID;
BEGIN
  IF NOT public.is_staff() THEN
    RAISE EXCEPTION 'not_staff';
  END IF;

  IF p_type NOT IN (
    'offer', 'discount', 'product', 'solution', 'blog', 'system', 'order'
  ) THEN
    RAISE EXCEPTION 'invalid_type';
  END IF;

  INSERT INTO public.notifications (user_id, type, title, message, link)
  VALUES (p_user_id, p_type, p_title, p_message, p_link)
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.staff_insert_notification(UUID, TEXT, TEXT, TEXT, TEXT)
  FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.staff_insert_notification(UUID, TEXT, TEXT, TEXT, TEXT)
  TO authenticated;

-- ---------------------------------------------------------------------------
-- Notificar oferta al crear/activar (respeta preferencias)
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.staff_notify_offer(p_offer_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_offer public.offers%ROWTYPE;
  v_title TEXT;
  v_msg TEXT;
  v_link TEXT := '/cuenta/panel/ofertas';
  v_count INTEGER := 0;
BEGIN
  IF NOT public.is_staff() THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_staff');
  END IF;

  SELECT * INTO v_offer FROM public.offers WHERE id = p_offer_id;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('ok', false, 'error', 'not_found');
  END IF;

  IF v_offer.active IS NOT TRUE THEN
    RETURN jsonb_build_object('ok', true, 'skipped', true, 'reason', 'inactive');
  END IF;

  v_title := 'Nueva oferta disponible';
  v_msg := format(
    '%s — %s%% de descuento.',
    v_offer.title,
    trim(to_char(v_offer.discount_percent, '999990.##'))
  );

  IF v_offer.scope = 'personal' AND v_offer.user_id IS NOT NULL THEN
    IF EXISTS (
      SELECT 1 FROM public.user_preferences up
      WHERE up.user_id = v_offer.user_id
        AND up.notify_product_offers = true
    ) OR NOT EXISTS (
      SELECT 1 FROM public.user_preferences up WHERE up.user_id = v_offer.user_id
    ) THEN
      INSERT INTO public.notifications (user_id, type, title, message, link)
      VALUES (v_offer.user_id, 'offer', v_title, v_msg, v_link);
      v_count := 1;
    END IF;
  ELSIF v_offer.scope = 'global' THEN
    INSERT INTO public.notifications (user_id, type, title, message, link)
    SELECT p.id, 'offer', v_title, v_msg, v_link
    FROM public.profiles p
    LEFT JOIN public.user_preferences up ON up.user_id = p.id
    WHERE COALESCE(up.notify_product_offers, true) = true;
    GET DIAGNOSTICS v_count = ROW_COUNT;
  END IF;

  RETURN jsonb_build_object('ok', true, 'notified', v_count);
END;
$$;

REVOKE ALL ON FUNCTION public.staff_notify_offer(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.staff_notify_offer(UUID) TO authenticated;
