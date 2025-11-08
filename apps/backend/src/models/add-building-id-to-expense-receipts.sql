-- Add building_id column to expense_receipts table
-- This allows expenses to be directly linked to buildings instead of only through collectors

-- Add building_id column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'expense_receipts' AND column_name = 'building_id'
    ) THEN
        ALTER TABLE expense_receipts 
        ADD COLUMN building_id UUID REFERENCES buildings(id) ON DELETE SET NULL;
        
        -- Create index for better query performance
        CREATE INDEX IF NOT EXISTS idx_expense_receipts_building ON expense_receipts(building_id);
        
        RAISE NOTICE 'Added building_id column to expense_receipts table';
    ELSE
        RAISE NOTICE 'building_id column already exists in expense_receipts table';
    END IF;
END $$;

-- Add comment to column
COMMENT ON COLUMN expense_receipts.building_id IS 'Direct link to building for this expense. If NULL, expense applies to all collector buildings proportionally.';

