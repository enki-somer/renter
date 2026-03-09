ALTER TABLE renters ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ DEFAULT NULL;

CREATE INDEX IF NOT EXISTS idx_renters_deleted_at ON renters(deleted_at);
