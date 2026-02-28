# SuperDM Quick Setup Guide

## 🚀 Get SuperDM Running in 5 Minutes

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment Variables
```bash
# Copy the example file
cp .env.local.example .env.local
```

Edit `.env.local` and add your credentials:

#### Required for Basic Functionality:
```bash
# Supabase (Get from https://supabase.com/dashboard)
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Application URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Encryption Key (generate with: openssl rand -base64 32)
TOKEN_ENCRYPTION_KEY=your_secure_encryption_key_min_32_chars
```

#### For Full Features (Optional):
```bash
# Instagram Graph API (Get from https://developers.facebook.com/apps)
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
META_VERIFY_TOKEN=your_webhook_verify_token

# Stripe (Get from https://dashboard.stripe.com)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret
```

### Step 3: Set Up Supabase Database
1. Go to your Supabase project dashboard
2. Navigate to SQL Editor
3. Run the migration from `supabase/migrations/001_initial_schema.sql`
4. Run the migration from `supabase/migrations/002_subscriptions_schema.sql`

### Step 4: Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` to see your SuperDM app!

## 🔧 What Works Out of the Box

Even with just Supabase configured, you'll have:
- ✅ User authentication (signup/signin)
- ✅ Protected dashboard
- ✅ Dark modern UI
- ✅ Database schema ready
- ✅ Basic automation framework

## 📱 To Enable Instagram Integration

1. Create a Meta Developer account
2. Create a new app with "Instagram Basic Display" and "Instagram Graph API" products
3. Add your environment variables
4. Configure OAuth redirect URI: `http://localhost:3000/api/auth/meta/callback`

## 💳 To Enable Billing

1. Create a Stripe account
2. Create products and prices for your plans
3. Add Stripe environment variables
4. Set up webhooks

## 🆘 Troubleshooting

### "Supabase not configured" error
- Make sure you copied `.env.local.example` to `.env.local`
- Verify your Supabase URL and keys are correct
- Restart the development server after changing environment variables

### Login page shows setup warning
- This is normal! Follow the setup instructions above
- The warning will disappear once Supabase is configured

### Build errors
- Run `npm install` to ensure all dependencies are installed
- Check that Node.js version is 18+

## 📚 Next Steps

- Read `DEPLOYMENT.md` for production deployment
- Check the README for detailed feature documentation
- Explore the dashboard and create your first automation

---

Need help? Check the `DEPLOYMENT.md` file for detailed setup instructions or open an issue on GitHub.
