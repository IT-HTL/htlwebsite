-- El comprobante no marca la compra como pagada.
-- verifying: el cliente ya subió la captura y un vendedor debe validarla.
-- in_delivery: el vendedor ya validó el pago y la compra va en proceso de entrega.

ALTER TABLE public.customer_purchases
  DROP CONSTRAINT IF EXISTS customer_purchases_status_check;

UPDATE public.customer_purchases
SET status = 'verifying'
WHERE status = 'paid';

ALTER TABLE public.customer_purchases
  ADD CONSTRAINT customer_purchases_status_check
  CHECK (status IN ('pending_payment', 'verifying', 'in_delivery'));
