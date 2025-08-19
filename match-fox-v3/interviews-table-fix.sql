-- Add missing columns to interviews table for frontend compatibility
-- Run this in your Supabase SQL Editor

-- Add missing columns to interviews table
ALTER TABLE public.interviews 
ADD COLUMN IF NOT EXISTS interview_name TEXT,
ADD COLUMN IF NOT EXISTS company TEXT DEFAULT 'Company',
ADD COLUMN IF NOT EXISTS company_logo TEXT,
ADD COLUMN IF NOT EXISTS position TEXT DEFAULT 'Position',
ADD COLUMN IF NOT EXISTS location TEXT DEFAULT 'Location',
ADD COLUMN IF NOT EXISTS interview_style TEXT,
ADD COLUMN IF NOT EXISTS job_description TEXT,
ADD COLUMN IF NOT EXISTS interview_link TEXT,
ADD COLUMN IF NOT EXISTS expiry_date TIMESTAMPTZ,
ADD COLUMN IF NOT EXISTS interview_time INTEGER DEFAULT 30;

-- Update existing records to have default values
UPDATE public.interviews 
SET 
  interview_name = COALESCE(interview_name, title),
  company = COALESCE(company, 'Company'),
  position = COALESCE(position, 'Position'),
  location = COALESCE(location, 'Location'),
  interview_style = COALESCE(interview_style, interview_type),
  job_description = COALESCE(job_description, description),
  interview_time = COALESCE(interview_time, duration)
WHERE interview_name IS NULL OR company IS NULL OR position IS NULL;

-- Add missing columns to interview_attempts table
ALTER TABLE public.interview_attempts 
ADD COLUMN IF NOT EXISTS interview_attempt JSONB,
ADD COLUMN IF NOT EXISTS chat_conversation JSONB;

-- Add missing columns to reports table for better compatibility
ALTER TABLE public.reports 
ADD COLUMN IF NOT EXISTS score INTEGER,
ADD COLUMN IF NOT EXISTS recommendation TEXT,
ADD COLUMN IF NOT EXISTS report JSONB,
ADD COLUMN IF NOT EXISTS duration INTEGER;

-- Update reports table to map existing columns to new ones
UPDATE public.reports 
SET 
  score = overall_score,
  recommendation = recommendations,
  report = report_data
WHERE score IS NULL OR recommendation IS NULL OR report IS NULL;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_interviews_user_id ON public.interviews(user_id);
CREATE INDEX IF NOT EXISTS idx_interview_attempts_user_id ON public.interview_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_user_id ON public.reports(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_attempt_id ON public.reports(interview_attempt_id);

-- Verify the changes
SELECT 
  column_name, 
  data_type, 
  is_nullable 
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name = 'interviews' 
ORDER BY ordinal_position; 