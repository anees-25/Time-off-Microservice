-- Drop the restrictive vendor SELECT policy and recreate as PERMISSIVE
DROP POLICY IF EXISTS "Vendors can view bookings for their vehicles" ON public.bookings;

CREATE POLICY "Vendors can view bookings for their vehicles"
ON public.bookings
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM vehicles
    WHERE vehicles.id = bookings.vehicle_id
    AND vehicles.vendor_id = auth.uid()
  )
);

-- Also fix the admin SELECT policy to be permissive
DROP POLICY IF EXISTS "Admins can view all bookings" ON public.bookings;

CREATE POLICY "Admins can view all bookings"
ON public.bookings
FOR SELECT
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));