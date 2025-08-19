import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Check if we're in development and environment variables are missing
if (!supabaseUrl || !supabaseKey) {
  if (process.env.NODE_ENV === 'development') {
    console.error('❌ Missing Supabase environment variables!');
    console.error('Please create a .env.local file with the following variables:');
    console.error('NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url');
    console.error('NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key');
    console.error('SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key');
    console.error('');
    console.error('You can find these values in your Supabase project dashboard under Settings > API');
  }
}

// Client-side Supabase client (uses anon key)
// If environment variables are missing, this will throw an error, which is expected
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

// Service role client for server-side operations only (bypasses RLS)
let supabaseServiceRole = null;

// Only create service role client on server side
if (typeof window === 'undefined' && process.env.SUPABASE_SERVICE_ROLE_KEY && supabaseUrl) {
  supabaseServiceRole = createClient(supabaseUrl, process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export { supabaseServiceRole };
export default supabase; 