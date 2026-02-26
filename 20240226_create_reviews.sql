-- Create reviews table
CREATE TABLE IF NOT EXISTS public.reviews (
    id SERIAL PRIMARY KEY,
    rating INTEGER,
    title TEXT,
    content TEXT,
    author TEXT,
    date DATE,
    helpful_votes INTEGER,
    verified_purchase BOOLEAN,
    product_name TEXT DEFAULT 'Premium Wireless Earbuds Pro',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow public read access"
ON public.reviews
FOR SELECT
TO public
USING (true);

-- Allow public insert access (for indexing/demo purposes)
CREATE POLICY "Allow public insert access"
ON public.reviews
FOR INSERT
TO public
WITH CHECK (true);
