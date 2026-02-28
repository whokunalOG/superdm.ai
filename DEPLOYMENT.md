# SuperDM Deployment Guide

## Overview
SuperDM is a production-ready Instagram DM automation SaaS built with Next.js 14, TypeScript, Supabase, and Stripe.

## Prerequisites
- Node.js 18+ (the project uses Node 20.x)
- Supabase account
- Stripe account
- Meta Developer account (for Instagram Graph API)
- Vercel account (for deployment)

## 1. Supabase Setup

### 1.1 Create Project
1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click "New Project"
3. Choose organization and enter project details
4. Wait for project creation

### 1.2 Run Database Migrations
1. Go to SQL Editor in your Supabase project
2. Copy and paste the contents of `supabase/migrations/001_initial_schema.sql`
3. Run the SQL script
4. Copy and paste the contents of `supabase/migrations/002_subscriptions_schema.sql`
5. Run the SQL script

### 1.3 Get Supabase Credentials
1. Go to Project Settings → API
2. Copy:
   - Project URL (NEXT_PUBLIC_SUPABASE_URL)
   - anon public key (NEXT_PUBLIC_SUPABASE_ANON_KEY)
   - service_role key (SUPABASE_SERVICE_ROLE_KEY)

## 2. Instagram App Setup (Meta Developer)

### 2.1 Create Meta App
1. Go to [Meta Developers](https://developers.facebook.com)
2. Click "Create App"
3. Choose "Business" app type
4. Enter app details and submit

### 2.2 Add Instagram Products
1. In your app dashboard, click "Add Products"
2. Add "Instagram Basic Display" and "Instagram Graph API"
3. Configure Instagram Basic Display:
   - Add your app URL (e.g., https://yourdomain.com)
   - Add redirect URI: https://yourdomain.com/api/auth/instagram/callback
4. Configure Instagram Graph API:
   - Request necessary permissions (instagram_basic, pages_show_list, pages_read_engagement, pages_manage_metadata)

### 2.3 Get App Credentials
1. Go to App Settings → Basic
2. Copy:
   - App ID (META_APP_ID)
   - App Secret (META_APP_SECRET)
3. Go to Products → Instagram → Webhooks
4. Set up webhook and copy verify token (META_VERIFY_TOKEN)

### 2.4 Create Stripe Prices
1. In Stripe Dashboard, create three products with prices:
   - Free: $0/month (create as a free tier)
   - Starter: $6/month (price ID needed)
   - Pro: $18/month (price ID needed)
2. Update the pricing_plans table in Supabase with your Stripe price IDs

## 3. Stripe Setup

### 3.1 Create Stripe Account
1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Sign up or log in
3. Complete business verification if needed

### 3.2 Get API Keys
1. Go to Developers → API keys
2. Copy:
   - Secret key (STRIPE_SECRET_KEY)
   - Publishable key (NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY)

### 3.3 Setup Webhooks
1. Go to Developers → Webhooks
2. Add endpoint: https://yourdomain.com/api/webhooks/stripe
3. Select events to listen for:
   - checkout.session.completed
   - invoice.payment_succeeded
   - customer.subscription.updated
   - customer.subscription.deleted
4. Copy webhook secret (STRIPE_WEBHOOK_SECRET)

## 4. Environment Configuration

### 4.1 Create .env.local
Copy `.env.local.example` to `.env.local` and fill in all values:

```bash
# Meta / Facebook App Configuration
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
META_VERIFY_TOKEN=your_webhook_verify_token

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Application Configuration
NEXT_PUBLIC_APP_URL=https://yourdomain.com

# Encryption Key
TOKEN_ENCRYPTION_KEY=your_secure_encryption_key_min_32_chars
```

### 4.2 Generate Encryption Key
Run this command to generate a secure encryption key:
```bash
openssl rand -base64 32
```

## 5. Vercel Deployment

### 5.1 Install Vercel CLI
```bash
npm i -g vercel
```

### 5.2 Deploy to Vercel
1. Push your code to GitHub
2. Go to [Vercel](https://vercel.com)
3. Click "New Project"
4. Import your GitHub repository
5. Add environment variables in Vercel dashboard
6. Click "Deploy"

### 5.3 Configure Webhooks
After deployment:
1. Update your Meta app webhook URL to: https://yourdomain.com/api/webhooks/stripe
2. Update your Stripe webhook endpoint URL to: https://yourdomain.com/api/webhooks/stripe
3. Test webhooks to ensure they're working

## 6. Post-Deployment Setup

### 6.1 Test Instagram OAuth
1. Go to https://yourdomain.com/login
2. Create an account
3. Try connecting an Instagram account
4. Verify OAuth flow works correctly

### 6.2 Test Stripe Integration
1. Go to Billing page
2. Try upgrading to a paid plan
3. Verify checkout flow works
4. Test webhook events

### 6.3 Test Automations
1. Create a test automation
2. Test with a comment trigger
3. Verify DMs are sent correctly

## 7. Monitoring and Maintenance

### 7.1 Error Monitoring
- Set up error monitoring (Sentry, LogRocket, etc.)
- Monitor webhook failures
- Check Supabase logs regularly

### 7.2 Performance Monitoring
- Monitor API response times
- Check database query performance
- Monitor Stripe webhook processing

### 7.3 Security Considerations
- Regularly rotate API keys
- Monitor for suspicious activity
- Keep dependencies updated
- Use HTTPS everywhere

## 8. Troubleshooting

### Common Issues
1. **Instagram OAuth fails**: Check redirect URIs and app permissions
2. **Stripe webhooks not working**: Verify webhook URL and secret
3. **Database errors**: Check RLS policies and migrations
4. **Environment variables**: Ensure all required variables are set

### Debug Steps
1. Check browser console for errors
2. Review Vercel function logs
3. Check Supabase logs
4. Verify webhook signatures
5. Test API endpoints directly

## 9. Scaling Considerations

### Database Optimization
- Add indexes for frequently queried columns
- Consider read replicas for high traffic
- Monitor connection pool usage

### API Rate Limiting
- Implement rate limiting for Instagram API
- Cache frequently accessed data
- Use queue systems for heavy operations

### CDN and Caching
- Use Vercel's built-in CDN
- Cache static assets
- Consider Redis for session caching

## Support
For issues related to:
- **Supabase**: Check Supabase documentation and support
- **Stripe**: Refer to Stripe API documentation
- **Instagram Graph API**: Check Meta Developer documentation
- **Vercel**: Review Vercel deployment guides
