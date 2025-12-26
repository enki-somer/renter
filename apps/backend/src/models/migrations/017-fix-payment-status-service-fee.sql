-- Migration: Fix Payment Status Calculation to Include Service Fees
-- This migration fixes the payment status trigger to correctly calculate status
-- based on total amount (rent + service_fee) instead of just rent amount
-- Date: 2025-01-XX

-- ===========================================
-- 1. UPDATE PAYMENT STATUS TRIGGER FUNCTION
-- ===========================================
CREATE OR REPLACE FUNCTION update_payment_status()
RETURNS TRIGGER AS $$
DECLARE
  total_amount DECIMAL(10,2);
BEGIN
  -- Calculate total amount with tolerance for decimal precision
  -- amount already includes rent + service_fee (set in payment.service.ts)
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
-- 2. ENSURE TRIGGER EXISTS (if payments table exists)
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
-- 3. UPDATE EXISTING PAYMENTS STATUS (if needed)
-- ===========================================
DO $$ 
BEGIN
    -- Only update if payments table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payments') THEN
        -- Update payment statuses for payments that might have incorrect status
        -- This will trigger the updated function to recalculate status correctly
        UPDATE payments
        SET status = status  -- This will trigger the update_payment_status function
        WHERE status = 'paid' 
          AND paid_amount > 0 
          AND (paid_amount < (amount + COALESCE(carryover_amount, 0) + COALESCE(penalty_amount, 0) - 0.01));
        
        RAISE NOTICE 'Updated payment statuses for payments that may have incorrect status';
    ELSE
        RAISE NOTICE 'Payments table does not exist. Status update skipped.';
    END IF;
END $$;

-- ===========================================
-- SUCCESS MESSAGE
-- ===========================================
SELECT 'Migration 017 completed: Fixed payment status calculation to include service fees in total amount' as result;

