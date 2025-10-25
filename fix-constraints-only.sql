-- Fix only the problematic data without cleaning everything
-- This script only fixes the constraint violations

-- Fix pending payments that have NULL payment_date
UPDATE payments 
SET payment_date = due_date 
WHERE payment_date IS NULL AND status = 'pending';

-- Remove any payment_transactions that reference non-existent payments
DELETE FROM payment_transactions 
WHERE payment_id NOT IN (SELECT id FROM payments);

-- Remove any receipts that reference non-existent payments  
DELETE FROM receipts 
WHERE payment_id NOT IN (SELECT id FROM payments);

-- Verify the fixes
SELECT 'Fixed payments with NULL payment_date:' as fix_type, COUNT(*) as count 
FROM payments 
WHERE payment_date = due_date AND status = 'pending'

UNION ALL

SELECT 'Remaining payment_transactions:', COUNT(*) 
FROM payment_transactions

UNION ALL

SELECT 'Remaining receipts:', COUNT(*) 
FROM receipts

UNION ALL

SELECT 'Total payments:', COUNT(*) 
FROM payments;
