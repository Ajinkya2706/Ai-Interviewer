// import { NextResponse } from 'next/server';
// import { currentUser } from '@clerk/nextjs/server';
// import supabase from '@/lib/supabase/client';
// import { ratelimit } from '@/lib/ratelimiter/rateLimiter';


// export async function GET(req) {
//   try {
//     const ip = req.headers.get('x-forwarded-for') || 'anonymous';

//     const { success } = await ratelimit.limit(ip);

//     if (!success) {
//       return NextResponse.json({ state: false, error: 'Rate limit exceeded' }, { status: 429 });
//     }

//     // Step 1: Get authenticated Clerk user
//     const user = await currentUser();
//     const userId = user?.id;

//     if (!userId) {
//       return NextResponse.json({ state: false, error: 'Unauthorized', message: "Failed" }, { status: 401 });
//     }

//     // Step 3: Verify the user exists in Supabase "users" table
//     const { data: userRecord, error: userError } = await supabase
//       .from('users')
//       .select('*')
//       .eq('clerk_id', userId)
//       .single();

//     if (userError || !userRecord) {
//       return NextResponse.json({ state: false, error: 'User not found in database', message: "Failed" }, { status: 403 });
//     }

//     // Step 5: Fetch all interviews  

//     let { data: interviews, error } = await supabase
//       .from('interviews')
//       .select('*')
//       .eq('user_id', userId)
//       .eq('type', 'INTERVIEW')
//       .order("created_date", { ascending: false }); // Sort by latest


//     console.log(error)

//     if (error) {
//       return NextResponse.json({ state: false, error: 'Failed to fetch interviews', message: "Failed" }, { status: 500 });
//     }

//     return NextResponse.json({ state: true, data: interviews, message: "Success" }, { status: 200 });

//   } catch (err) {
//     console.error('Unexpected error:', err);
//     return NextResponse.json({ state: false, error: 'Internal Server Error', message: "Failed" }, { status: 500 });
//   }
// }

// File: app/api/interview/get-interviews/route.js
// import { ratelimit } from '@/lib/ratelimiter/rateLimiter';
// import supabase from '@/lib/supabase/client';
// import { currentUser } from '@clerk/nextjs/server';
// import { NextResponse } from 'next/server';

// export async function GET(req) {
//   try {
//     const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';

//     const { success } = await ratelimit.limit(ip);

//     if (!success) {
//       return NextResponse.json({ 
//         state: false, 
//         error: 'Rate limit exceeded' 
//       }, { status: 429 });
//     }

//     // Step 1: Get authenticated Clerk user
//     const user = await currentUser();
//     const userId = user?.id;

//     if (!userId) {
//       return NextResponse.json({ 
//         state: false, 
//         error: 'Unauthorized', 
//         message: "Failed" 
//       }, { status: 401 });
//     }

//     // Step 2: Ensure user exists in database
//     await ensureUserExists(userId, user);

//     // Step 3: Fetch interviews for the user
//     const { data: interviews, error } = await supabase
//       .from('interviews')
//       .select(`
//         *,
//         jobs (
//           id,
//           title,
//           company,
//           logo_url
//         )
//       `)
//       .eq('user_id', userId)
//       .order('created_at', { ascending: false });

//     if (error) {
//       console.error('Error fetching interviews:', error);
//       return NextResponse.json({ 
//         state: false, 
//         error: 'Failed to fetch interviews', 
//         message: "Failed" 
//       }, { status: 500 });
//     }

//     return NextResponse.json({ 
//       state: true, 
//       data: interviews || [], 
//       message: "Success" 
//     }, { status: 200 });

//   } catch (err) {
//     console.error('Server error:', err);
//     return NextResponse.json({ 
//       state: false, 
//       error: 'Internal server error', 
//       message: "Failed" 
//     }, { status: 500 });
//   }
// }

// // Helper function to ensure user exists
// async function ensureUserExists(userId, clerkUser) {
//   try {
//     // Check if user exists
//     const { data: existingUser, error: checkError } = await supabase
//       .from('users')
//       .select('id')
//       .eq('clerk_id', userId)
//       .single();

//     // If user doesn't exist, create them
//     if (checkError?.code === 'PGRST116' || !existingUser) {
//       console.log('Creating missing user:', userId);
      
//       // Create user
//       const { error: createUserError } = await supabase
//         .from('users')
//         .insert({
//           clerk_id: userId,
//           email: clerkUser.emailAddresses?.[0]?.emailAddress || null,
//           first_name: clerkUser.firstName || null,
//           last_name: clerkUser.lastName || null,
//           profile_image: clerkUser.imageUrl || null,
//         });

//       if (createUserError) {
//         console.error('Error creating user:', createUserError);
//         throw new Error('Failed to create user');
//       }

//       // Create usage record
//       const { error: createUsageError } = await supabase
//         .from('usage')
//         .insert({
//           user_id: userId,
//           credits_remaining: 5,
//           credits_purchased: 5,
//           interviews_taken: 0,
//           reports_generated: 0,
//           resume_generations: 0,
//         });

//       if (createUsageError) {
//         console.error('Error creating usage record:', createUsageError);
//         // Don't throw error for usage creation failure
//       }

//       console.log('User created successfully');
//     }
//   } catch (error) {
//     console.error('Error ensuring user exists:', error);
//     throw error;
//   }
// }


// File: app/api/interview/get-interviews/route.js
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

    // Step 2: Ensure user exists in database
    await ensureUserExists(userId, user);

    // Step 3: Fetch interviews for the user
    const { data: interviews, error } = await supabase
      .from('interviews')
      .select(`
        *,
        jobs:job_id (
          id,
          title,
          company,
          logo_url
        )
      `)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching interviews:', error);
      return NextResponse.json({ 
        state: false, 
        error: 'Failed to fetch interviews', 
        message: "Failed" 
      }, { status: 500 });
    }

    // Map fields to what the frontend expects
    const mappedInterviews = (interviews || []).map((interview) => ({
      id: interview.id,
      interview_name: interview.title,
      company_logo: interview.jobs?.logo_url || '',
      company: interview.jobs?.company || '',
      position: interview.jobs?.title || '',
      created_date: interview.created_at,
      status: interview.status,
      interview_type: interview.interview_type,
      duration: interview.duration,
      // Add any other fields your frontend expects
      ...interview,
    }));

    return NextResponse.json({ 
      state: true, 
      data: mappedInterviews, 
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

// Helper function to ensure user exists
async function ensureUserExists(userId, user) {
  try {
    // Check if user exists
    const { data: existingUser, error: userError } = await supabase
      .from('users')
      .select('id')
      .eq('clerk_id', userId)
      .single();

    // If user doesn't exist, create them
    if (userError?.code === 'PGRST116' || !existingUser) {
      console.log('Creating missing user:', userId);
      
      // Create user
      const { error: createUserError } = await supabase
        .from('users')
        .insert({
          clerk_id: userId,
          email: user?.emailAddresses?.[0]?.emailAddress || null,
          first_name: user?.firstName || null,
          last_name: user?.lastName || null,
          profile_image: user?.imageUrl || null,
        });

      if (createUserError) {
        console.error('Error creating user:', createUserError);
        throw new Error('Failed to create user');
      }

      // Create usage record
      const { error: createUsageError } = await supabase
        .from('usage')
        .insert({
          user_id: userId,
          credits_remaining: 50,
          credits_purchased: 50,
          interviews_taken: 0,
          reports_generated: 0,
          resume_generations: 0,
        });

      if (createUsageError) {
        console.error('Error creating usage record:', createUsageError);
        // Don't throw error for usage creation failure
      }

      console.log('User created successfully');
    }
  } catch (error) {
    console.error('Error ensuring user exists:', error);
    throw error;
  }
}