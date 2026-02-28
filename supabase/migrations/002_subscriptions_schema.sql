-- Create subscriptions table
-- Stores user subscription information and plan details
CREATE TABLE IF NOT EXISTS subscriptions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    stripe_customer_id TEXT UNIQUE,
    stripe_subscription_id TEXT UNIQUE,
    plan_id TEXT NOT NULL CHECK (plan_id IN ('free', 'starter', 'pro')),
    status TEXT NOT NULL CHECK (status IN ('active', 'canceled', 'past_due', 'unpaid')),
    current_period_start TIMESTAMPTZ,
    current_period_end TIMESTAMPTZ,
    cancel_at_period_end BOOLEAN DEFAULT false,
    dm_limit_per_month INTEGER NOT NULL,
    automation_limit INTEGER NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id)
);

-- Enable RLS on subscriptions
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;

-- Subscriptions policies
CREATE POLICY "Users can view own subscription"
    ON subscriptions FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own subscription"
    ON subscriptions FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own subscription"
    ON subscriptions FOR UPDATE
    USING (auth.uid() = user_id);

-- Create usage_tracking table
-- Tracks monthly usage for billing and limits
CREATE TABLE IF NOT EXISTS usage_tracking (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    month_start_date TIMESTAMPTZ NOT NULL,
    dms_sent INTEGER DEFAULT 0,
    automations_active INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, month_start_date)
);

-- Enable RLS on usage_tracking
ALTER TABLE usage_tracking ENABLE ROW LEVEL SECURITY;

-- Usage tracking policies
CREATE POLICY "Users can view own usage"
    ON usage_tracking FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own usage"
    ON usage_tracking FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own usage"
    ON usage_tracking FOR UPDATE
    USING (auth.uid() = user_id);

-- Create pricing_plans table for reference
CREATE TABLE IF NOT EXISTS pricing_plans (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    price INTEGER NOT NULL, -- in cents
    dm_limit_per_month INTEGER NOT NULL,
    automation_limit INTEGER NOT NULL,
    features JSONB NOT NULL,
    stripe_price_id TEXT UNIQUE,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert default pricing plans
INSERT INTO pricing_plans (id, name, price, dm_limit_per_month, automation_limit, features) VALUES
('free', 'Free', 0, 100, 1, '["100 DMs/month", "1 automation", "Basic support"]'),
('starter', 'Starter', 600, 1000, 5, '["1,000 DMs/month", "5 automations", "Priority support", "Advanced analytics"]'),
('pro', 'Pro', 1800, 10000, -1, '["Unlimited DMs/month", "Unlimited automations", "24/7 support", "Custom features"]')
ON CONFLICT (id) DO NOTHING;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_customer_id ON subscriptions(stripe_customer_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_stripe_subscription_id ON subscriptions(stripe_subscription_id);
CREATE INDEX IF NOT EXISTS idx_usage_tracking_user_id ON usage_tracking(user_id);
CREATE INDEX IF NOT EXISTS idx_usage_tracking_month_start ON usage_tracking(month_start_date);

-- Create trigger for updated_at on subscriptions
CREATE TRIGGER update_subscriptions_updated_at
    BEFORE UPDATE ON subscriptions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create trigger for updated_at on usage_tracking
CREATE TRIGGER update_usage_tracking_updated_at
    BEFORE UPDATE ON usage_tracking
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create function to handle new user subscription
CREATE OR REPLACE FUNCTION public.create_free_subscription()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.subscriptions (user_id, plan_id, status, dm_limit_per_month, automation_limit)
    VALUES (
        NEW.id,
        'free',
        'active',
        100,
        1
    );
    
    -- Create initial usage tracking
    INSERT INTO public.usage_tracking (user_id, month_start_date)
    VALUES (
        NEW.id,
        DATE_TRUNC('month', NOW())
    );
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user subscription
CREATE TRIGGER on_auth_user_created_subscription
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.create_free_subscription();

-- Function to get current usage for a user
CREATE OR REPLACE FUNCTION public.get_current_usage(p_user_id UUID)
RETURNS TABLE (
    dms_sent INTEGER,
    automations_active INTEGER,
    dm_limit INTEGER,
    automation_limit INTEGER,
    plan_id TEXT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        COALESCE(ut.dms_sent, 0) as dms_sent,
        COALESCE(ut.automations_active, 0) as automations_active,
        s.dm_limit_per_month as dm_limit,
        s.automation_limit as automation_limit,
        s.plan_id as plan_id
    FROM subscriptions s
    LEFT JOIN usage_tracking ut ON s.user_id = ut.user_id 
        AND ut.month_start_date = DATE_TRUNC('month', NOW())
    WHERE s.user_id = p_user_id AND s.status = 'active';
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
