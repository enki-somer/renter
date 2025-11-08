-- Migration script to add insurance_amount column to leases table
-- Run this if the column doesn't exist in your database

-- Check if column exists, if not add it
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'leases' 
        AND column_name = 'insurance_amount'
    ) THEN
        ALTER TABLE leases ADD COLUMN insurance_amount DECIMAL(10,2) DEFAULT 0;
        RAISE NOTICE 'Column insurance_amount added to leases table';
    ELSE
        RAISE NOTICE 'Column insurance_amount already exists in leases table';
    END IF;
END $$;

