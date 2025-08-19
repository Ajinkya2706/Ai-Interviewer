// // lib/supabase/syncUser.ts
// import { SupabaseClient } from '@supabase/supabase-js'
// // Import User type from Clerk if available, otherwise define it locally
// import type { User } from '@clerk/clerk-sdk-node';

// export async function syncUser(supabase: SupabaseClient, clerkUser: User) {
//   // 1. Try to select the row
//   const { data, error } = await supabase
//     .from('users')
//     .select('clerk_id')
//     .eq('clerk_id', clerkUser.id)
//     .single()

//   // 2. If it doesn’t exist, insert it
//   if (error && error.code === 'PGRST102' /* no rows */) {
//     await supabase.from('users').insert({
//       clerk_id:     clerkUser.id,
//       email:        clerkUser.emailAddresses[0]?.emailAddress || null,
//       first_name:   clerkUser.firstName,
//       last_name:    clerkUser.lastName,
//       profile_image: clerkUser.profileImageUrl,
//       phone:        clerkUser.phoneNumbers[0]?.phoneNumber || null,
//     })
//   }
// }
