-- Migration: Add Contract HTML Fields
-- This migration adds fields to store HTML contract templates and edited versions
-- Date: 2025-01-XX

-- ===========================================
-- 1. ADD NEW COLUMNS TO LEASES TABLE
-- ===========================================
ALTER TABLE leases 
ADD COLUMN IF NOT EXISTS contract_html_filled TEXT,
ADD COLUMN IF NOT EXISTS contract_html_edited TEXT,
ADD COLUMN IF NOT EXISTS contract_html_version INTEGER DEFAULT 1,
ADD COLUMN IF NOT EXISTS contract_variables JSONB;

-- ===========================================
-- 2. ADD COMMENTS FOR DOCUMENTATION
-- ===========================================
COMMENT ON COLUMN leases.contract_html_filled IS 'Original filled HTML template (for comparison/rollback)';
COMMENT ON COLUMN leases.contract_html_edited IS 'User-edited HTML snapshot (authoritative version for PDF generation)';
COMMENT ON COLUMN leases.contract_html_version IS 'Version number for contract HTML (incremented on each edit)';
COMMENT ON COLUMN leases.contract_variables IS 'Original template variables stored as JSON (for regeneration)';

-- ===========================================
-- SUCCESS MESSAGE
-- ===========================================
SELECT 'Migration 019 completed: Added contract HTML fields to leases table' as result;

