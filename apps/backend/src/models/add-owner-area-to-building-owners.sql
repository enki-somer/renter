-- Add owner_area_sqm column to building_owners junction table
-- This represents the area (in square meters) owned by each owner in a building

DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'building_owners'
    ) THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'building_owners' AND column_name = 'owner_area_sqm'
        ) THEN
            -- Add column (nullable initially for existing data)
            ALTER TABLE building_owners ADD COLUMN owner_area_sqm DECIMAL(10,2);
            
            -- Add comment to column
            COMMENT ON COLUMN building_owners.owner_area_sqm IS 'Area owned by this owner in square meters';
            
            -- Create index for performance
            CREATE INDEX IF NOT EXISTS idx_building_owners_area ON building_owners(owner_area_sqm);
        END IF;
    END IF;
END $$;

-- Note: The constraint that sum of owner_area_sqm equals building.total_area_sqm
-- will be enforced at the application level for flexibility and better error messages.
-- A database trigger could be added later if needed for strict enforcement.

