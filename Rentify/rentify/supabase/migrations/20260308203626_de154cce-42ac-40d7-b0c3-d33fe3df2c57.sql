
-- Drop the old check constraint and add updated one with new workflow statuses
ALTER TABLE public.bookings DROP CONSTRAINT IF EXISTS bookings_status_check;
ALTER TABLE public.bookings ADD CONSTRAINT bookings_status_check 
  CHECK (status IN ('new', 'pending', 'confirmed', 'cancelled', 'completed', 'vendor_accepted', 'commission_pending', 'fully_confirmed'));
