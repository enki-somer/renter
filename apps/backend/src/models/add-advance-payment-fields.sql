-- Add advance payment fields to payments table
-- This migration adds support for advance rent payments

-- Add advance payment tracking fields
ALTER TABLE payments 
ADD COLUMN IF NOT EXISTS is_advance_payment BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS advance_period_months INTEGER,
ADD COLUMN IF NOT EXISTS advance_start_month INTEGER,
ADD COLUMN IF NOT EXISTS advance_start_year INTEGER,
ADD COLUMN IF NOT EXISTS advance_payment_id UUID REFERENCES payments(id);

-- Add index for advance payment lookups
CREATE INDEX IF NOT EXISTS idx_payments_advance_payment_id ON payments(advance_payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_is_advance ON payments(is_advance_payment);
CREATE INDEX IF NOT EXISTS idx_payments_advance_start ON payments(advance_start_month, advance_start_year);

-- Add comment for documentation
COMMENT ON COLUMN payments.is_advance_payment IS 'Indicates if this payment is an advance payment covering multiple months';
COMMENT ON COLUMN payments.advance_period_months IS 'Number of months covered by this advance payment';
COMMENT ON COLUMN payments.advance_start_month IS 'Starting month (1-12) for advance payment period';
COMMENT ON COLUMN payments.advance_start_year IS 'Starting year for advance payment period';
COMMENT ON COLUMN payments.advance_payment_id IS 'Reference to the original advance payment record (for linked future period payments)';

