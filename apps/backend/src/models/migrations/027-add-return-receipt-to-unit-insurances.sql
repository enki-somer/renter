-- Add return_receipt_id to unit_insurances for return-to-tenant receipts
ALTER TABLE unit_insurances
ADD COLUMN IF NOT EXISTS return_receipt_id UUID REFERENCES receipts(id) ON DELETE SET NULL;

COMMENT ON COLUMN unit_insurances.return_receipt_id IS 'Receipt generated when insurance was returned to tenant';
