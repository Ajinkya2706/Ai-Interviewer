
// //match-fox-v3\app\api\interview\check-usage\route.js
// import { ratelimit } from '@/lib/ratelimiter/rateLimiter';
// import supabase from '@/lib/supabase/client';
// import { currentUser } from '@clerk/nextjs/server';
// import { NextResponse } from 'next/server';

// export async function GET(req) {
//   try {

//     const ip = req.headers.get('x-forwarded-for') || 'anonymous';

//   const { success } = await ratelimit.limit(ip);

//   if (!success) {
//     return NextResponse.json({ state: false, error: 'Rate limit exceeded' }, { status: 429 });
//   }

//     // Step 1: Get authenticated Clerk user
//   const user = await currentUser();
//   const userId = user?.id;

//   if (!userId) {
//     return NextResponse.json({ state: true, error: 'Unauthorized', message: "Failed" }, { status: 401 });
//   }

//   // Step 2: Verify the user exists in the Supabase "users" table
//   const { data: userRecord, error: userError } = await supabase
//     .from('users')
//     .select('*')
//     .eq('clerk_id', userId)
//     .single();

//   if (userError || !userRecord) {
//     return NextResponse.json({ state: true, error: 'User not found in database', message: "Failed" }, { status: 403 });
//   }

//     // Fetch interview
//     const { data: usageData, error } = await supabase
//       .from('usage')
//       .select('*')
//       .eq('user_id', userId)
//       .single();

//     console.log(error)

//     if (error) {
//       return NextResponse.json({ state: false, error: 'Not enough Credits or access denied', message: "Failed" }, { status: 404 });
//     }

//     return NextResponse.json({ state: true, data: usageData, message: "Success" }, { status: 200 });
//   } catch (err) {
//     console.error('Server error:', err);
//     return NextResponse.json({ state: false, error: 'Internal server error', message: "Failed" }, { status: 500 });
//   }
// }

// File: app/api/interview/check-usage/route.js
import { ratelimit } from '@/lib/ratelimiter/rateLimiter';
import supabase from '@/lib/supabase/client';
import { currentUser } from '@clerk/nextjs/server';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

    const { success } = await ratelimit.limit(ip);

    if (!success) {
      return NextResponse.json({ 
        state: false, 
        error: 'Rate limit exceeded' 
      }, { status: 429 });
    }

    // Step 1: Get authenticated Clerk user
    const user = await currentUser();
    const userId = user?.id;

    if (!userId) {
      return NextResponse.json({ 
        state: false, 
        error: 'Unauthorized', 
        message: "Failed" 
      }, { status: 401 });
    }

    // Step 2: Check if user exists in database
    let { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    // Step 3: Create user if they don't exist
    if (userError?.code === 'PGRST116' || !userRecord) {
      console.log('User not found, creating user:', userId);
      
      const { data: newUser, error: createUserError } = await supabase
        .from('users')
        .insert({
          clerk_id: userId,
          email: user.emailAddresses?.[0]?.emailAddress || null,
          first_name: user.firstName || null,
          last_name: user.lastName || null,
          profile_image: user.imageUrl || null,
        })
        .select()
        .single();

      if (createUserError) {
        console.error('Error creating user:', createUserError);
        return NextResponse.json({ 
          state: false, 
          error: 'Failed to create user', 
          message: "Failed" 
        }, { status: 500 });
      }

      userRecord = newUser;
    }

    // Step 4: Get or create usage record
    let { data: usageData, error: usageError } = await supabase
      .from('usage')
      .select('*')
      .eq('user_id', userId)
      .single();

    // Step 5: Create usage record if it doesn't exist
    if (usageError?.code === 'PGRST116' || !usageData) {
      console.log('Usage record not found, creating for user:', userId);
      
      const { data: newUsage, error: createUsageError } = await supabase
        .from('usage')
        .insert({
          user_id: userId,
          credits_remaining: 50, // Give 5 free credits to new users
          credits_purchased: 50,
          interviews_taken: 0,
          reports_generated: 0,
          resume_generations: 0,
        })
        .select()
        .single();

      if (createUsageError) {
        console.error('Error creating usage record:', createUsageError);
        return NextResponse.json({ 
          state: false, 
          error: 'Failed to create usage record', 
          message: "Failed" 
        }, { status: 500 });
      }

      usageData = newUsage;
    } else if (usageError) {
      console.error('Database error:', usageError);
      return NextResponse.json({ 
        state: false, 
        error: 'Database error occurred', 
        message: "Failed" 
      }, { status: 500 });
    }

    // Step 6: Check if user has credits
    if (usageData.credits_remaining <= 0) {
      return NextResponse.json({ 
        state: false, 
        error: 'Insufficient credits', 
        message: "No credits remaining",
        data: usageData 
      }, { status: 403 });
    }

    return NextResponse.json({ 
      state: true, 
      data: usageData, 
      message: "Success" 
    }, { status: 200 });

  } catch (err) {
    console.error('Server error:', err);
    return NextResponse.json({ 
      state: false, 
      error: 'Internal server error', 
      message: "Failed" 
    }, { status: 500 });
  }
}