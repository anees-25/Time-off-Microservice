
-- Add commission columns to bookings
ALTER TABLE public.bookings 
  ADD COLUMN commission_amount numeric DEFAULT 0,
  ADD COLUMN payment_status text DEFAULT 'pending_vendor_payment';

-- Update status column to support new workflow statuses
-- Existing values: pending, confirmed, cancelled, completed
-- New values: new, vendor_accepted, commission_pending, fully_confirmed
-- We'll update default to 'new' for new bookings
ALTER TABLE public.bookings ALTER COLUMN status SET DEFAULT 'new';

-- Update existing 'pending' bookings to 'new'
UPDATE public.bookings SET status = 'new' WHERE status = 'pending';
