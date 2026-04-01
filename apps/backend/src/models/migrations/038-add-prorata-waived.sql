-- Early move-in prorata explicitly waived (no charge for days before lease start)
ALTER TABLE leases ADD COLUMN IF NOT EXISTS prorata_waived BOOLEAN NOT NULL DEFAULT FALSE;

COMMENT ON COLUMN leases.prorata_waived IS 'When true, prorata_amount is 0 by policy (days before lease start not charged); prorata_days still records the span';
