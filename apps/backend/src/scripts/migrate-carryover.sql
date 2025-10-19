-- Migration script to add carryover functionality to existing database
-- This adds the carryover fields to the payments table and creates the carryover_history table

-- Add carryover fields to payments table
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS carryover_amount DECIMAL(10,2) DEFAULT 0,
ADD COLUMN IF NOT EXISTS carryover_from_payment_id UUID REFERENCES payments(id),
ADD COLUMN IF NOT EXISTS penalty_amount DECIMAL(10,2) DEFAULT 0;

-- Drop the existing balance column (computed column)
ALTER TABLE payments DROP COLUMN IF EXISTS balance;

-- Add new computed columns
ALTER TABLE payments 
ADD COLUMN total_amount DECIMAL(10,2) GENERATED ALWAYS AS (amount + carryover_amount + penalty_amount) STORED,
ADD COLUMN balance DECIMAL(10,2) GENERATED ALWAYS AS (amount + carryover_amount + penalty_amount - paid_amount) STORED;

-- Create carryover history table if it doesn't exist
CREATE TABLE IF NOT EXISTS carryover_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    from_payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    to_payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    carryover_amount DECIMAL(10,2) NOT NULL,
    penalty_amount DECIMAL(10,2) DEFAULT 0,
    carryover_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reason VARCHAR(100) DEFAULT 'overdue_carryover',
    reason_ar VARCHAR(100) DEFAULT 'ترحيل متأخرات',
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for carryover fields
CREATE INDEX IF NOT EXISTS idx_payments_carryover_from ON payments(carryover_from_payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_carryover_amount ON payments(carryover_amount);
CREATE INDEX IF NOT EXISTS idx_carryover_history_from_payment ON carryover_history(from_payment_id);
CREATE INDEX IF NOT EXISTS idx_carryover_history_to_payment ON carryover_history(to_payment_id);
CREATE INDEX IF NOT EXISTS idx_carryover_history_date ON carryover_history(carryover_date);

-- Update payment status enum to include partial_overdue
-- Note: PostgreSQL doesn't have built-in enum modification, so we use CHECK constraints or just rely on application validation

COMMIT;



