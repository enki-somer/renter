-- Services Fee Field
-- This script adds services_fee column to leases table for tracking monthly services fee collected with rent

-- Add services_fee column (nullable, monthly fee collected with rent but tracked separately)
ALTER TABLE leases ADD COLUMN IF NOT EXISTS services_fee DECIMAL(10,2) DEFAULT NULL;

-- Add comment for documentation
COMMENT ON COLUMN leases.services_fee IS 'Monthly services fee collected with rent but tracked separately. NULL means no services fee.';


