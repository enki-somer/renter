-- Create FCM Tokens table for storing Firebase Cloud Messaging tokens
-- This table stores FCM tokens for all user roles (admin, collector, owner) to receive push notifications

CREATE TABLE IF NOT EXISTS fcm_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    device_info JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for efficient queries
CREATE INDEX IF NOT EXISTS idx_fcm_tokens_user_id ON fcm_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_fcm_tokens_token ON fcm_tokens(token);

-- Add comment to table
COMMENT ON TABLE fcm_tokens IS 'Stores Firebase Cloud Messaging tokens for push notifications for all user roles';
COMMENT ON COLUMN fcm_tokens.user_id IS 'Reference to users table (supports admin, collector, owner roles)';
COMMENT ON COLUMN fcm_tokens.token IS 'Unique FCM token from Firebase';
COMMENT ON COLUMN fcm_tokens.device_info IS 'Optional device metadata (browser, OS, etc.)';

