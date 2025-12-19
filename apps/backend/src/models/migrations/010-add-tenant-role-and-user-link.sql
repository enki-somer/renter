-- Migration: Add tenant role and link renters to users
-- This migration adds tenant role support and links renters to user accounts

-- Step 1: Update users table to include 'tenant' role
DO $$ 
BEGIN
    -- Check if constraint exists and drop it
    IF EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'users_role_check' 
        AND table_name = 'users'
    ) THEN
        ALTER TABLE users DROP CONSTRAINT users_role_check;
    END IF;
    
    -- Add new constraint with tenant role
    ALTER TABLE users ADD CONSTRAINT users_role_check 
        CHECK (role IN ('admin', 'collector', 'owner', 'tenant'));
END $$;

-- Step 2: Add user_id column to renters table if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'renters' 
        AND column_name = 'user_id'
    ) THEN
        ALTER TABLE renters 
        ADD COLUMN user_id UUID REFERENCES users(id) ON DELETE SET NULL;
        
        -- Create index for better query performance
        CREATE INDEX IF NOT EXISTS idx_renters_user_id ON renters(user_id);
    END IF;
END $$;




