-- Add total_area_sqm column to buildings table
-- This represents the total square meters of the building

DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.tables 
        WHERE table_name = 'buildings'
    ) THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'buildings' AND column_name = 'total_area_sqm'
        ) THEN
            ALTER TABLE buildings ADD COLUMN total_area_sqm DECIMAL(10,2);
            
            -- Add comment to column
            COMMENT ON COLUMN buildings.total_area_sqm IS 'Total area of the building in square meters';
        END IF;
    END IF;
END $$;

