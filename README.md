# SuperDM - Instagram DM Automation SaaS

A production-ready Instagram DM automation platform built with Next.js 14, TypeScript, Supabase, and Stripe.

## 🚀 Features

- **Instagram Graph API Integration** - Official Meta API for secure DM automation
- **Multi-user SaaS** - Complete authentication and user management
- **Keyword-based Triggers** - Auto-send DMs when users comment specific keywords
- **Subscription Plans** - Free, Starter ($6/mo), and Pro ($18/mo) tiers
- **Dark Modern UI** - Beautiful responsive dashboard with Tailwind CSS
- **Real-time Analytics** - Track DMs sent, engagement rates, and growth
- **Secure Architecture** - Row-level security, encrypted tokens, webhook validation

## 🛠 Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API routes, Server Actions
- **Database**: Supabase (PostgreSQL) with Row Level Security
- **Authentication**: Supabase Auth
- **Payments**: Stripe (subscriptions, webhooks)
- **API**: Instagram Graph API (Meta)
- **Deployment**: Vercel ready

## 📋 Core Features

### Authentication
- Supabase email/password login
- Protected dashboard routes
- Middleware session validation

### Instagram Integration
- OAuth flow with Instagram Graph API
- Secure token storage and auto-refresh
- Webhook event processing

### Automation Rules
- Keyword-triggered DMs
- Welcome messages for new followers
- Custom message templates with variables ({{username}})
- Delay options and emoji support

### Dashboard
- Modern dark theme sidebar layout
- Stats cards and analytics
- Automation management (CRUD)
- Instagram account connection status
- Billing and subscription management
- Account settings

### Pricing Plans
- **Free**: 100 DMs/month, 1 automation
- **Starter**: 1,000 DMs/month, 5 automations ($6/mo)
- **Pro**: Unlimited DMs/automations ($18/mo)

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Supabase account
- Stripe account
- Meta Developer account

### Installation

1. Clone and install dependencies:
```bash
git clone <repository-url>
cd superdm-v2
npm install
```

2. Set up environment variables:
```bash
cp .env.local.example .env.local
# Fill in all required variables (see DEPLOYMENT.md)
```

3. Set up database:
```bash
# Run migrations in Supabase SQL Editor:
# - supabase/migrations/001_initial_schema.sql
# - supabase/migrations/002_subscriptions_schema.sql
```

4. Start development server:
```bash
npm run dev
```

## 📁 Project Structure

```
src/
├── app/                    # Next.js 14 App Router
│   ├── api/               # API routes
│   │   ├── auth/          # Authentication endpoints
│   │   ├── automations/   # Automation CRUD
│   │   ├── accounts/      # Instagram accounts
│   │   ├── stripe/        # Payment processing
│   │   └── webhooks/      # Webhook handlers
│   ├── dashboard/         # Protected dashboard pages
│   ├── login/            # Authentication page
│   └── page.tsx          # Landing page
├── components/            # Reusable UI components
│   ├── accounts/         # Instagram account components
│   ├── automations/      # Automation components
│   └── dashboard/        # Dashboard components
├── lib/                  # Utility libraries
│   ├── supabase/         # Database clients
│   ├── stripe/           # Stripe configuration
│   ├── meta/             # Instagram API helpers
│   └── encryption.ts     # Token encryption
└── types/                # TypeScript type definitions
```

## 🔧 Configuration

### Environment Variables

Required variables in `.env.local`:

```bash
# Meta / Facebook App
META_APP_ID=your_meta_app_id
META_APP_SECRET=your_meta_app_secret
META_VERIFY_TOKEN=your_webhook_verify_token

# Supabase
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Stripe
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Application
NEXT_PUBLIC_APP_URL=http://localhost:3000
TOKEN_ENCRYPTION_KEY=your_secure_encryption_key_min_32_chars
```

## 🚀 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for complete deployment instructions including:

1. Supabase setup and migrations
2. Instagram app configuration (Meta Developer)
3. Stripe setup and webhook configuration
4. Vercel deployment steps

## 🔐 Security Features

- **Row Level Security** on all database tables
- **Encrypted token storage** for Instagram access tokens
- **Webhook signature validation** for Stripe events
- **Environment variable validation**
- **Rate limiting** and error handling
- **HTTPS-only** in production

## 📊 Database Schema

Key tables:
- `profiles` - User profiles linked to Supabase Auth
- `instagram_accounts` - Connected Instagram Business accounts
- `automations` - Keyword-based automation rules
- `dm_logs` - Sent DM tracking and analytics
- `subscriptions` - User subscription and plan info
- `usage_tracking` - Monthly usage limits and metrics
- `webhook_events` - Incoming webhook event logging

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For issues and questions:
- Check the [DEPLOYMENT.md](./DEPLOYMENT.md) troubleshooting section
- Review Supabase, Stripe, and Meta documentation
- Open an issue on GitHub

---

Built with ❤️ using Next.js 14, Supabase, and Stripe.
