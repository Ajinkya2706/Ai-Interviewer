//match-fox-v3\app\service\interview\fetchUsage.js
import supabase from '@/lib/supabase/client';

// const fetchUsage = async () => {

//   try {
//     const response = await fetch(`/api/interview/check-usage`, {
//       method: 'GET',
//       headers: {
//         'Content-Type': 'application/json',
//       },
//       cache: 'no-store',
//     });

//     const result = await response.json();

//     if (!response.ok) {
//       throw new Error(result?.error || 'Failed to fetch usage data');
//     }

//     if (!result?.data) {
//       return {
//         state: false,
//         error: 'No Usage data found',
//         message: 'No data',
//       };
//     }

//     return {
//       state: true,
//       data: result.data,
//       message: result.message || 'Success',
//     };

//   } catch (err) {
//     console.error('Usage fetch error:', err); // Remove or replace with monitoring logger
//     return {
//       state: false,
//       error: err.message || 'Something went wrong',
//       message: 'Failed',
//     };
//   }
// };

// export default fetchUsage;

export default async function fetchUsage(clerkId) {
  try {
    // Check if supabase client is available
    if (!supabase) {
      console.error('Supabase client not available - check environment variables');
      return { credits_remaining: 50 };
    }

    // First check if user exists
    const { data: user, error: userError } = await supabase
      .from('users')
      .select()
      .eq('clerk_id', clerkId)
      .single();

    // If user doesn't exist, create them with default usage
    if (!user || userError) {
      const { data: newUser } = await supabase
        .from('users')
        .upsert({
          clerk_id: clerkId,
          created_at: new Date().toISOString()
        });
      
      // Create usage record
      await supabase.from('usage').upsert({
        user_id: clerkId,
        credits_remaining: 300
      });
      
      return { credits_remaining: 300 };
    }

    // Fetch existing usage
    const { data: usage } = await supabase
      .from('usage')
      .select('credits_remaining')
      .eq('user_id', clerkId)
      .single();

    return usage || { credits_remaining: 50 };
  } catch (error) {
    console.error('Error fetching usage:', error);
    return { credits_remaining: 50 };
  }
}