-- Allow public update access (required for upsert)
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_policies 
        WHERE tablename = 'reviews' AND policyname = 'Allow public update access'
    ) THEN
        CREATE POLICY "Allow public update access"
        ON public.reviews
        FOR UPDATE
        TO public
        USING (true)
        WITH CHECK (true);
    END IF;
END
$$;
