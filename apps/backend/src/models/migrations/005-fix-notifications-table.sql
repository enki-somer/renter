-- Migration: Fix notifications table - standardize schema
-- Date: 2025-12-05
-- Description: Removes old columns and keeps only the new standardized columns

-- Drop old columns if they exist
DO $$ 
BEGIN
    -- Drop old message column if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'notifications' AND column_name = 'message'
    ) THEN
        ALTER TABLE notifications DROP COLUMN message;
    END IF;
    
    -- Drop old message_ar column if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'notifications' AND column_name = 'message_ar'
    ) THEN
        ALTER TABLE notifications DROP COLUMN message_ar;
    END IF;
    
    -- Drop old read column if it exists
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'notifications' AND column_name = 'read'
    ) THEN
        ALTER TABLE notifications DROP COLUMN read;
    END IF;
END $$;

-- Ensure body and body_ar columns exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'notifications' AND column_name = 'body'
    ) THEN
        ALTER TABLE notifications ADD COLUMN body TEXT NOT NULL DEFAULT '';
        ALTER TABLE notifications ALTER COLUMN body DROP DEFAULT;
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'notifications' AND column_name = 'body_ar'
    ) THEN
        ALTER TABLE notifications ADD COLUMN body_ar TEXT NOT NULL DEFAULT '';
        ALTER TABLE notifications ALTER COLUMN body_ar DROP DEFAULT;
    END IF;
END $$;

-- Ensure read_at column exists
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'notifications' AND column_name = 'read_at'
    ) THEN
        ALTER TABLE notifications ADD COLUMN read_at TIMESTAMP WITH TIME ZONE;
    END IF;
END $$;

