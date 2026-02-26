-- Allow public update access (required for upsert)
CREATE POLICY "Allow public update access"
ON public.reviews
FOR UPDATE
TO public
USING (true)
WITH CHECK (true);
