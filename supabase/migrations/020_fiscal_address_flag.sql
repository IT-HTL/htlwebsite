-- =============================================================================
-- Dirección fiscal exclusiva (una sola por usuario)
-- Ejecutar tras 019_fiscal_constancia.sql
-- =============================================================================

ALTER TABLE public.shipping_addresses
  ADD COLUMN IF NOT EXISTS is_fiscal BOOLEAN NOT NULL DEFAULT false;

COMMENT ON COLUMN public.shipping_addresses.is_fiscal IS
  'Marca la dirección usada para facturación. Solo una activa por usuario.';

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
  IF NEW.is_fiscal IS TRUE THEN
    UPDATE public.shipping_addresses
    SET is_fiscal = false
    WHERE user_id = NEW.user_id AND id <> NEW.id AND is_fiscal = true;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_exclusive_address_flags ON public.shipping_addresses;
CREATE TRIGGER trg_exclusive_address_flags
  BEFORE INSERT OR UPDATE OF is_default, visible_in_cart, is_fiscal
  ON public.shipping_addresses
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_exclusive_address_flags();
