-- Owner Advance Receipts System
-- This script creates table for storing loan creation and deduction receipts

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Owner advance receipts table (stores receipts for loan creation and deductions)
CREATE TABLE IF NOT EXISTS owner_advance_receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    advance_id UUID NOT NULL REFERENCES owner_advances(id) ON DELETE CASCADE,
    settlement_id UUID REFERENCES owner_advance_settlements(id) ON DELETE SET NULL,
    receipt_type VARCHAR(20) NOT NULL CHECK (receipt_type IN ('loan_creation', 'deduction')),
    receipt_number VARCHAR(100) NOT NULL UNIQUE,
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    admin_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    amount DECIMAL(10,2) NOT NULL,
    remaining_balance DECIMAL(10,2), -- NULL for creation, populated for deductions
    building_id UUID REFERENCES buildings(id) ON DELETE SET NULL,
    settlement_type VARCHAR(10), -- 'auto' or 'manual' for deductions
    receipt_data JSONB NOT NULL DEFAULT '{}', -- Store all receipt details
    issued_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_owner_advance_receipts_advance_id ON owner_advance_receipts(advance_id);
CREATE INDEX IF NOT EXISTS idx_owner_advance_receipts_settlement_id ON owner_advance_receipts(settlement_id);
CREATE INDEX IF NOT EXISTS idx_owner_advance_receipts_owner_id ON owner_advance_receipts(owner_id);
CREATE INDEX IF NOT EXISTS idx_owner_advance_receipts_admin_id ON owner_advance_receipts(admin_id);
CREATE INDEX IF NOT EXISTS idx_owner_advance_receipts_receipt_type ON owner_advance_receipts(receipt_type);
CREATE INDEX IF NOT EXISTS idx_owner_advance_receipts_receipt_number ON owner_advance_receipts(receipt_number);
CREATE INDEX IF NOT EXISTS idx_owner_advance_receipts_issued_date ON owner_advance_receipts(issued_date DESC);

-- Comments for documentation
COMMENT ON TABLE owner_advance_receipts IS 'Stores receipts for loan creation and deduction transactions';
COMMENT ON COLUMN owner_advance_receipts.receipt_type IS 'Type of receipt: loan_creation (when loan is created) or deduction (when amount is deducted)';
COMMENT ON COLUMN owner_advance_receipts.remaining_balance IS 'Remaining balance after deduction (NULL for loan creation receipts)';
COMMENT ON COLUMN owner_advance_receipts.receipt_data IS 'JSONB field storing all receipt details for display';







