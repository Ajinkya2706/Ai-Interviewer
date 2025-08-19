# Environment Variables Setup Guide

## Required Environment Variables

You need to create a `.env.local` file in the root of your project with the following variables:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url_here
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

# Vapi Configuration (for voice interviews)
NEXT_PUBLIC_VAPI_KEY=your_vapi_key_here
```

## How to Get Supabase Credentials

1. Go to your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project
3. Go to **Settings** > **API**
4. Copy the following values:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret** → `SUPABASE_SERVICE_ROLE_KEY`

## How to Get Vapi Key

1. Go to [Vapi Dashboard](https://vapi.ai/dashboard)
2. Navigate to API Keys section
3. Copy your API key → `NEXT_PUBLIC_VAPI_KEY`

## Steps to Set Up

1. Create a `.env.local` file in the project root
2. Copy the template above and replace the placeholder values
3. Restart your development server:
   ```bash
   npm run dev
   ```

## Example .env.local file

```bash
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NEXT_PUBLIC_VAPI_KEY=your_vapi_key_here
```

## Troubleshooting

- Make sure the `.env.local` file is in the root directory (same level as `package.json`)
- Restart your development server after creating the file
- Check the console for any error messages about missing environment variables 