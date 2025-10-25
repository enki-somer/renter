-- Migration script to remove name_ar column from renters table
-- This script removes the English name field from renters table

-- Drop the index first
DROP INDEX IF EXISTS idx_renters_name_ar;

-- Remove the name_ar column
ALTER TABLE renters DROP COLUMN IF EXISTS name_ar;
