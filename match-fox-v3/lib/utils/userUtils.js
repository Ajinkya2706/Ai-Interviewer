// File: lib/utils/userUtils.js
import supabase from '@/lib/supabase/client';

/**
 * Ensures a user exists in the database, creates them if they don't
 * @param {string} userId - Clerk user ID
 * @param {Object} clerkUser - Clerk user object
 * @returns {Promise<Object>} User record from database
 */
export async function ensureUserExists(userId, clerkUser) {
  try {
    // First, try to get existing user
    let { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    // If user exists, return them
    if (userRecord && !userError) {
      return userRecord;
    }

    // If user doesn't exist (PGRST116 is "no rows returned"), create them
    if (userError?.code === 'PGRST116' || !userRecord) {
      console.log('Creating missing user:', userId);
      
      // Create user record
      const { data: newUser, error: createUserError } = await supabase
        .from('users')
        .insert({
          clerk_id: userId,
          email: clerkUser?.emailAddresses?.[0]?.emailAddress || null,
          first_name: clerkUser?.firstName || null,
          last_name: clerkUser?.lastName || null,
          profile_image: clerkUser?.imageUrl || null,
          phone: clerkUser?.phoneNumbers?.[0]?.phoneNumber || null,
        })
        .select()
        .single();

      if (createUserError) {
        console.error('Error creating user:', createUserError);
        throw new Error(`Failed to create user: ${createUserError.message}`);
      }

      // Create initial usage record
      await createInitialUsageRecord(userId);

      console.log('User created successfully:', newUser.id);
      return newUser;
    }

    // Some other error occurred
    console.error('Database error checking user:', userError);
    throw new Error(`Database error: ${userError.message}`);

  } catch (error) {
    console.error('Error in ensureUserExists:', error);
    throw error;
  }
}

/**
 * Creates initial usage record for a new user
 * @param {string} userId - Clerk user ID
 */
async function createInitialUsageRecord(userId) {
  try {
    const { error: createUsageError } = await supabase
      .from('usage')
      .insert({
        user_id: userId,
        credits_remaining: 50, // Give 5 free credits
        credits_purchased: 50,
        interviews_taken: 0,
        reports_generated: 0,
        resume_generations: 0,
      });

    if (createUsageError) {
      console.error('Error creating usage record:', createUsageError);
      // Don't throw error - usage record creation failure shouldn't block user creation
    } else {
      console.log('Initial usage record created for user:', userId);
    }
  } catch (error) {
    console.error('Error creating initial usage record:', error);
    // Don't throw error
  }
}

/**
 * Gets user record, creates if doesn't exist
 * @param {string} userId - Clerk user ID
 * @param {Object} clerkUser - Clerk user object
 * @returns {Promise<Object>} User record
 */
export async function getUserRecord(userId, clerkUser = null) {
  if (!userId) {
    throw new Error('User ID is required');
  }

  return await ensureUserExists(userId, clerkUser);
}

/**
 * Checks user authentication and ensures they exist in database
 * @param {Object} clerkUser - Current user from Clerk
 * @returns {Promise<{userId: string, userRecord: Object}>}
 */
export async function validateAndEnsureUser(clerkUser) {
  if (!clerkUser?.id) {
    throw new Error('Unauthorized');
  }

  const userRecord = await ensureUserExists(clerkUser.id, clerkUser);
  
  return {
    userId: clerkUser.id,
    userRecord
  };
}

