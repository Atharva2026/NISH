-- Run this query in your Supabase SQL Editor to check current table structure
SELECT column_name, data_type, is_nullable, column_default
FROM information_schema.columns
WHERE table_name = 'registrations'
ORDER BY ordinal_position;

-- If you want to see the actual table schema:
\d registrations;
