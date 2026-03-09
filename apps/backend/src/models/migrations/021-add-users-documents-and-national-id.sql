-- Migration 021: Add documents and national_id columns to users table for collectors/owners
ALTER TABLE users
  ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS national_id VARCHAR(50);
