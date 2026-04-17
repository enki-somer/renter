-- Allow longer receipt_type values (e.g. lease_cancellation_refund) than VARCHAR(20)
ALTER TABLE receipts ALTER COLUMN receipt_type TYPE VARCHAR(64);
