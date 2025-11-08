-- Add Collector System Tables
-- This script adds users, collector_buildings tables and updates payments table
-- Note: Payment table updates will be skipped if payment tables don't exist yet

-- Users table for authentication
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email_or_phone VARCHAR(255) NOT NULL UNIQUE, -- Username for login
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'collector' CHECK (role IN ('admin', 'collector', 'owner')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    name VARCHAR(255),
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Collector buildings junction table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS collector_buildings (
    collector_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (collector_id, building_id)
);

-- Owner buildings junction table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS building_owners (
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (owner_id, building_id)
);

-- Update payments table to include collector_id foreign key (only if table exists)
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'payments'
    ) THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'payments' AND column_name = 'collector_id'
        ) THEN
            ALTER TABLE payments ADD COLUMN collector_id UUID REFERENCES users(id) ON DELETE SET NULL;
        END IF;
    END IF;
END $$;

-- Update payment_transactions table to include collector_id foreign key (only if table exists)
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'payment_transactions'
    ) THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'payment_transactions' AND column_name = 'collector_id'
        ) THEN
            ALTER TABLE payment_transactions ADD COLUMN collector_id UUID REFERENCES users(id) ON DELETE SET NULL;
        END IF;
    END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_users_email_or_phone ON users(email_or_phone);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);
CREATE INDEX IF NOT EXISTS idx_collector_buildings_collector ON collector_buildings(collector_id);
CREATE INDEX IF NOT EXISTS idx_collector_buildings_building ON collector_buildings(building_id);
CREATE INDEX IF NOT EXISTS idx_building_owners_owner ON building_owners(owner_id);
CREATE INDEX IF NOT EXISTS idx_building_owners_building ON building_owners(building_id);

-- Create indexes on payment tables (only if tables exist)
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payments') THEN
        IF NOT EXISTS (
            SELECT 1 FROM pg_indexes 
            WHERE indexname = 'idx_payments_collector_id'
        ) THEN
            CREATE INDEX idx_payments_collector_id ON payments(collector_id);
        END IF;
    END IF;
END $$;

DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payment_transactions') THEN
        IF NOT EXISTS (
            SELECT 1 FROM pg_indexes 
            WHERE indexname = 'idx_payment_transactions_collector_id'
        ) THEN
            CREATE INDEX idx_payment_transactions_collector_id ON payment_transactions(collector_id);
        END IF;
    END IF;
END $$;

-- Add trigger to update updated_at for users table
-- Create or replace the trigger function (idempotent)
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger if it doesn't exist
DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

