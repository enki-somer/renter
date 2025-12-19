-- Owner Advances and Settlements System
-- This script creates tables for managing financial transactions between admin and owners
-- (loans/advances to owners and debts from owners)

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Owner advances table (tracks loans given to owners)
-- Note: 'debt' type is disabled for now - only 'loan' is supported
CREATE TABLE IF NOT EXISTS owner_advances (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    building_id UUID REFERENCES buildings(id) ON DELETE SET NULL,
    admin_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    transaction_type VARCHAR(10) NOT NULL CHECK (transaction_type IN ('loan')), -- 'debt' disabled
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    remaining_balance DECIMAL(10,2) NOT NULL CHECK (remaining_balance >= 0),
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'partially_settled', 'fully_settled')),
    auto_deduct BOOLEAN NOT NULL DEFAULT true,
    transaction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    notes TEXT,
    notes_ar TEXT,
    receipt_url TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Owner advance settlements table (tracks partial or full settlements of advances)
CREATE TABLE IF NOT EXISTS owner_advance_settlements (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    advance_id UUID NOT NULL REFERENCES owner_advances(id) ON DELETE CASCADE,
    payment_transaction_id UUID REFERENCES payment_transactions(id) ON DELETE SET NULL,
    settled_amount DECIMAL(10,2) NOT NULL CHECK (settled_amount > 0),
    settlement_type VARCHAR(10) NOT NULL CHECK (settlement_type IN ('auto', 'manual')),
    settled_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    settled_by_admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_owner_advances_owner_id ON owner_advances(owner_id);
CREATE INDEX IF NOT EXISTS idx_owner_advances_building_id ON owner_advances(building_id);
CREATE INDEX IF NOT EXISTS idx_owner_advances_status ON owner_advances(status);
CREATE INDEX IF NOT EXISTS idx_owner_advances_transaction_date ON owner_advances(transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_owner_advance_settlements_advance_id ON owner_advance_settlements(advance_id);
CREATE INDEX IF NOT EXISTS idx_owner_advance_settlements_payment_transaction_id ON owner_advance_settlements(payment_transaction_id);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_owner_advances_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER owner_advances_updated_at
    BEFORE UPDATE ON owner_advances
    FOR EACH ROW
    EXECUTE FUNCTION update_owner_advances_updated_at();

-- Comments for documentation
COMMENT ON TABLE owner_advances IS 'Tracks loans/advances given to owners (debt type disabled for now)';
COMMENT ON COLUMN owner_advances.transaction_type IS 'Type of transaction: loan (money given to owner). Note: debt type is currently disabled';
COMMENT ON COLUMN owner_advances.remaining_balance IS 'Amount still pending to be settled';
COMMENT ON COLUMN owner_advances.auto_deduct IS 'Whether to automatically deduct from owner share when rent is collected';
COMMENT ON TABLE owner_advance_settlements IS 'Tracks settlements (partial or full) of owner advances';
COMMENT ON COLUMN owner_advance_settlements.settlement_type IS 'auto (deducted during rent collection) or manual (settled outside the system)';







