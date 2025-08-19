-- Add missing columns to resumes table for frontend compatibility
-- Run this in your Supabase SQL Editor

-- Add missing columns to resumes table
ALTER TABLE public.resumes 
ADD COLUMN IF NOT EXISTS file_name TEXT,
ADD COLUMN IF NOT EXISTS file_type TEXT,
ADD COLUMN IF NOT EXISTS html_content TEXT,
ADD COLUMN IF NOT EXISTS uploaded_at TIMESTAMPTZ DEFAULT NOW();

-- Update existing records to have default values
UPDATE public.resumes 
SET 
  file_name = COALESCE(file_name, title),
  file_type = COALESCE(file_type, 'PDF'),
  uploaded_at = COALESCE(uploaded_at, created_at)
WHERE file_name IS NULL OR file_type IS NULL OR uploaded_at IS NULL;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_resumes_user_id ON public.resumes(user_id);
CREATE INDEX IF NOT EXISTS idx_resumes_uploaded_at ON public.resumes(uploaded_at);

-- Verify the changes
SELECT 
  column_name, 
  data_type, 
  is_nullable 
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'resumes' 
ORDER BY ordinal_position;

-- Insert sample data for testing (optional)
-- INSERT INTO public.resumes (user_id, title, file_name, file_type, html_content, content, template_id)
-- VALUES 
--   ('your_clerk_user_id_here', 'Sample Resume', 'sample-resume.pdf', 'PDF', '<html><body><h1>Sample Resume</h1></body></html>', '{"sections": []}', 'template1'); 