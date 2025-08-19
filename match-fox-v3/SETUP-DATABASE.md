# Database Setup Guide for Match Fox v3

## Issues Fixed

1. **Column name mismatches**: `clerk_id` vs `user_id` in resumes table
2. **Missing columns**: `interview_name` vs `title` in interviews table  
3. **API errors**: Using wrong Supabase client (should use service role for server-side)
4. **RLS violations**: Service role client bypasses RLS for API routes

## Step 1: Run Database Commands

Go to your Supabase Dashboard → SQL Editor and run these commands:

```sql
-- 1. Check current schema (optional - to see what exists)
SELECT table_name, column_name, data_type 
FROM information_schema.columns 
WHERE table_schema = 'public' 
AND table_name IN ('resumes', 'interviews', 'interview_attempts')
ORDER BY table_name, ordinal_position;

-- 2. Drop and recreate tables with correct structure
DROP TABLE IF EXISTS public.interview_attempts CASCADE;
DROP TABLE IF EXISTS public.resumes CASCADE;
DROP TABLE IF EXISTS public.interviews CASCADE;

-- 3. Create interviews table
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

-- 4. Create resumes table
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

-- 5. Create interview_attempts table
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

-- 6. Enable RLS
ALTER TABLE public.resumes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.interview_attempts ENABLE ROW LEVEL SECURITY;

-- 7. Create RLS policies
CREATE POLICY "Resumes: own rows only"
  ON public.resumes FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

CREATE POLICY "Interviews: own rows only"
  ON public.interviews FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

CREATE POLICY "InterviewAttempts: own rows only"
  ON public.interview_attempts FOR ALL
  USING ( auth.jwt() ->> 'sub' = user_id )
  WITH CHECK ( auth.jwt() ->> 'sub' = user_id );

-- 8. Create triggers for updated_at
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
```

## Step 2: Verify Environment Variables

Make sure your `.env.local` file has these variables:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# Vapi
NEXT_PUBLIC_VAPI_KEY=your_vapi_key

# Other services
NEXT_PUBLIC_GOOGLE_ANALYTICS_ID=your_ga_id
```

## Step 3: Test the Fixes

After running the SQL commands and restarting your dev server:

1. **Test user creation**: Sign up/sign in - should create user in database
2. **Test resume API**: Go to resume page - should not show "clerk_id does not exist"
3. **Test interview attempts**: Go to dashboard - should not show "interview_name does not exist"
4. **Test user details**: Should fetch user data without "Failed to fetch" errors

## Step 4: Sample Data (Optional)

To test with sample data, run this in SQL Editor:

```sql
-- Replace 'your_clerk_user_id_here' with your actual Clerk user ID
INSERT INTO public.interviews (user_id, title, description, difficulty, duration, status, interview_type)
VALUES 
  ('your_clerk_user_id_here', 'Frontend Developer Interview', 'React and JavaScript focused interview', 'medium', 30, 'draft', 'technical');

INSERT INTO public.resumes (user_id, title, content, template_id)
VALUES 
  ('your_clerk_user_id_here', 'My Resume', '{"sections": []}', 'template1');
```

## Troubleshooting

### If you still get errors:

1. **Check Supabase logs**: Go to Supabase Dashboard → Logs
2. **Verify RLS policies**: Make sure policies are created correctly
3. **Check environment variables**: Ensure all keys are set correctly
4. **Restart dev server**: `npm run dev` after making changes

### Common Issues:

- **"column does not exist"**: Run the DROP and CREATE commands above
- **"RLS violation"**: API routes now use service role client (fixed)
- **"Failed to fetch"**: Check network tab for specific API errors

## API Routes Fixed

The following API routes have been updated to use the service role client:

- `/api/resume/user-resume` - Fixed column name from `clerk_id` to `user_id`
- `/api/interview/attempts` - Fixed column names to match schema
- `/api/user/user-details` - Uses service role for user creation/retrieval

All routes now properly handle authentication and database operations without RLS violations. 