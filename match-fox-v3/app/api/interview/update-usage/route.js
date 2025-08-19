import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { supabaseServiceRole } from '@/lib/supabase/client';
import { isRateLimited } from '@/lib/utils/rateLimiter';
import { ratelimit } from '@/lib/ratelimiter/rateLimiter';

export async function POST(req) {
  try {
    // Check if service role client is available
    if (!supabaseServiceRole) {
      console.error('Supabase service role client not available');
      return NextResponse.json({ 
        state: false, 
        error: 'Server configuration error', 
        message: 'Service temporarily unavailable' 
      }, { status: 500 });
    }

    const ip = req.headers.get('x-forwarded-for') || 'anonymous';
        
    const { success } = await ratelimit.limit(ip);
        
    if (!success) {
      return NextResponse.json({ state: false, error: 'Rate limit exceeded' }, { status: 429 });
    }

    // 2. Authenticated user
    const user = await currentUser();
    const userId = user?.id;
    if (!userId) {
      return NextResponse.json({ state: false, error: 'Unauthorized', message: 'User not authenticated' }, { status: 401 });
    }

    // 3. Validate user exists in Supabase
    const { data: userRecord, error: userError } = await supabaseServiceRole
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    if (userError || !userRecord) {
      return NextResponse.json({ state: false, error: 'User not found in database', message: 'Forbidden' }, { status: 403 });
    }

    // 4. Validate request body
    const { usage_in_seconds } = await req.json();

    if (!usage_in_seconds || usage_in_seconds <= 0) {
      return NextResponse.json({ state: false, error: 'Invalid usage_in_seconds value', message: 'Bad Request' }, { status: 400 });
    }

    // fetch usages
    const { data: usage, error: usageError } = await supabaseServiceRole
      .from('usage')
      .select('*')
      .eq('user_id', userId)
      .single();

    if (usageError) {
      console.error('Usage fetch error:', usageError);
      return NextResponse.json({ state: false, error: 'Failed to fetch the usage', message: "Failed" }, { status: 404 });
    }

    if (!usage) {
      return NextResponse.json({ state: false, error: 'Usage record not found', message: "Failed" }, { status: 404 });
    }

    // 5. Update usage data - convert seconds to minutes and subtract from credits_remaining
    const minutesUsed = Math.ceil(usage_in_seconds / 60);
    const updated_credits_remaining = Math.max(0, usage?.credits_remaining - minutesUsed);

    const { data, error } = await supabaseServiceRole
        .from('usage')
        .update({ 
          "credits_remaining": updated_credits_remaining,
          "interviews_taken": usage.interviews_taken + 1
        })
        .eq('user_id', userId)
        .select()
            

    if (error) {
      console.error('Supabase update error:', error);
      return NextResponse.json({ state: false, error: 'Failed to update usage', message: 'Database error' }, { status: 500 });
    }

    // 6. Success
    return NextResponse.json({ state: true, data, message: 'Updated Successfully' }, { status: 201 });
  } catch (err) {
    console.error('Unexpected error:', err);
    return NextResponse.json({ state: false, error: 'Server Error', message: 'Something went wrong' }, { status: 500 });
  }
}

