-- Create Payment Functions (UTF-8 Safe Version)
-- This script creates payment functions without encoding issues
-- Run this to fix encoding problems

-- Set client encoding to UTF-8
SET client_encoding TO 'UTF8';

-- ===========================================
-- CREATE OR REPLACE FUNCTION: update_payment_status()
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
    IF COALESCE(NEW.paid_amount, 0) >= (total_amount - 0.01) THEN
      NEW.status := 'paid';
      NEW.status_ar := E'\u0645\u062F\u0641\u0648\u0639'; -- مدفوع
    ELSIF COALESCE(NEW.paid_amount, 0) > 0 THEN
      NEW.status := 'partial_overdue';
      NEW.status_ar := E'\u062C\u0632\u0626\u064A \u0645\u062A\u0623\u062E\u0631'; -- جزئي متأخر
    ELSE
      NEW.status := 'overdue';
      NEW.status_ar := E'\u0645\u062A\u0623\u062E\u0631'; -- متأخر
    END IF;
  ELSE
    -- Payment is not overdue
    -- Use tolerance of 0.01 for floating-point comparison
    IF COALESCE(NEW.paid_amount, 0) >= (total_amount - 0.01) THEN
      NEW.status := 'paid';
      NEW.status_ar := E'\u0645\u062F\u0641\u0648\u0639'; -- مدفوع
    ELSIF COALESCE(NEW.paid_amount, 0) > 0 THEN
      NEW.status := 'partial';
      NEW.status_ar := E'\u062C\u0632\u0626\u064A'; -- جزئي
    ELSE
      NEW.status := 'pending';
      NEW.status_ar := E'\u0645\u0639\u0644\u0642'; -- معلق
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ===========================================
-- CREATE TRIGGERS (only if payments table exists)
-- ===========================================
DO $$ 
BEGIN
    -- Only create triggers if payments table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payments') THEN
        -- Drop existing triggers if they exist
        DROP TRIGGER IF EXISTS trigger_update_payment_status ON payments;
        DROP TRIGGER IF EXISTS trigger_validate_carryover_logic ON payments;
        DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;

        -- Create trigger for automatic payment status updates
        CREATE TRIGGER trigger_update_payment_status
          BEFORE INSERT OR UPDATE ON payments
          FOR EACH ROW
          EXECUTE FUNCTION update_payment_status();

        -- Create trigger for carryover validation (if function exists)
        IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'validate_carryover_logic') THEN
            CREATE TRIGGER trigger_validate_carryover_logic
              BEFORE INSERT OR UPDATE ON payments
              FOR EACH ROW
              EXECUTE FUNCTION validate_carryover_logic();
        END IF;

        -- Create trigger for updated_at timestamp
        CREATE TRIGGER update_payments_updated_at
          BEFORE UPDATE ON payments
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column();
        
        RAISE NOTICE 'Payment triggers created successfully';
    ELSE
        RAISE NOTICE 'Payments table does not exist. Triggers will not be created.';
    END IF;
END $$;

SELECT 'Payment functions and triggers created successfully!' as result;

