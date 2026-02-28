# 🔧 Fix "Failed to fetch" in Sign Up

## The Problem
"Failed to fetch" error occurs because Supabase environment variables are not configured with real values.

## Quick Fix (3 Minutes)

### Step 1: Check Your Current .env.local
Look at your `.env.local` file. If you see any `your_` placeholder values, it's not configured.

### Step 2: Get Real Supabase Credentials
1. Go to [supabase.com](https://supabase.com)
2. Click "Start your project" or "Sign in"
3. Create a new organization (if needed)
4. Create a new project:
   - Project name: `superdm-v2`
   - Database password: Create a strong password
   - Region: Choose closest to you
5. Wait for project to be created (1-2 minutes)

### Step 3: Get Your Supabase Keys
1. Go to your Supabase project dashboard
2. Click "Settings" → "API"
3. Copy these values:

```
Project URL: https://xxxxxxxxx.supabase.co
anon public: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
service_role: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Step 4: Update Your .env.local
Replace the content of `.env.local` with this:

```bash
# Supabase Configuration - REPLACE THESE WITH YOUR VALUES
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-real-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-real-service-role-key-here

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

**IMPORTANT: Replace these 3 lines with your actual values:**
- `NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY=your-real-anon-key-here`
- `SUPABASE_SERVICE_ROLE_KEY=your-real-service-role-key-here`

### Step 5: Generate Encryption Key
Run this in your terminal:
```bash
openssl rand -base64 32
```
Copy the result and replace `TOKEN_ENCRYPTION_KEY` with it.

### Step 6: Setup Database (Required!)
1. Go to your Supabase project dashboard
2. Click "SQL Editor" (in the sidebar)
3. Click "New query"
4. Copy the entire content of: `supabase/migrations/001_initial_schema.sql`
5. Paste it in the SQL editor
6. Click "Run"
7. Click "New query" again
8. Copy the entire content of: `supabase/migrations/002_subscriptions_schema.sql`
9. Paste it and click "Run"

### Step 7: Restart Development Server
```bash
# Stop current server (Ctrl+C)
npm run dev
```

### Step 8: Test Sign Up
1. Go to `http://localhost:3000`
2. Click "Start Free Trial"
3. Click "Sign up"
4. Enter your email and password
5. Click "Sign up"

The error should be gone!

## ✅ Verification Steps

### Test Connection
Run this to verify your setup:
```bash
node test-connection.js
```

You should see: "✅ SUCCESS: Supabase connection working!"

### Check Browser Console
1. Open browser dev tools (F12)
2. Go to Console tab
3. Try signing up
4. You should NOT see "Failed to fetch" errors

## 🔍 If Still Not Working

### Check These Things:
1. **No `your_` placeholders** in `.env.local`
2. **Supabase project is fully created** (wait 2-3 minutes)
3. **Database migrations ran successfully**
4. **Restarted dev server** after changes
5. **Copied keys correctly** (no extra spaces)

### Common Mistakes:
- ❌ Using the wrong URL (should end in `.supabase.co`)
- ❌ Mixing up anon and service_role keys
- ❌ Forgetting to run database migrations
- ❌ Not restarting the dev server

## 🎯 Success Indicators

✅ No "Failed to fetch" error
✅ Sign up form submits successfully  
✅ "Check your email for confirmation" message appears
✅ Can sign in after email confirmation
✅ Redirects to dashboard

## 🚀 Once Working

Your SuperDM SaaS will have:
- ✅ User authentication
- ✅ Dashboard access
- ✅ Automation management
- ✅ Instagram integration ready
- ✅ Stripe billing ready

**That's it! Your sign up will work perfectly!** 🎉
