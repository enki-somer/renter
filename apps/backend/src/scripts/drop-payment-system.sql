-- Drop Payment System - Complete Database Cleanup
-- This script removes all payment-related database objects
-- Execute with caution - this will permanently delete all payment data

-- ===========================================
-- STEP 1: Drop Triggers (they depend on tables)
-- ===========================================

DROP TRIGGER IF EXISTS trigger_update_payment_status ON payments;
DROP TRIGGER IF EXISTS trigger_validate_carryover_logic ON payments;
DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;

-- ===========================================
-- STEP 2: Drop Indexes (they depend on tables)
-- ===========================================

DROP INDEX IF EXISTS idx_payments_lease_id;
DROP INDEX IF EXISTS idx_payments_due_date;
DROP INDEX IF EXISTS idx_payments_status;
DROP INDEX IF EXISTS idx_payments_payment_date;
DROP INDEX IF EXISTS idx_payments_carryover_from;
DROP INDEX IF EXISTS idx_payments_carryover_amount;
DROP INDEX IF EXISTS idx_receipts_receipt_number;
DROP INDEX IF EXISTS idx_receipts_issued_date;
DROP INDEX IF EXISTS idx_carryover_history_from_payment;
DROP INDEX IF EXISTS idx_carryover_history_to_payment;
DROP INDEX IF EXISTS idx_carryover_history_date;
DROP INDEX IF EXISTS idx_payments_status_balance;
DROP INDEX IF EXISTS idx_payments_carryover_source;

-- ===========================================
-- STEP 3: Drop Constraints (they depend on tables)
-- ===========================================

-- Drop constraints from payments table (if they exist)
ALTER TABLE payments DROP CONSTRAINT IF EXISTS check_payment_status_consistency;
ALTER TABLE payments DROP CONSTRAINT IF EXISTS check_amount_precision;
ALTER TABLE payments DROP CONSTRAINT IF EXISTS check_carryover_precision;
ALTER TABLE payments DROP CONSTRAINT IF EXISTS check_paid_precision;
ALTER TABLE payments DROP CONSTRAINT IF EXISTS check_penalty_precision;
ALTER TABLE payments DROP CONSTRAINT IF EXISTS check_positive_amounts;
ALTER TABLE payments DROP CONSTRAINT IF EXISTS check_paid_not_exceed_total;
ALTER TABLE payments DROP CONSTRAINT IF EXISTS check_carryover_reference;

-- ===========================================
-- STEP 4: Drop Functions (they may be referenced by triggers)
-- ===========================================

DROP FUNCTION IF EXISTS update_payment_status() CASCADE;
DROP FUNCTION IF EXISTS validate_carryover_logic() CASCADE;
DROP FUNCTION IF EXISTS check_payment_data_integrity() CASCADE;

-- Note: update_updated_at_column() is kept as it's used by other tables

-- ===========================================
-- STEP 5: Drop Tables (in dependency order)
-- ===========================================

-- Drop tables in reverse dependency order
-- First drop tables that reference payments
DROP TABLE IF EXISTS carryover_history CASCADE;
DROP TABLE IF EXISTS payment_transactions CASCADE;
DROP TABLE IF EXISTS receipts CASCADE;
DROP TABLE IF EXISTS payments CASCADE;

-- ===========================================
-- Verification
-- ===========================================

-- Check if all payment-related objects are removed
DO $$
DECLARE
    remaining_objects INTEGER;
BEGIN
    SELECT COUNT(*) INTO remaining_objects
    FROM information_schema.tables
    WHERE table_name IN ('payments', 'receipts', 'payment_transactions', 'carryover_history');
    
    IF remaining_objects > 0 THEN
        RAISE NOTICE 'Warning: Some payment tables still exist. Count: %', remaining_objects;
    ELSE
        RAISE NOTICE 'Success: All payment tables have been dropped.';
    END IF;
END $$;

