-- Create unit_insurances table for tracking insurance deposits
-- This table tracks insurance amounts from leases with dual status:
-- 1. Payment status: paid/unpaid (from tenant payment)
-- 2. Insurance status: held/deposited_to_owner/returned_to_tenant (admin action)

CREATE TABLE IF NOT EXISTS unit_insurances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lease_id UUID NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
    unit_id UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    insurance_amount DECIMAL(10,2) NOT NULL,
    payment_status VARCHAR(20) DEFAULT 'unpaid' CHECK (payment_status IN ('paid', 'unpaid')),
    insurance_status VARCHAR(20) DEFAULT 'held' CHECK (insurance_status IN ('held', 'deposited_to_owner', 'returned_to_tenant')),
    deposited_to_owner_id UUID REFERENCES users(id) ON DELETE SET NULL,
    deposit_date TIMESTAMP WITH TIME ZONE,
    return_date TIMESTAMP WITH TIME ZONE,
    deposit_receipt_id UUID REFERENCES receipts(id) ON DELETE SET NULL,
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(lease_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_unit_insurances_building_id ON unit_insurances(building_id);
CREATE INDEX IF NOT EXISTS idx_unit_insurances_unit_id ON unit_insurances(unit_id);
CREATE INDEX IF NOT EXISTS idx_unit_insurances_lease_id ON unit_insurances(lease_id);
CREATE INDEX IF NOT EXISTS idx_unit_insurances_payment_status ON unit_insurances(payment_status);
CREATE INDEX IF NOT EXISTS idx_unit_insurances_insurance_status ON unit_insurances(insurance_status);
CREATE INDEX IF NOT EXISTS idx_unit_insurances_deposited_to_owner ON unit_insurances(deposited_to_owner_id);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_unit_insurances_updated_at 
BEFORE UPDATE ON unit_insurances 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();

COMMENT ON TABLE unit_insurances IS 'Tracks insurance deposits from leases with payment and insurance status';
COMMENT ON COLUMN unit_insurances.payment_status IS 'Whether tenant has paid the insurance: paid or unpaid';
COMMENT ON COLUMN unit_insurances.insurance_status IS 'Current status of insurance: held (in safe), deposited_to_owner, or returned_to_tenant';
COMMENT ON COLUMN unit_insurances.deposited_to_owner_id IS 'Owner who received the insurance deposit (if insurance_status = deposited_to_owner)';
COMMENT ON COLUMN unit_insurances.deposit_receipt_id IS 'Receipt generated when insurance was deposited to owner';










