CREATE POLICY "Vendors can update bookings for their vehicles"
ON public.bookings
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM vehicles
    WHERE vehicles.id = bookings.vehicle_id
    AND vehicles.vendor_id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM vehicles
    WHERE vehicles.id = bookings.vehicle_id
    AND vehicles.vendor_id = auth.uid()
  )
);