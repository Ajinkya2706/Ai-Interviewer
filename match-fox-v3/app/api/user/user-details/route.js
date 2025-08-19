//C:\Users\TUF GAMING\AI interviewer\match-fox-v3\app\api\user\user-details\route.js
// import { NextResponse } from 'next/server';
// import { currentUser } from '@clerk/nextjs/server';
// import supabase from '@/lib/supabase/client';
// import { ratelimit } from '@/lib/ratelimiter/rateLimiter';

 
// export async function GET(req, context) {
//   try {
//     const ip = req.headers.get('x-forwarded-for') || 'anonymous';

//     const { success } = await ratelimit.limit(ip);

//     if (!success) {
//       return NextResponse.json({ state: false, error: 'Rate limit exceeded' }, { status: 429 });
//     }
//     // Step 1: Get authenticated Clerk user
//     const user = await currentUser();
//     const userId = user?.id;

//     // Get reportId from params
//     const param = await context.params;
//     const reportId = param.id;

//     console.log(reportId)

//     if (!userId) {
//       return NextResponse.json({ state: false, error: 'Unauthorized', message: "Failed" }, { status: 401 });
//     }

//     // Step 3: Verify the user exists in Supabase "users" table and get data
//     const { data: userRecord, error: userError } = await supabase
//       .from('users')
//       .select('*')
//       .eq('clerk_id', userId)
//       .single();

//     console.log("Usererror", userError);
//     console.log("UserRecord", userRecord);

//         // Add after getting userRecord:
// if (!userRecord) {
//   // Create user if missing
//   await supabase.from('users').upsert({
//     clerk_id: userId,
//     created_at: new Date().toISOString()
//   });
// }

//     if (userError || !userRecord) {
//       return NextResponse.json({ state: false, error: 'User not found in database', message: "Failed" }, { status: 403 });
//     }


//     return NextResponse.json({ state: true, data: userRecord, message: "Success" }, { status: 200 });

//   } catch (err) {
//     console.error('Unexpected error:', err);
//     return NextResponse.json({ state: false, error: 'Internal Server Error', message: "Failed" }, { status: 500 });
//   }
// }


// File: app/api/user/user-details/route.js
import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { supabaseServiceRole } from '@/lib/supabase/client';
import { ratelimit } from '@/lib/ratelimiter/rateLimiter';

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

    // Step 2: Try to get user from Supabase using service role
    let { data: userRecord, error: userError } = await supabaseServiceRole
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    // Step 3: If user doesn't exist, create them
    if (userError?.code === 'PGRST116' || !userRecord) {
      console.log('User not found in database, creating new user:', userId);
      
      try {
        // Create user record
        const { data: newUser, error: createUserError } = await supabaseServiceRole
          .from('users')
          .insert({
            clerk_id: userId,
            email: user.emailAddresses?.[0]?.emailAddress || null,
            first_name: user.firstName || null,
            last_name: user.lastName || null,
            profile_image: user.imageUrl || null,
            phone: user.phoneNumbers?.[0]?.phoneNumber || null,
          })
          .select()
          .single();

        if (createUserError) {
          console.error('Error creating user:', createUserError);
          return NextResponse.json({ 
            state: false, 
            error: 'Failed to create user record', 
            message: "Failed" 
          }, { status: 500 });
        }

        // Create initial usage record
        const { error: createUsageError } = await supabaseServiceRole
          .from('usage')
          .insert({
            user_id: userId,
            credits_remaining: 50, // Give 50 free credits
            credits_purchased: 50,
            interviews_taken: 0,
            reports_generated: 0,
            resume_generations: 0,
          });

        if (createUsageError) {
          console.error('Error creating usage record:', createUsageError);
          // Don't fail the request if usage creation fails
        }

        userRecord = newUser;
        console.log('User created successfully:', userRecord);

      } catch (createError) {
        console.error('Failed to create user:', createError);
        return NextResponse.json({ 
          state: false, 
          error: 'Failed to initialize user account', 
          message: "Failed" 
        }, { status: 500 });
      }
    } else if (userError) {
      // Some other database error occurred
      console.error('Database error:', userError);
      return NextResponse.json({ 
        state: false, 
        error: 'Database error occurred', 
        message: "Failed" 
      }, { status: 500 });
    }

    // Step 4: Return user data
    return NextResponse.json({ 
      state: true, 
      data: userRecord, 
      message: "Success" 
    }, { status: 200 });

  } catch (err) {
    console.error('Unexpected error:', err);
    return NextResponse.json({ 
      state: false, 
      error: 'Internal Server Error', 
      message: "Failed" 
    }, { status: 500 });
  }
}