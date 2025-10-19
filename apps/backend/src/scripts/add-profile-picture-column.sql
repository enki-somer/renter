-- Migration script to add profile picture columns to renters table
-- Safe migration with IF NOT EXISTS checks

-- Add profile_picture column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'renters' 
        AND column_name = 'profile_picture'
    ) THEN
        ALTER TABLE renters ADD COLUMN profile_picture BYTEA;
    END IF;
END $$;

-- Add profile_picture_mime_type column if it doesn't exist
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'renters' 
        AND column_name = 'profile_picture_mime_type'
    ) THEN
        ALTER TABLE renters ADD COLUMN profile_picture_mime_type VARCHAR(50);
    END IF;
END $$;

-- Add comment to document the new columns
COMMENT ON COLUMN renters.profile_picture IS 'Binary data for renter profile picture (JPEG/PNG)';
COMMENT ON COLUMN renters.profile_picture_mime_type IS 'MIME type of the profile picture (image/jpeg, image/png, etc.)';
