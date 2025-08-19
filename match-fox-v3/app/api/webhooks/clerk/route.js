// import { Webhook } from 'svix'
// import { headers } from 'next/headers'
// import createNewUser from '@/app/service/user/createNewUser'
// import { verifyWebhook } from '@clerk/nextjs/webhooks'


// // export async function POST(req) {
// //   const SIGNING_SECRET = process.env.SIGNING_SECRET

// //   if (!SIGNING_SECRET) {
// //     throw new Error('Error: Please add SIGNING_SECRET from Clerk Dashboard to .env or .env.local')
// //   } 

// //   // Create new Svix instance with secret
// //   const wh = new Webhook(SIGNING_SECRET)

// //   // Get headers
// //   const headerPayload = await headers()
// //   const svix_id = headerPayload.get('svix-id')
// //   const svix_timestamp = headerPayload.get('svix-timestamp')
// //   const svix_signature = headerPayload.get('svix-signature')

// //   // If there are no headers, error out
// //   if (!svix_id || !svix_timestamp || !svix_signature) {
// //     return new Response('Error: Missing Svix headers', {
// //       status: 400,
// //     })
// //   }

// //   // Get body
// //   const payload = await req.json()
// //   const body = JSON.stringify(payload)

// //   let evt
// //   // Verify payload with headers
// //   try {
// //     evt = wh.verify(body, {
// //       'svix-id': svix_id,
// //       'svix-timestamp': svix_timestamp,
// //       'svix-signature': svix_signature,
// //     })
// //   } catch (err) {
// //     console.error('Error: Could not verify webhook:', err)
// //     return new Response('Error: Verification error', {
// //       status: 400,
// //     })
// //   }

// //   // Do something with payload
// //   // For this guide, log payload to console
// //   const { id } = evt.data
// //   const eventType = evt.type
// //   console.log(`Received webhook with ID ${id} and event type of ${eventType}`)
// //   //console.log('Webhook payload:', body);
// //    console.log("===================================================")
// //    console.log(payload);

// //   const fullName = payload.data.first_name + " " + payload.data.last_name;

// //   const inputData = {  
// //     id: id,
// //     name: fullName,
// //     username: payload.data?.username,
// //     email: payload["data"]["email_addresses"][0]["email_address"],
// //     img_url: payload.data?.profile_image_url
// //   }

// //   console.log(inputData);


// //   // save user to the DB
// //   const result = await createNewUser(inputData);
// //   console.log("result: ", result);


// //   return new Response('Webhook received', { status: 200 })
// // }




// // export async function POST(req) {
// //   const SIGNING_SECRET = process.env.CLERK_WEBHOOK_SIGNING_SECRET

// //   if (!SIGNING_SECRET) {
// //     return new Response('Missing Clerk signing secret', { status: 500 })
// //   }

// //   const payload = await req.text() // 👈 get raw body
// //   const headerPayload = headers()

// //   const svix_id = headerPayload.get('svix-id') ?? ''
// //   const svix_timestamp = headerPayload.get('svix-timestamp') ?? ''
// //   const svix_signature = headerPayload.get('svix-signature') ?? ''

// //   const wh = new Webhook(SIGNING_SECRET)

// //   let evt
// //   try {
// //     evt = wh.verify(payload, {
// //       'svix-id': svix_id,
// //       'svix-timestamp': svix_timestamp,
// //       'svix-signature': svix_signature,
// //     })
// //   } catch (err) {
// //     console.error('❌ Webhook signature verification failed:', err)
// //     return new Response('Invalid webhook signature', { status: 400 })
// //   }

// //   const eventType = evt.type
// //   const data = evt.data

// //   if (eventType === 'user.created') {
// //     const input = {
// //       clerk_id: data.id,
// //       email: data.email_addresses?.[0]?.email_address,
// //       name: `${data.first_name ?? ''} ${data.last_name ?? ''}`.trim(),
// //       username: data.username,
// //       img_url: data.image_url,
// //     }

// //     console.log('✅ Creating user:', input)

// //     const result = await createNewUser(input);
// //     console.log("Result: ", result)
// //     if (!result?.state) {
// //       console.error('❌ Failed to create user in DB')
// //       return new Response('Error saving user', { status: 500 })
// //     }
// //     console.log('✅ User created:', result?.data)
// //   }

// //   return new Response('Webhook processed', { status: 200 })
// // }

// import { Webhook } from 'svix';
// import { headers } from 'next/headers';
// import { NextResponse } from 'next/server';
// import supabase from '@/lib/supabase/client';

// export async function POST(req) {
//   const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SIGNING_SECRET;
//   if (!WEBHOOK_SECRET) {
//     return NextResponse.json({ error: 'Webhook secret missing' }, { status: 500 });
//   }

//   const headerPayload = headers();
//   const svixHeaders = {
//     'svix-id': headerPayload.get('svix-id'),
//     'svix-timestamp': headerPayload.get('svix-timestamp'),
//     'svix-signature': headerPayload.get('svix-signature'),
//   };

//   const payload = await req.json();
//   const wh = new Webhook(WEBHOOK_SECRET);
//   let evt;

//   try {
//     evt = wh.verify(JSON.stringify(payload), svixHeaders);
//   } catch (err) {
//     return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
//   }

//   // Handle user creation
//   if (evt.type === 'user.created') {
//     const { id, email_addresses, first_name, last_name, username, image_url } = evt.data;
//     const email = email_addresses[0]?.email_address || '';

//     // Insert user
//     const { error: userError } = await supabase
//       .from('users')
//       .upsert({
//         clerk_id: id,
//         email,
//         name: `${first_name || ''} ${last_name || ''}`.trim(),
//         username: username || '',
//         img_url: image_url
//       });

//     if (userError) {
//       console.error('User creation error:', userError);
//       return NextResponse.json({ error: 'Database error' }, { status: 500 });
//     }

//     // Create usage record
//     const { error: usageError } = await supabase
//       .from('usage')
//       .insert({
//         clerk_id: id,
//         remaining_minutes: 300
//       });

//     if (usageError) {
//       console.error('Usage creation error:', usageError);
//       return NextResponse.json({ error: 'Database error' }, { status: 500 });
//     }
//   }

//   return NextResponse.json({ success: true }, { status: 200 });
// }



// File: app/api/webhooks/clerk/route.js
import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import supabase from '@/lib/supabase/client';

export async function POST(req) {
  // Get the headers
  const headerPayload = headers();
  const svix_id = headerPayload.get("svix-id");
  const svix_timestamp = headerPayload.get("svix-timestamp");
  const svix_signature = headerPayload.get("svix-signature");

  // If there are no headers, error out
  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400
    });
  }

  // Get the body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  // Create a new Svix instance with your secret.
  const wh = new Webhook(process.env.CLERK_WEBHOOK_SECRET);

  let evt;

  // Verify the payload with the headers
  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    });
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error occured', {
      status: 400
    });
  }

  // Handle the webhook
  const { id } = evt.data;
  const eventType = evt.type;

  console.log(`Webhook with an ID of ${id} and type of ${eventType}`);
  console.log('Webhook body:', body);

  try {
    switch (eventType) {
      case 'user.created':
        await handleUserCreated(evt.data);
        break;
      case 'user.updated':
        await handleUserUpdated(evt.data);
        break;
      case 'user.deleted':
        await handleUserDeleted(evt.data);
        break;
      default:
        console.log(`Unhandled event type: ${eventType}`);
    }
  } catch (error) {
    console.error('Error handling webhook:', error);
    return new Response('Error processing webhook', { status: 500 });
  }

  return new Response('', { status: 200 });
}

async function handleUserCreated(userData) {
  console.log('Creating user in Supabase:', userData.id);
  
  try {
    // Insert user into Supabase
    const { data: newUser, error: userError } = await supabase
      .from('users')
      .insert({
        clerk_id: userData.id,
        email: userData.email_addresses?.[0]?.email_address || null,
        first_name: userData.first_name || null,
        last_name: userData.last_name || null,
        profile_image: userData.profile_image_url || null,
        phone: userData.phone_numbers?.[0]?.phone_number || null,
      })
      .select()
      .single();

    if (userError) {
      console.error('Error creating user:', userError);
      throw userError;
    }

    console.log('User created successfully:', newUser);

    // Create initial usage record with some free credits
    const { data: usageData, error: usageError } = await supabase
      .from('usage')
      .insert({
        user_id: userData.id,
        credits_remaining: 50, // Give 5 free credits to new users
        credits_purchased: 50,
        interviews_taken: 0,
        reports_generated: 0,
        resume_generations: 0,
      })
      .select()
      .single();

    if (usageError) {
      console.error('Error creating usage record:', usageError);
      throw usageError;
    }

    console.log('Usage record created successfully:', usageData);

  } catch (error) {
    console.error('Failed to create user or usage record:', error);
    throw error;
  }
}

async function handleUserUpdated(userData) {
  console.log('Updating user in Supabase:', userData.id);
  
  try {
    const { data, error } = await supabase
      .from('users')
      .update({
        email: userData.email_addresses?.[0]?.email_address || null,
        first_name: userData.first_name || null,
        last_name: userData.last_name || null,
        profile_image: userData.profile_image_url || null,
        phone: userData.phone_numbers?.[0]?.phone_number || null,
        updated_at: new Date().toISOString(),
      })
      .eq('clerk_id', userData.id)
      .select()
      .single();

    if (error) {
      console.error('Error updating user:', error);
      throw error;
    }

    console.log('User updated successfully:', data);
  } catch (error) {
    console.error('Failed to update user:', error);
    throw error;
  }
}

async function handleUserDeleted(userData) {
  console.log('Deleting user from Supabase:', userData.id);
  
  try {
    // Delete user (this will cascade delete related records due to foreign key constraints)
    const { error } = await supabase
      .from('users')
      .delete()
      .eq('clerk_id', userData.id);

    if (error) {
      console.error('Error deleting user:', error);
      throw error;
    }

    console.log('User deleted successfully');
  } catch (error) {
    console.error('Failed to delete user:', error);
    throw error;
  }
}