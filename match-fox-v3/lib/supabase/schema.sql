-- -- Supabase Database Schema for Match Fox v3
-- -- File: database/schema.sql or lib/supabase/schema.sql

-- -- Enable necessary extensions
-- CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -- Users table - stores user information from Clerk
-- CREATE TABLE users (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     clerk_id VARCHAR(255) UNIQUE NOT NULL, -- Clerk user ID
--     email VARCHAR(255),
--     first_name VARCHAR(255),
--     last_name VARCHAR(255),
--     profile_image VARCHAR(500),
--     phone VARCHAR(20),
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
--     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
-- );

-- -- Usage table - tracks user credits and usage
-- CREATE TABLE usage (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     user_id VARCHAR(255) REFERENCES users(clerk_id) ON DELETE CASCADE,
--     credits_remaining INTEGER DEFAULT 0,
--     credits_purchased INTEGER DEFAULT 0,
--     interviews_taken INTEGER DEFAULT 0,
--     reports_generated INTEGER DEFAULT 0,
--     resume_generations INTEGER DEFAULT 0,
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
--     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
-- );

-- -- Jobs table - stores job postings
-- CREATE TABLE jobs (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     user_id VARCHAR(255) REFERENCES users(clerk_id) ON DELETE CASCADE,
--     title VARCHAR(500) NOT NULL,
--     company VARCHAR(255),
--     description TEXT,
--     requirements TEXT,
--     salary_range VARCHAR(100),
--     location VARCHAR(255),
--     job_type VARCHAR(50), -- full-time, part-time, contract, etc.
--     experience_level VARCHAR(50), -- entry, mid, senior, etc.
--     logo_url VARCHAR(500),
--     is_active BOOLEAN DEFAULT true,
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
--     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
-- );

-- -- Interviews table - stores interview sessions
-- CREATE TABLE interviews (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     user_id VARCHAR(255) REFERENCES users(clerk_id) ON DELETE CASCADE,
--     job_id UUID REFERENCES jobs(id) ON DELETE SET NULL,
--     title VARCHAR(500) NOT NULL,
--     description TEXT,
--     difficulty VARCHAR(50), -- easy, medium, hard
--     duration INTEGER, -- in minutes
--     questions JSONB, -- store questions as JSON array
--     status VARCHAR(50) DEFAULT 'draft', -- draft, active, completed, archived
--     interview_type VARCHAR(100), -- technical, behavioral, mixed, etc.
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
--     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
-- );

-- -- Interview attempts table - tracks user attempts at interviews
-- CREATE TABLE interview_attempts (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     interview_id UUID REFERENCES interviews(id) ON DELETE CASCADE,
--     user_id VARCHAR(255) REFERENCES users(clerk_id) ON DELETE CASCADE,
--     answers JSONB, -- store answers as JSON
--     score INTEGER,
--     feedback TEXT,
--     duration_taken INTEGER, -- actual time taken in minutes
--     status VARCHAR(50) DEFAULT 'in_progress', -- in_progress, completed, abandoned
--     started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
--     completed_at TIMESTAMP WITH TIME ZONE,
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
-- );

-- -- Reports table - stores generated reports
-- CREATE TABLE reports (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     user_id VARCHAR(255) REFERENCES users(clerk_id) ON DELETE CASCADE,
--     interview_attempt_id UUID REFERENCES interview_attempts(id) ON DELETE CASCADE,
--     report_data JSONB, -- store full report as JSON
--     overall_score INTEGER,
--     strengths TEXT,
--     weaknesses TEXT,
--     recommendations TEXT,
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
-- );

-- -- Resumes table - stores user resumes
-- CREATE TABLE resumes (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     user_id VARCHAR(255) REFERENCES users(clerk_id) ON DELETE CASCADE,
--     title VARCHAR(255) NOT NULL,
--     content JSONB, -- store resume data as JSON
--     template_id VARCHAR(100),
--     is_active BOOLEAN DEFAULT true,
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
--     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
-- );

-- -- Payments table - track payment history
-- CREATE TABLE payments (
--     id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
--     user_id VARCHAR(255) REFERENCES users(clerk_id) ON DELETE CASCADE,
--     payment_provider VARCHAR(50), -- razorpay, paypal, stripe
--     payment_id VARCHAR(255), -- external payment ID
--     amount DECIMAL(10,2),
--     currency VARCHAR(10) DEFAULT 'USD',
--     credits_purchased INTEGER,
--     status VARCHAR(50), -- pending, completed, failed, refunded
--     payment_data JSONB, -- store additional payment info
--     created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
--     updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
-- );

-- -- Create indexes for better performance
-- CREATE INDEX idx_users_clerk_id ON users(clerk_id);
-- CREATE INDEX idx_usage_user_id ON usage(user_id);
-- CREATE INDEX idx_jobs_user_id ON jobs(user_id);
-- CREATE INDEX idx_interviews_user_id ON interviews(user_id);
-- CREATE INDEX idx_interview_attempts_user_id ON interview_attempts(user_id);
-- CREATE INDEX idx_interview_attempts_interview_id ON interview_attempts(interview_id);
-- CREATE INDEX idx_reports_user_id ON reports(user_id);
-- CREATE INDEX idx_resumes_user_id ON resumes(user_id);
-- CREATE INDEX idx_payments_user_id ON payments(user_id);

-- -- Create updated_at trigger function
-- CREATE OR REPLACE FUNCTION update_updated_at_column()
-- RETURNS TRIGGER AS $$
-- BEGIN
--     NEW.updated_at = NOW();
--     RETURN NEW;
-- END;
-- $$ language 'plpgsql';

-- -- Apply updated_at triggers to relevant tables
-- CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_usage_updated_at BEFORE UPDATE ON usage FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_jobs_updated_at BEFORE UPDATE ON jobs FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_interviews_updated_at BEFORE UPDATE ON interviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_resumes_updated_at BEFORE UPDATE ON resumes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
-- CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- -- Row Level Security (RLS) Policies
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE usage ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE interviews ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE interview_attempts ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE resumes ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE payments ENABLE ROW LEVEL SECURITY;

-- -- Note: You'll need to create specific RLS policies based on your authentication setup
-- -- For now, we'll disable RLS to get you started, but you should implement proper policies later

-- ALTER TABLE users DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE usage DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE jobs DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE interviews DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE interview_attempts DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE reports DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE resumes DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE payments DISABLE ROW LEVEL SECURITY;


-- 1) Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2) users table
CREATE TABLE public.users (
  id            UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  clerk_id      TEXT UNIQUE NOT NULL,
  email         TEXT,
  first_name    TEXT,
  last_name     TEXT,
  profile_image TEXT,
  phone         TEXT,
  created_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- 3) usage table
CREATE TABLE public.usage (
  id                 UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id            TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
  credits_remaining  INTEGER NOT NULL DEFAULT 0,
  credits_purchased  INTEGER NOT NULL DEFAULT 0,
  interviews_taken   INTEGER NOT NULL DEFAULT 0,
  reports_generated  INTEGER NOT NULL DEFAULT 0,
  resume_generations INTEGER NOT NULL DEFAULT 0,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4) jobs table
CREATE TABLE public.jobs (
  id               UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id          TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
  title            TEXT NOT NULL,
  company          TEXT,
  description      TEXT,
  requirements     TEXT,
  salary_range     TEXT,
  location         TEXT,
  job_type         TEXT,
  experience_level TEXT,
  logo_url         TEXT,
  is_active        BOOLEAN NOT NULL DEFAULT TRUE,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 5) interviews table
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

-- 6) interview_attempts table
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

-- 7) reports table
CREATE TABLE public.reports (
  id                   UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id              TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
  interview_attempt_id UUID NOT NULL REFERENCES public.interview_attempts(id) ON DELETE CASCADE,
  report_data          JSONB,
  overall_score        INTEGER,
  strengths            TEXT,
  weaknesses           TEXT,
  recommendations      TEXT,
  created_at           TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at           TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 8) resumes table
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

-- 9) payments table
CREATE TABLE public.payments (
  id                UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id           TEXT NOT NULL REFERENCES public.users(clerk_id) ON DELETE CASCADE,
  payment_provider  TEXT,
  payment_id        TEXT,
  amount            NUMERIC(10,2),
  currency          TEXT DEFAULT 'USD',
  credits_purchased INTEGER DEFAULT 0,
  status            TEXT,
  payment_data      JSONB,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 10) Trigger function for updated_at
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 11) Attach trigger to each table
CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_usage_updated_at
  BEFORE UPDATE ON public.usage
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_jobs_updated_at
  BEFORE UPDATE ON public.jobs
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

CREATE TRIGGER trg_reports_updated_at
  BEFORE UPDATE ON public.reports
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_resumes_updated_at
  BEFORE UPDATE ON public.resumes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER trg_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- 12) Enable RLS
ALTER TABLE public.users            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usage            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobs             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews       ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.resumes          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments         ENABLE ROW LEVEL SECURITY;

-- 13) RLS Policies for users
CREATE POLICY "Users: select own row"
  ON public.users FOR SELECT
  USING ( auth.jwt() ->> 'sub' = clerk_id );

CREATE POLICY "Users: insert own row"
  ON public.users FOR INSERT
  WITH CHECK ( auth.jwt() ->> 'sub' = clerk_id );

CREATE POLICY "Users: update own row"
  ON public.users FOR UPDATE
  USING ( auth.jwt() ->> 'sub' = clerk_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = clerk_id );

CREATE POLICY "Users: delete own row"
  ON public.users FOR DELETE
  USING ( auth.jwt() ->> 'sub' = clerk_id );

-- 14) RLS Policies for all other tables (usage, jobs, ... payments)
-- usage
CREATE POLICY "Usage: own rows only"
  ON public.usage FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- jobs
CREATE POLICY "Jobs: own rows only"
  ON public.jobs FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- interviews
CREATE POLICY "Interviews: own rows only"
  ON public.interviews FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- interview_attempts
CREATE POLICY "InterviewAttempts: own rows only"
  ON public.interview_attempts FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- reports
CREATE POLICY "Reports: own rows only"
  ON public.reports FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- resumes
CREATE POLICY "Resumes: own rows only"
  ON public.resumes FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- payments
CREATE POLICY "Payments: own rows only"
  ON public.payments FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );
