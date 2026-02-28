# 🔧 Fix "Failed to fetch" Error

## The Problem
The "Failed to fetch" error occurs because Supabase environment variables are not configured with real values.

## Quick Fix (5 Minutes)

### Step 1: Get Supabase Credentials
1. Go to [supabase.com](https://supabase.com)
2. Sign up/login and create a new project
3. Wait for project to be created (1-2 minutes)
4. Go to Project Settings → API
5. Copy these 3 values:

```
Project URL: https://xxxxxxxxx.supabase.co
anon public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 2: Update Your .env.local File
Replace the content of your `.env.local` file with this:

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Application Configuration
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Encryption Key (generate with: openssl rand -base64 32)
TOKEN_ENCRYPTION_KEY=your-secure-encryption-key-min-32-chars

# Optional - Leave as is for now
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
META_VERIFY_TOKEN=your_webhook_verify_token
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

**Replace these 3 lines with your actual values:**
- `NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here`
- `SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here`

### Step 3: Generate Encryption Key
Run this command in your terminal:
```bash
openssl rand -base64 32
```
Copy the result and replace `TOKEN_ENCRYPTION_KEY` with it.

### Step 4: Setup Database
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Copy and paste this entire file: `supabase/migrations/001_initial_schema.sql`
4. Click "Run"
5. Copy and paste this file: `supabase/migrations/002_subscriptions_schema.sql`
6. Click "Run"

### Step 5: Restart Development Server
```bash
# Stop the current server (Ctrl+C)
npm run dev
```

### Step 6: Test the Login
1. Go to `http://localhost:3000`
2. Click "Start Free Trial"
3. Try to create an account
4. The error should be gone!

## ✅ What This Fixes
- ✅ "Failed to fetch" error
- ✅ Login/signup functionality
- ✅ Dashboard access
- ✅ User authentication

## 🔍 If You Still See the Error
1. Check that your `.env.local` has NO `your_` placeholder values
2. Ensure Supabase project is fully created (wait 2-3 minutes)
3. Restart the development server
4. Clear browser cache (Ctrl+Shift+R)

## 🎯 Success Indicators
- No "Failed to fetch" error
- Login page loads instantly
- Can create account successfully
- Redirects to dashboard after login

**That's it! Your SuperDM login will work perfectly!** 🚀
