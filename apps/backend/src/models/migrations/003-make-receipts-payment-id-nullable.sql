-- Migration script to make payment_id nullable in receipts table
-- This allows insurance deposit receipts to be created without a payment_id
-- Run this if payment_id is currently NOT NULL

DO $$
BEGIN
    -- Check if payment_id column exists and is NOT NULL
    IF EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'receipts' 
        AND column_name = 'payment_id'
        AND is_nullable = 'NO'
    ) THEN
        -- Drop the NOT NULL constraint
        ALTER TABLE receipts ALTER COLUMN payment_id DROP NOT NULL;
        RAISE NOTICE 'Made payment_id nullable in receipts table';
    ELSE
        RAISE NOTICE 'payment_id column is already nullable or does not exist';
    END IF;
END $$;








