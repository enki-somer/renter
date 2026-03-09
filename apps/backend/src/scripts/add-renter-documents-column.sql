-- Add documents JSONB column to renters table
-- Stores an array of { name, data (base64), mime_type } objects for tenant documents (ID, passport, etc.)
ALTER TABLE renters ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '[]';
