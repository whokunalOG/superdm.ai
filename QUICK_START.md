# 🚀 SuperDM Quick Start (2 Minutes)

## Step 1: Get Supabase Credentials (30 seconds)
1. Go to [Supabase.com](https://supabase.com)
2. Create a new project (or use existing)
3. Go to Project Settings → API
4. Copy these values:
   - Project URL
   - anon public key  
   - service_role key

## Step 2: Configure Environment (30 seconds)
```bash
# Copy the quick setup file
cp .env.local.quick .env.local

# Edit the file and replace these 3 lines:
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# Generate encryption key
openssl rand -base64 32
# Replace TOKEN_ENCRYPTION_KEY with the generated value
```

## Step 3: Setup Database (30 seconds)
1. Go to your Supabase project
2. Navigate to SQL Editor
3. Run these two files in order:
   - `supabase/migrations/001_initial_schema.sql`
   - `supabase/migrations/002_subscriptions_schema.sql`

## Step 4: Start App (30 seconds)
```bash
npm run dev
```

Visit `http://localhost:3000` - You're ready! 🎉

## ✅ What You Get
- ✅ User authentication working
- ✅ Dark theme dashboard
- ✅ Automation management
- ✅ Analytics tracking
- ✅ Billing system ready
- ✅ Instagram integration (when configured)

## 🔧 If Login Still Shows "Setup Required"
1. Check your `.env.local` file has real Supabase values
2. Make sure there are no `your_` placeholder values
3. Restart the dev server: `npm run dev`

## 📱 Test the App
1. Go to `http://localhost:3000`
2. Click "Start Free Trial"
3. Create an account
4. Access the dashboard

**That's it! Your SuperDM SaaS is running!** 🚀
