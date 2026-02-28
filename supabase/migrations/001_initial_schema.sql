-- Enable Row Level Security
alter table if exists auth.users enable row level security;

-- Create profiles table
-- Stores user profile information linked to Supabase Auth
CREATE TABLE IF NOT EXISTS profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL,
    full_name TEXT,
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    USING (auth.uid() = id);

-- Create instagram_accounts table
-- Stores connected Instagram Business accounts
CREATE TABLE IF NOT EXISTS instagram_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    instagram_user_id TEXT NOT NULL,
    instagram_username TEXT NOT NULL,
    page_id TEXT NOT NULL,
    page_name TEXT NOT NULL,
    page_access_token TEXT NOT NULL, -- Encrypted
    token_expires_at TIMESTAMPTZ NOT NULL,
    profile_picture_url TEXT,
    is_active BOOLEAN DEFAULT true,
    webhook_subscribed BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, instagram_user_id)
);

-- Enable RLS on instagram_accounts
ALTER TABLE instagram_accounts ENABLE ROW LEVEL SECURITY;

-- Instagram accounts policies
CREATE POLICY "Users can view own instagram accounts"
    ON instagram_accounts FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own instagram accounts"
    ON instagram_accounts FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own instagram accounts"
    ON instagram_accounts FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own instagram accounts"
    ON instagram_accounts FOR DELETE
    USING (auth.uid() = user_id);

-- Create automations table
-- Stores keyword automation rules
CREATE TABLE IF NOT EXISTS automations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    instagram_account_id UUID NOT NULL REFERENCES instagram_accounts(id) ON DELETE CASCADE,
    keyword TEXT NOT NULL,
    dm_message TEXT NOT NULL,
    is_active BOOLEAN DEFAULT true,
    trigger_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(instagram_account_id, keyword)
);

-- Enable RLS on automations
ALTER TABLE automations ENABLE ROW LEVEL SECURITY;

-- Automations policies
CREATE POLICY "Users can view own automations"
    ON automations FOR SELECT
    USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own automations"
    ON automations FOR INSERT
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own automations"
    ON automations FOR UPDATE
    USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own automations"
    ON automations FOR DELETE
    USING (auth.uid() = user_id);

-- Create dm_logs table
-- Stores logs of sent DMs for tracking and analytics
CREATE TABLE IF NOT EXISTS dm_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    automation_id UUID NOT NULL REFERENCES automations(id) ON DELETE CASCADE,
    recipient_id TEXT NOT NULL,
    recipient_username TEXT NOT NULL,
    comment_id TEXT,
    message_sent TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('sent', 'failed', 'pending')),
    error_message TEXT,
    sent_at TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on dm_logs
ALTER TABLE dm_logs ENABLE ROW LEVEL SECURITY;

-- DM logs policies
CREATE POLICY "Users can view own dm logs"
    ON dm_logs FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM automations a
            WHERE a.id = dm_logs.automation_id
            AND a.user_id = auth.uid()
        )
    );

-- Create webhook_events table
-- Stores incoming webhook events for processing and debugging
CREATE TABLE IF NOT EXISTS webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_type TEXT NOT NULL,
    payload JSONB NOT NULL,
    processed BOOLEAN DEFAULT false,
    processed_at TIMESTAMPTZ,
    error_message TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS on webhook_events (service role only)
ALTER TABLE webhook_events ENABLE ROW LEVEL SECURITY;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_instagram_accounts_user_id ON instagram_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_instagram_accounts_ig_user_id ON instagram_accounts(instagram_user_id);
CREATE INDEX IF NOT EXISTS idx_automations_user_id ON automations(user_id);
CREATE INDEX IF NOT EXISTS idx_automations_instagram_account_id ON automations(instagram_account_id);
CREATE INDEX IF NOT EXISTS idx_dm_logs_automation_id ON dm_logs(automation_id);
CREATE INDEX IF NOT EXISTS idx_dm_logs_created_at ON dm_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_webhook_events_processed ON webhook_events(processed);
CREATE INDEX IF NOT EXISTS idx_webhook_events_created_at ON webhook_events(created_at);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_instagram_accounts_updated_at
    BEFORE UPDATE ON instagram_accounts
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_automations_updated_at
    BEFORE UPDATE ON automations
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.profiles (id, email, full_name, avatar_url)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'avatar_url'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new user signup
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_new_user();
