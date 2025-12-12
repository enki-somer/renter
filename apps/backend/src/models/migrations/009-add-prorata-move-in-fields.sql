-- Pro-Rata Move-In Payment Fields
-- This script adds fields to leases table for tracking actual move-in date and pro-rata payment

-- Add actual move-in date field (when tenant actually moved in, before lease start)
ALTER TABLE leases ADD COLUMN IF NOT EXISTS actual_move_in_date DATE;

-- Add pro-rata amount (calculated payment for days between move-in and lease start)
ALTER TABLE leases ADD COLUMN IF NOT EXISTS prorata_amount DECIMAL(10,2);

-- Add pro-rata days (number of days between move-in and lease start)
ALTER TABLE leases ADD COLUMN IF NOT EXISTS prorata_days INTEGER;

-- Add index for querying leases with move-in dates
CREATE INDEX IF NOT EXISTS idx_leases_actual_move_in_date ON leases(actual_move_in_date) WHERE actual_move_in_date IS NOT NULL;

-- Comments for documentation
COMMENT ON COLUMN leases.actual_move_in_date IS 'Actual date tenant moved in (may be before lease_start_date)';
COMMENT ON COLUMN leases.prorata_amount IS 'Pro-rata payment amount for days between actual_move_in_date and lease_start_date';
COMMENT ON COLUMN leases.prorata_days IS 'Number of days between actual_move_in_date and lease_start_date';

