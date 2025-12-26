-- Migration: Remove check_paid_not_exceed_total Constraint
-- This migration removes the constraint that prevents paid_amount from exceeding amount
-- This is needed to support service fees which are collected with rent but can cause paid_amount > amount
-- Date: 2025-01-XX

-- ===========================================
-- 1. DROP THE CONSTRAINT
-- ===========================================
DO $$ 
BEGIN
    -- Drop the constraint if it exists
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'check_paid_not_exceed_total'
    ) THEN
        ALTER TABLE payments DROP CONSTRAINT check_paid_not_exceed_total;
        RAISE NOTICE 'Dropped constraint check_paid_not_exceed_total';
    ELSE
        RAISE NOTICE 'Constraint check_paid_not_exceed_total does not exist, skipping';
    END IF;
END $$;

-- ===========================================
-- 2. UPDATE STATUS CONSISTENCY CONSTRAINT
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
    
    -- Recreate with updated logic - amount already includes rent + service_fee
    ALTER TABLE payments ADD CONSTRAINT check_payment_status_consistency 
    CHECK (
      (status = 'paid' AND balance <= 0.01) OR
      (status = 'partial' AND paid_amount > 0 AND balance >= 0.01) OR
      (status = 'partial_overdue' AND paid_amount > 0 AND balance >= 0.01) OR
      (status = 'pending' AND paid_amount = 0) OR
      (status = 'overdue' AND paid_amount = 0)
    );
    
    RAISE NOTICE 'Updated check_payment_status_consistency constraint to allow negative balance for paid status when paid_amount >= amount';
END $$;

-- ===========================================
-- 3. UPDATE PAYMENT STATUS TRIGGER
-- ===========================================
CREATE OR REPLACE FUNCTION update_payment_status()
RETURNS TRIGGER AS $$
DECLARE
  total_amount DECIMAL(10,2);
BEGIN
  -- Calculate total amount with tolerance for decimal precision
  total_amount := COALESCE(NEW.amount, 0) + COALESCE(NEW.carryover_amount, 0) + COALESCE(NEW.penalty_amount, 0);
  
  -- Calculate if payment is overdue (5-day grace period)
  IF NEW.due_date < CURRENT_DATE - INTERVAL '5 days' THEN
      -- Payment is overdue
      -- Use tolerance of 0.01 for floating-point comparison
      -- amount already includes rent + service_fee, so check against total_amount only
      IF COALESCE(NEW.paid_amount, 0) >= (total_amount - 0.01) THEN
        NEW.status = 'paid';
        NEW.status_ar = 'مدفوع';
      ELSIF COALESCE(NEW.paid_amount, 0) > 0 THEN
        NEW.status = 'partial_overdue';
        NEW.status_ar = 'جزئي متأخر';
      ELSE
        NEW.status = 'overdue';
        NEW.status_ar = 'متأخر';
      END IF;
    ELSE
      -- Payment is not overdue
      -- Use tolerance of 0.01 for floating-point comparison
      -- amount already includes rent + service_fee, so check against total_amount only
      IF COALESCE(NEW.paid_amount, 0) >= (total_amount - 0.01) THEN
        NEW.status = 'paid';
        NEW.status_ar = 'مدفوع';
      ELSIF COALESCE(NEW.paid_amount, 0) > 0 THEN
        NEW.status = 'partial';
        NEW.status_ar = 'جزئي';
      ELSE
        NEW.status = 'pending';
        NEW.status_ar = 'معلق';
      END IF;
    END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ===========================================
-- 4. ENSURE TRIGGER EXISTS (if payments table exists)
-- ===========================================
DO $$ 
BEGIN
    -- Only create trigger if payments table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payments') THEN
        -- Drop existing trigger if it exists (to ensure it uses the updated function)
        DROP TRIGGER IF EXISTS trigger_update_payment_status ON payments;
        
        -- Recreate trigger to ensure it uses the updated function
        CREATE TRIGGER trigger_update_payment_status
          BEFORE INSERT OR UPDATE ON payments
          FOR EACH ROW
          EXECUTE FUNCTION update_payment_status();
        
        RAISE NOTICE 'Trigger trigger_update_payment_status recreated with updated function';
    ELSE
        RAISE NOTICE 'Payments table does not exist. Trigger will not be created.';
    END IF;
END $$;

-- ===========================================
-- SUCCESS MESSAGE
-- ===========================================
SELECT 'Migration 016 completed: Removed check_paid_not_exceed_total constraint and updated related constraints/triggers' as result;

