-- Migration script to make building English fields nullable
-- This script updates existing databases to allow NULL values for English building fields

-- Make the name column nullable
ALTER TABLE buildings ALTER COLUMN name DROP NOT NULL;

-- Note: address and description columns are already nullable
-- No changes needed for those columns
