-- Create storage bucket for vehicle images
INSERT INTO storage.buckets (id, name, public) VALUES ('vehicle-images', 'vehicle-images', true);

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload vehicle images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'vehicle-images');

-- Allow public read
CREATE POLICY "Public can view vehicle images"
ON storage.objects FOR SELECT TO public
USING (bucket_id = 'vehicle-images');

-- Allow owners to delete their uploads
CREATE POLICY "Users can delete own vehicle images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'vehicle-images' AND (storage.foldername(name))[1] = auth.uid()::text);