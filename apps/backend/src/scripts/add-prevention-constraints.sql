-- PREVENTION MEASURES - Database Constraints to Prevent Future Issues
-- This script adds constraints and triggers to prevent the carryover calculation bugs

-- 1. ADD CHECK CONSTRAINTS FOR STATUS CONSISTENCY
ALTER TABLE payments ADD CONSTRAINT check_payment_status_consistency 
CHECK (
  (status = 'paid' AND balance <= 0.01) OR
  (status = 'partial' AND paid_amount > 0 AND balance >= 0.01) OR
  (status = 'partial_overdue' AND paid_amount > 0 AND balance >= 0.01) OR
  (status = 'pending' AND paid_amount = 0) OR
  (status = 'overdue' AND paid_amount = 0)
);

-- 2. ADD PRECISION CONSTRAINTS FOR MONETARY VALUES
ALTER TABLE payments ADD CONSTRAINT check_amount_precision 
CHECK (amount = ROUND(amount, 2));

ALTER TABLE payments ADD CONSTRAINT check_carryover_precision 
CHECK (carryover_amount = ROUND(carryover_amount, 2));

ALTER TABLE payments ADD CONSTRAINT check_paid_precision 
CHECK (paid_amount = ROUND(paid_amount, 2));

ALTER TABLE payments ADD CONSTRAINT check_penalty_precision 
CHECK (penalty_amount = ROUND(penalty_amount, 2));

-- 3. ADD LOGICAL CONSTRAINTS
ALTER TABLE payments ADD CONSTRAINT check_positive_amounts 
CHECK (amount >= 0 AND carryover_amount >= 0 AND paid_amount >= 0 AND penalty_amount >= 0);

-- Paid amount not exceeding total constraint - REMOVED
-- This constraint was removed to allow service fees to be collected with rent payments
-- Service fees are collected together with rent but paid_amount can exceed amount
-- ALTER TABLE payments ADD CONSTRAINT check_paid_not_exceed_total 
-- CHECK (paid_amount <= (amount + carryover_amount + penalty_amount));

-- 4. ADD CARRYOVER LOGIC CONSTRAINTS
ALTER TABLE payments ADD CONSTRAINT check_carryover_reference 
CHECK (
  (carryover_amount = 0 AND carryover_from_payment_id IS NULL) OR
  (carryover_amount > 0 AND carryover_from_payment_id IS NOT NULL)
);

-- 5. CREATE TRIGGER FOR AUTOMATIC STATUS UPDATES
CREATE OR REPLACE FUNCTION update_payment_status()
RETURNS TRIGGER AS $$
DECLARE
  total_amount DECIMAL(10,2);
BEGIN
  -- Calculate total amount with tolerance for decimal precision
  -- amount already includes rent + service_fee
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

-- Create trigger
DROP TRIGGER IF EXISTS trigger_update_payment_status ON payments;
CREATE TRIGGER trigger_update_payment_status
  BEFORE INSERT OR UPDATE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_payment_status();

-- 6. CREATE TRIGGER FOR CARRYOVER VALIDATION
CREATE OR REPLACE FUNCTION validate_carryover_logic()
RETURNS TRIGGER AS $$
BEGIN
  -- If carryover_amount > 0, ensure carryover_from_payment_id is set
  IF NEW.carryover_amount > 0 AND NEW.carryover_from_payment_id IS NULL THEN
    RAISE EXCEPTION 'Carryover amount > 0 but no source payment specified';
  END IF;
  
  -- If carryover_from_payment_id is set, ensure carryover_amount > 0
  IF NEW.carryover_from_payment_id IS NOT NULL AND NEW.carryover_amount = 0 THEN
    RAISE EXCEPTION 'Source payment specified but carryover amount is 0';
  END IF;
  
  -- Ensure carryover doesn't reference itself
  IF NEW.carryover_from_payment_id = NEW.id THEN
    RAISE EXCEPTION 'Payment cannot carryover from itself';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger
DROP TRIGGER IF EXISTS trigger_validate_carryover_logic ON payments;
CREATE TRIGGER trigger_validate_carryover_logic
  BEFORE INSERT OR UPDATE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION validate_carryover_logic();

-- 7. CREATE FUNCTION FOR DATA INTEGRITY CHECKS
CREATE OR REPLACE FUNCTION check_payment_data_integrity()
RETURNS TABLE (
  issue_type TEXT,
  payment_id UUID,
  issue_description TEXT
) AS $$
BEGIN
  -- Check for status inconsistencies
  RETURN QUERY
  SELECT 
    'status_inconsistency'::TEXT,
    p.id,
    'Status: ' || p.status || ', Balance: ' || p.balance || ', Paid: ' || p.paid_amount
  FROM payments p
  WHERE (
    (p.status = 'paid' AND p.balance > 0.01) OR
    (p.status = 'paid' AND p.paid_amount = 0) OR
    (p.status IN ('pending', 'overdue') AND p.balance = 0 AND p.paid_amount > 0)
  );
  
  -- Check for precision issues
  RETURN QUERY
  SELECT 
    'precision_issue'::TEXT,
    p.id,
    'Amount has more than 2 decimal places: ' || p.amount
  FROM payments p
  WHERE p.amount != ROUND(p.amount, 2);
  
  -- Check for carryover logic issues
  RETURN QUERY
  SELECT 
    'carryover_logic_issue'::TEXT,
    p.id,
    'Carryover amount: ' || p.carryover_amount || ', Source: ' || COALESCE(p.carryover_from_payment_id::TEXT, 'NULL')
  FROM payments p
  WHERE (
    (p.carryover_amount > 0 AND p.carryover_from_payment_id IS NULL) OR
    (p.carryover_amount = 0 AND p.carryover_from_payment_id IS NOT NULL)
  );
END;
$$ LANGUAGE plpgsql;

-- 8. CREATE INDEX FOR PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_payments_status_balance ON payments(status, balance);
CREATE INDEX IF NOT EXISTS idx_payments_carryover_source ON payments(carryover_from_payment_id);

-- 9. ADD COMMENTS FOR DOCUMENTATION
COMMENT ON CONSTRAINT check_payment_status_consistency ON payments IS 
'Ensures payment status matches the actual payment state (paid amount vs balance)';

COMMENT ON CONSTRAINT check_amount_precision ON payments IS 
'Ensures monetary amounts have at most 2 decimal places';

COMMENT ON CONSTRAINT check_carryover_reference ON payments IS 
'Ensures carryover logic is consistent (amount > 0 implies source payment exists)';

COMMENT ON FUNCTION update_payment_status() IS 
'Automatically updates payment status based on due date and paid amount';

COMMENT ON FUNCTION validate_carryover_logic() IS 
'Validates carryover logic to prevent circular references and inconsistencies';

COMMENT ON FUNCTION check_payment_data_integrity() IS 
'Checks for data integrity issues in payments table';

-- 10. CREATE VIEW FOR PAYMENT SUMMARY WITH VALIDATION
CREATE OR REPLACE VIEW payment_summary_validated AS
SELECT 
  p.id,
  p.lease_id,
  p.amount,
  p.carryover_amount,
  p.penalty_amount,
  p.total_amount,
  p.paid_amount,
  p.balance,
  p.status,
  p.status_ar,
  p.due_date,
  p.period_start,
  p.period_end,
  -- Validation flags
  CASE 
    WHEN (p.status = 'paid' AND p.balance > 0.01) THEN 'INVALID_STATUS'
    WHEN (p.status = 'paid' AND p.paid_amount = 0) THEN 'INVALID_STATUS'
    WHEN (p.amount != ROUND(p.amount, 2)) THEN 'PRECISION_ISSUE'
    WHEN (p.carryover_amount > 0 AND p.carryover_from_payment_id IS NULL) THEN 'CARRYOVER_ISSUE'
    ELSE 'VALID'
  END as validation_status
FROM payments p;

COMMENT ON VIEW payment_summary_validated IS 
'Payment summary with built-in validation status to quickly identify issues';

-- Success message
SELECT 'Prevention constraints and triggers added successfully!' as result;



