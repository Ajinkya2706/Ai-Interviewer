import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import supabase from '@/lib/supabase/client';

export async function GET(req) {
  try {
    const user = await currentUser();
    const userId = user?.id;
    
    if (!userId) {
      return NextResponse.json({ state: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Check if user exists
    const { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    if (userError || !userRecord) {
      return NextResponse.json({ state: false, error: 'User not found' }, { status: 403 });
    }

    // Get all resumes for this user
    const { data: resumes, error: resumesError } = await supabase
      .from('resumes')
      .select('*')
      .eq('user_id', userId);

    if (resumesError) {
      console.error('Resumes error:', resumesError);
      return NextResponse.json({ state: false, error: 'Failed to fetch resumes' }, { status: 500 });
    }

    // Get all resumes in the table (for debugging)
    const { data: allResumes, error: allResumesError } = await supabase
      .from('resumes')
      .select('*')
      .limit(10);

    if (allResumesError) {
      console.error('All resumes error:', allResumesError);
    }

    return NextResponse.json({ 
      state: true, 
      data: {
        user: userRecord,
        userResumes: resumes || [],
        allResumes: allResumes || [],
        totalUserResumes: resumes?.length || 0,
        totalAllResumes: allResumes?.length || 0
      },
      message: 'Test data retrieved successfully' 
    }, { status: 200 });
    
  } catch (err) {
    console.error('Unexpected error:', err);
    return NextResponse.json({ 
      state: false, 
      error: 'Internal Server Error',
      details: err.message 
    }, { status: 500 });
  }
} 