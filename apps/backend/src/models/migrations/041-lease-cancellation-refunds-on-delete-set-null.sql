-- Allow building deletion while preserving lease cancellation refund audit records.
-- Unlink FK references instead of blocking deletes or cascading away financial history.

ALTER TABLE lease_cancellation_refunds
  ALTER COLUMN lease_id DROP NOT NULL;

ALTER TABLE lease_cancellation_refunds
  DROP CONSTRAINT IF EXISTS lease_cancellation_refunds_lease_id_fkey,
  DROP CONSTRAINT IF EXISTS lease_cancellation_refunds_receipt_id_fkey,
  DROP CONSTRAINT IF EXISTS lease_cancellation_refunds_payment_id_fkey,
  DROP CONSTRAINT IF EXISTS lease_cancellation_refunds_building_id_fkey,
  DROP CONSTRAINT IF EXISTS lease_cancellation_refunds_unit_id_fkey,
  DROP CONSTRAINT IF EXISTS lease_cancellation_refunds_renter_id_fkey;

ALTER TABLE lease_cancellation_refunds
  ADD CONSTRAINT lease_cancellation_refunds_lease_id_fkey
    FOREIGN KEY (lease_id) REFERENCES leases(id) ON DELETE SET NULL,
  ADD CONSTRAINT lease_cancellation_refunds_receipt_id_fkey
    FOREIGN KEY (receipt_id) REFERENCES receipts(id) ON DELETE SET NULL,
  ADD CONSTRAINT lease_cancellation_refunds_payment_id_fkey
    FOREIGN KEY (payment_id) REFERENCES payments(id) ON DELETE SET NULL,
  ADD CONSTRAINT lease_cancellation_refunds_building_id_fkey
    FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE SET NULL,
  ADD CONSTRAINT lease_cancellation_refunds_unit_id_fkey
    FOREIGN KEY (unit_id) REFERENCES units(id) ON DELETE SET NULL,
  ADD CONSTRAINT lease_cancellation_refunds_renter_id_fkey
    FOREIGN KEY (renter_id) REFERENCES renters(id) ON DELETE SET NULL;
