-- Prevent double-booking: only one active lease per unit at any time
CREATE UNIQUE INDEX IF NOT EXISTS idx_leases_unique_active_unit
  ON leases(unit_id)
  WHERE status = 'active';
