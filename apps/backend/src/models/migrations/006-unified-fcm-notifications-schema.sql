-- Migration: Unified FCM and Notifications Schema
-- Date: 2025-12-05
-- Description: Complete unified schema for FCM tokens and notifications
-- This migration can be safely run whether tables exist or not

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- FCM TOKENS TABLE
-- ============================================

-- Drop existing fcm_tokens table and recreate cleanly
DROP TABLE IF EXISTS fcm_tokens CASCADE;

CREATE TABLE fcm_tokens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token TEXT NOT NULL UNIQUE,
    device_type VARCHAR(50),
    device_name VARCHAR(255),
    platform VARCHAR(50),
    is_active BOOLEAN DEFAULT true,
    last_used_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for fcm_tokens
CREATE INDEX idx_fcm_tokens_user_id ON fcm_tokens(user_id);
CREATE INDEX idx_fcm_tokens_token ON fcm_tokens(token);
CREATE INDEX idx_fcm_tokens_is_active ON fcm_tokens(is_active);

-- Add comments for documentation
COMMENT ON TABLE fcm_tokens IS 'Stores Firebase Cloud Messaging device tokens for push notifications';
COMMENT ON COLUMN fcm_tokens.token IS 'FCM device token for sending push notifications';
COMMENT ON COLUMN fcm_tokens.is_active IS 'Whether this token is currently active and should receive notifications';

-- ============================================
-- NOTIFICATIONS TABLE
-- ============================================

-- Drop existing notifications table and recreate with clean schema
DROP TABLE IF EXISTS notifications CASCADE;

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    title VARCHAR(255) NOT NULL,
    title_ar VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    body_ar TEXT NOT NULL,
    data JSONB DEFAULT '{}'::jsonb,
    read_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for notifications
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_type ON notifications(type);
CREATE INDEX idx_notifications_read_at ON notifications(read_at);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, read_at) WHERE read_at IS NULL;

-- Add comments for documentation
COMMENT ON TABLE notifications IS 'Stores notification history for all users';
COMMENT ON COLUMN notifications.type IS 'Notification type: expense_created, expense_approved, expense_rejected, payment_collected, insurance_deposited, lease_created';
COMMENT ON COLUMN notifications.body IS 'Notification body in English';
COMMENT ON COLUMN notifications.body_ar IS 'Notification body in Arabic';
COMMENT ON COLUMN notifications.data IS 'Additional JSON data related to the notification';
COMMENT ON COLUMN notifications.read_at IS 'Timestamp when notification was marked as read, NULL if unread';

-- ============================================
-- TRIGGER FOR UPDATED_AT
-- ============================================

-- Create or replace the trigger function for updated_at
CREATE OR REPLACE FUNCTION update_fcm_tokens_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Drop trigger if exists and recreate
DROP TRIGGER IF EXISTS trigger_update_fcm_tokens_updated_at ON fcm_tokens;

CREATE TRIGGER trigger_update_fcm_tokens_updated_at
    BEFORE UPDATE ON fcm_tokens
    FOR EACH ROW
    EXECUTE FUNCTION update_fcm_tokens_updated_at();

-- ============================================
-- VERIFICATION
-- ============================================

-- Verify table structures
DO $$ 
BEGIN
    -- Verify fcm_tokens columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'fcm_tokens' 
        AND column_name = 'token'
    ) THEN
        RAISE EXCEPTION 'fcm_tokens table was not created properly';
    END IF;

    -- Verify notifications columns
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'notifications' 
        AND column_name = 'body'
    ) THEN
        RAISE EXCEPTION 'notifications table was not created properly';
    END IF;

    -- Verify notifications does not have old columns
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'notifications' 
        AND column_name IN ('message', 'message_ar', 'read')
    ) THEN
        RAISE EXCEPTION 'notifications table still has old columns';
    END IF;

    RAISE NOTICE 'FCM and Notifications schema verification successful';
END $$;





