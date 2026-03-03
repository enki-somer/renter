-- Migration 020: Add collector-initiated loan support to owner_advances
-- Adds new statuses, audit trail columns, and indexes for analytics

-- Step 1: Drop the existing status CHECK constraint
ALTER TABLE owner_advances DROP CONSTRAINT IF EXISTS owner_advances_status_check;

-- Step 2: Re-add the constraint with new allowed values
ALTER TABLE owner_advances
  ADD CONSTRAINT owner_advances_status_check
  CHECK (status IN ('pending', 'partially_settled', 'fully_settled', 'awaiting_approval', 'rejected'));

-- Step 3: Add audit trail columns
ALTER TABLE owner_advances
  ADD COLUMN IF NOT EXISTS requested_by_collector_id UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS approved_by_admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS rejection_reason TEXT,
  ADD COLUMN IF NOT EXISTS approved_at TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS rejected_at TIMESTAMP WITH TIME ZONE;

-- Step 4: Make admin_id nullable so collector-created records can be inserted without an admin_id
--         (admin_id will be set at approval time)
ALTER TABLE owner_advances ALTER COLUMN admin_id DROP NOT NULL;

-- Step 5: Indexes for analytics and collector queries
CREATE INDEX IF NOT EXISTS idx_owner_advances_requested_by_collector
  ON owner_advances(requested_by_collector_id)
  WHERE requested_by_collector_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_owner_advances_approved_by_admin
  ON owner_advances(approved_by_admin_id)
  WHERE approved_by_admin_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_owner_advances_approved_at
  ON owner_advances(approved_at DESC)
  WHERE approved_at IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_owner_advances_rejected_at
  ON owner_advances(rejected_at DESC)
  WHERE rejected_at IS NOT NULL;

-- Comments for documentation
COMMENT ON COLUMN owner_advances.requested_by_collector_id IS 'Set when a collector submits a loan request; NULL for admin-created loans';
COMMENT ON COLUMN owner_advances.approved_by_admin_id IS 'Admin who approved the collector loan request';
COMMENT ON COLUMN owner_advances.rejection_reason IS 'Reason provided by admin when rejecting a collector loan request';
COMMENT ON COLUMN owner_advances.approved_at IS 'Timestamp when admin approved the loan (analytics)';
COMMENT ON COLUMN owner_advances.rejected_at IS 'Timestamp when admin rejected the loan (analytics)';
