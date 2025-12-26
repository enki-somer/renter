-- Migration: Fix Payment Status Consistency Constraint Tolerance
-- This migration fixes the constraint to allow balance >= 0.01 instead of balance > 0.01
-- This fixes the issue where payments with exactly 0.01 balance fail the constraint
-- Date: 2025-01-XX

-- ===========================================
-- 1. DROP AND RECREATE THE CONSTRAINT
-- ===========================================
DO $$ 
BEGIN
    -- Drop existing constraint if it exists
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'check_payment_status_consistency'
    ) THEN
        ALTER TABLE payments DROP CONSTRAINT check_payment_status_consistency;
        RAISE NOTICE 'Dropped existing check_payment_status_consistency constraint';
    END IF;
    
    -- Recreate with updated logic - use >= instead of > for balance tolerance
    -- amount already includes rent + service_fee, so we only check balance
    ALTER TABLE payments ADD CONSTRAINT check_payment_status_consistency 
    CHECK (
      (status = 'paid' AND balance <= 0.01) OR
      (status = 'partial' AND paid_amount > 0 AND balance >= 0.01) OR
      (status = 'partial_overdue' AND paid_amount > 0 AND balance >= 0.01) OR
      (status = 'pending' AND paid_amount = 0) OR
      (status = 'overdue' AND paid_amount = 0)
    );
    
    RAISE NOTICE 'Updated check_payment_status_consistency constraint to use balance >= 0.01 for partial statuses';
END $$;

-- ===========================================
-- SUCCESS MESSAGE
-- ===========================================
SELECT 'Migration 018 completed: Fixed payment status consistency constraint to allow balance >= 0.01' as result;

