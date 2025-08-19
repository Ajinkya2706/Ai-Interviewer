import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import supabase from '@/lib/supabase/client';
import { ratelimit } from '@/lib/ratelimiter/rateLimiter';


export async function GET(req) {
  try {
    const ip = req.headers.get('x-forwarded-for') || 'anonymous';

    const { success } = await ratelimit.limit(ip);

    if (!success) {
      return NextResponse.json({ state: false, error: 'Rate limit exceeded' }, { status: 429 });
    }

    // Step 1: Get authenticated Clerk user
    const user = await currentUser();
    const userId = user?.id;

    if (!userId) {
      return NextResponse.json({ state: false, error: 'Unauthorized', message: "Failed" }, { status: 401 });
    }

    // Step 3: Verify the user exists in Supabase "users" table
    const { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    if (userError || !userRecord) {
      return NextResponse.json({ state: false, error: 'User not found in database', message: "Failed" }, { status: 403 });
    }

    // Step 5: Fetch all resumes  
    let { data: resumes, error } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', userId)

    console.log("User ID:", userId);
    console.log("Resumes found:", resumes);
    console.log("Resume error: ", error);

    if (error) {
      console.error("Database error:", error);
      return NextResponse.json({ state: false, error: 'Failed to fetch resumes', message: "Failed" }, { status: 500 });
    }

    // Handle case where no resumes are found
    if (!resumes || resumes.length === 0) {
      console.log("No resumes found for user:", userId);
      return NextResponse.json({ state: true, data: [], message: "No resumes found" }, { status: 200 });
    }

    // Add fallback values for missing columns
    const enrichedResumes = resumes.map(resume => ({
      ...resume,
      file_name: resume.file_name || resume.title || 'Untitled Resume',
      file_type: resume.file_type || 'PDF',
      html_content: resume.html_content || '<html><body><h1>Resume Content</h1><p>Content not available</p></body></html>',
      uploaded_at: resume.uploaded_at || resume.created_at
    }));

    return NextResponse.json({ state: true, data: enrichedResumes, message: "Success" }, { status: 200 });

  } catch (err) {
    console.error('Unexpected error:', err);
    return NextResponse.json({ state: false, error: 'Internal Server Error', message: "Failed" }, { status: 500 });
  }
}