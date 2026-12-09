-- Recorrido de una compra ya pagada.
-- warehouse: el pago está verificado y el pedido se prepara en almacén.
-- in_transit: HTL lo marcó en proceso de entrega.
-- delivered: el pedido llegó.

ALTER TABLE public.customer_purchases
  ADD COLUMN IF NOT EXISTS fulfillment_stage text NOT NULL DEFAULT 'warehouse';

ALTER TABLE public.customer_purchases
  ADD COLUMN IF NOT EXISTS fulfillment_carrier text;

ALTER TABLE public.customer_purchases
  ADD COLUMN IF NOT EXISTS fulfillment_tracking text;

ALTER TABLE public.customer_purchases
  ADD COLUMN IF NOT EXISTS fulfillment_eta date;

ALTER TABLE public.customer_purchases
  ADD COLUMN IF NOT EXISTS fulfillment_note text;

ALTER TABLE public.customer_purchases
  ADD COLUMN IF NOT EXISTS fulfillment_updated_at timestamptz;

ALTER TABLE public.customer_purchases
  DROP CONSTRAINT IF EXISTS customer_purchases_fulfillment_stage_check;

ALTER TABLE public.customer_purchases
  ADD CONSTRAINT customer_purchases_fulfillment_stage_check
  CHECK (fulfillment_stage IN ('warehouse', 'in_transit', 'delivered'));
