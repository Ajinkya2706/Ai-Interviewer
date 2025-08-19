-- Database Schema Fixes for Match Fox v3
-- Run these commands in your Supabase SQL Editor

-- 1. First, let's check if the tables exist and their current structure
-- You can run this to see your current schema:
-- SELECT table_name, column_name, data_type 
-- FROM information_schema.columns 
-- WHERE table_schema = 'public' 
-- AND table_name IN ('resumes', 'interviews', 'interview_attempts')
-- ORDER BY table_name, ordinal_position;

-- 2. If you need to recreate the resumes table with correct structure:
DROP TABLE IF EXISTS public.resumes CASCADE;

CREATE TABLE public.resumes (
  id           UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id      TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  content      JSONB,
  template_id  TEXT,
  is_active    BOOLEAN NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 3. If you need to recreate the interviews table with correct structure:
DROP TABLE IF EXISTS public.interview_attempts CASCADE;
DROP TABLE IF EXISTS public.interviews CASCADE;

CREATE TABLE public.interviews (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id        TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
  job_id         UUID REFERENCES public.jobs(id) ON DELETE SET NULL,
  title          TEXT NOT NULL,
  description    TEXT,
  difficulty     TEXT,
  duration       INTEGER,
  questions      JSONB,
  status         TEXT NOT NULL DEFAULT 'draft',
  interview_type TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Recreate interview_attempts table:
CREATE TABLE public.interview_attempts (
  id             UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  interview_id   UUID NOT NULL REFERENCES public.interviews(id) ON DELETE CASCADE,
  user_id        TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
  answers        JSONB,
  score          INTEGER,
  feedback       TEXT,
  duration_taken INTEGER,
  status         TEXT NOT NULL DEFAULT 'in_progress',
  started_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at   TIMESTAMPTZ,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5. Enable RLS on the tables:
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_attempts ENABLE ROW LEVEL SECURITY;

-- 6. Create RLS policies:
-- Resumes policies
CREATE POLICY "Resumes: own rows only"
  ON public.resumes FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- Interviews policies
CREATE POLICY "Interviews: own rows only"
  ON public.interviews FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- Interview attempts policies
CREATE POLICY "InterviewAttempts: own rows only"
  ON public.interview_attempts FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- 7. Create triggers for updated_at:
CREATE TRIGGER trg_resumes_updated_at
  BEFORE UPDATE ON public.resumes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_interviews_updated_at
  BEFORE UPDATE ON public.interviews
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_interview_attempts_updated_at
  BEFORE UPDATE ON public.interview_attempts
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 8. Insert some sample data for testing (optional):
-- INSERT INTO public.interviews (user_id, title, description, difficulty, duration, status, interview_type)
-- VALUES 
--   ('your_clerk_user_id_here', 'Frontend Developer Interview', 'React and JavaScript focused interview', 'medium', 30, 'draft', 'technical');

-- INSERT INTO public.resumes (user_id, title, content, template_id)
-- VALUES 
--   ('your_clerk_user_id_here', 'My Resume', '{"sections": []}', 'template1');

-- 9. Verify the tables were created correctly:
-- SELECT * FROM public.resumes LIMIT 5;
-- SELECT * FROM public.interviews LIMIT 5;
-- SELECT * FROM public.interview_attempts LIMIT 5; 