// File: lib/utils/userHelper.js
import supabase from '@/lib/supabase/client';

/**
 * Ensures a user exists in the Supabase database
 * Creates user and usage records if they don't exist
 * @param {string} userId - Clerk user ID
 * @param {Object} clerkUser - Clerk user object (optional)
 * @returns {Promise<Object>} User record from database
 */
export async function ensureUserExists(userId, clerkUser = null) {
  try {
    // First, try to get existing user
    let { data: userRecord, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('clerk_id', userId)
      .single();

    // If user exists, return it
    if (userRecord && !userError) {
      return userRecord;
    }

    // If user doesn't exist (PGRST116 is "not found" error), create them
    if (userError?.code === 'PGRST116') {
      console.log('User not found in database, creating:', userId);
      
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

      // Create usage record with free credits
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
        // Don't throw error - user creation is more important
      }

      console.log('User and usage records created successfully');
      return newUser;
    }

    // If there's a different error, throw it
    if (userError) {
      console.error('Database error while fetching user:', userError);
      throw new Error(`Database error: ${userError.message}`);
    }

    return userRecord;

  } catch (error) {
    console.error('Error ensuring user exists:', error);
    throw error;
  }
}

/**
 * Gets user with usage data, creating records if they don't exist
 * @param {string} userId - Clerk user ID
 * @param {Object} clerkUser - Clerk user object (optional)
 * @returns {Promise<Object>} Object with user and usage data
 */
export async function getUserWithUsage(userId, clerkUser = null) {
  try {
    // Ensure user exists
    const userRecord = await ensureUserExists(userId, clerkUser);

    // Get usage data
    let { data: usageData, error: usageError } = await supabase
      .from('usage')
      .select('*')
      .eq('user_id', userId)
      .single();

    // Create usage record if it doesn't exist
    if (usageError?.code === 'PGRST116') {
      const { data: newUsage, error: createUsageError } = await supabase
        .from('usage')
        .insert({
          user_id: userId,
          credits_remaining: 50,
          credits_purchased: 50,
          interviews_taken: 0,
          reports_generated: 0,
          resume_generations: 0,
        })
        .select()
        .single();

      if (createUsageError) {
        console.error('Error creating usage record:', createUsageError);
        throw new Error(`Failed to create usage record: ${createUsageError.message}`);
      }

      usageData = newUsage;
    } else if (usageError) {
      console.error('Error fetching usage data:', usageError);
      throw new Error(`Usage data error: ${usageError.message}`);
    }

    return {
      user: userRecord,
      usage: usageData,
    };

  } catch (error) {
    console.error('Error getting user with usage:', error);
    throw error;
  }
}

/**
 * Checks if user has sufficient credits
 * @param {string} userId - Clerk user ID
 * @param {number} creditsNeeded - Number of credits required (default: 1)
 * @returns {Promise<Object>} Object with hasCredits boolean and usage data
 */
export async function checkUserCredits(userId, creditsNeeded = 1) {
  try {
    const { usage } = await getUserWithUsage(userId);
    
    return {
      hasCredits: usage.credits_remaining >= creditsNeeded,
      usage: usage,
      creditsRemaining: usage.credits_remaining,
    };

  } catch (error) {
    console.error('Error checking user credits:', error);
    throw error;
  }
}

/**
 * Deducts credits from user's account
 * @param {string} userId - Clerk user ID
 * @param {number} creditsToDeduct - Number of credits to deduct (default: 1)
 * @returns {Promise<Object>} Updated usage record
 */
export async function deductUserCredits(userId, creditsToDeduct = 1) {
  try {
    const { data: updatedUsage, error } = await supabase
      .from('usage')
      .update({
        credits_remaining: supabase.raw(`credits_remaining - ${creditsToDeduct}`),
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error deducting credits:', error);
      throw new Error(`Failed to deduct credits: ${error.message}`);
    }

    return updatedUsage;

  } catch (error) {
    console.error('Error deducting user credits:', error);
    throw error;
  }
}