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

    // Get all reports for this user
    const { data: reports, error: reportsError } = await supabase
      .from('reports')
      .select('*')
      .eq('user_id', userId);

    if (reportsError) {
      console.error('Reports error:', reportsError);
      return NextResponse.json({ state: false, error: 'Failed to fetch reports' }, { status: 500 });
    }

    // Get all interview attempts for this user
    const { data: attempts, error: attemptsError } = await supabase
      .from('interview_attempts')
      .select('*')
      .eq('user_id', userId);

    if (attemptsError) {
      console.error('Attempts error:', attemptsError);
      return NextResponse.json({ state: false, error: 'Failed to fetch attempts' }, { status: 500 });
    }

    return NextResponse.json({ 
      state: true, 
      data: {
        reports: reports || [],
        attempts: attempts || [],
        user: userRecord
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