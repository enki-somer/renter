-- Migration: Add promotional payment type support to leases table
-- This migration adds support for promotional rent periods (discounted initial months)

-- Add payment_type column (default to 'basic' for backward compatibility)
ALTER TABLE leases 
ADD COLUMN IF NOT EXISTS payment_type VARCHAR(20) DEFAULT 'basic' CHECK (payment_type IN ('basic', 'promotional'));

-- Add promotional_rent_amount column (nullable, only used for promotional type)
ALTER TABLE leases 
ADD COLUMN IF NOT EXISTS promotional_rent_amount DECIMAL(10,2);

-- Add promotional_period_months column (nullable, number of months for promotional rate)
ALTER TABLE leases 
ADD COLUMN IF NOT EXISTS promotional_period_months INTEGER;

-- Add regular_rent_amount column (nullable, base rent amount after promotional period)
ALTER TABLE leases 
ADD COLUMN IF NOT EXISTS regular_rent_amount DECIMAL(10,2);

-- Update existing records: set payment_type = 'basic' and regular_rent_amount = rent_amount
UPDATE leases 
SET 
  payment_type = 'basic',
  regular_rent_amount = rent_amount
WHERE payment_type IS NULL OR regular_rent_amount IS NULL;

-- Set NOT NULL constraint on payment_type after data migration
ALTER TABLE leases 
ALTER COLUMN payment_type SET NOT NULL;

-- Set NOT NULL constraint on regular_rent_amount after data migration
ALTER TABLE leases 
ALTER COLUMN regular_rent_amount SET NOT NULL;

-- Add comments for documentation
COMMENT ON COLUMN leases.payment_type IS 'Payment type: basic (single amount) or promotional (discounted initial period)';
COMMENT ON COLUMN leases.promotional_rent_amount IS 'Rent amount during promotional period (only for promotional type)';
COMMENT ON COLUMN leases.promotional_period_months IS 'Number of months for promotional rate (only for promotional type)';
COMMENT ON COLUMN leases.regular_rent_amount IS 'Base rent amount (after promotional period for promotional type, or main amount for basic type)';

