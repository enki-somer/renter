-- Migration: Add unit_display_name column to units table
-- This allows for flexible unit naming beyond just numbers

-- Add the unit_display_name column to the units table
ALTER TABLE units 
ADD COLUMN unit_display_name VARCHAR(255);

-- Add an index for the new column for better performance
CREATE INDEX idx_units_display_name ON units(unit_display_name);

-- Update existing units to use unit_number as display_name if not set
UPDATE units 
SET unit_display_name = unit_number 
WHERE unit_display_name IS NULL;

-- Add a comment to document the column purpose
COMMENT ON COLUMN units.unit_display_name IS 'Custom display name for the unit (can be any text, not just numbers)';





