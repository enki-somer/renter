-- Migration: Create utility bills tables
-- This migration creates tables for electric & water bills uploaded by collectors

-- Utility bills table
CREATE TABLE IF NOT EXISTS utility_bills (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collector_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bill_image_url TEXT NOT NULL,
    note TEXT,
    note_ar TEXT,
    amount DECIMAL(10,2),
    bill_type VARCHAR(20) DEFAULT 'combined' CHECK (bill_type IN ('electric', 'water', 'combined')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Utility bill recipients table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS utility_bill_recipients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    bill_id UUID NOT NULL REFERENCES utility_bills(id) ON DELETE CASCADE,
    tenant_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    unit_id UUID REFERENCES units(id) ON DELETE SET NULL,
    renter_id UUID REFERENCES renters(id) ON DELETE SET NULL,
    acknowledged BOOLEAN DEFAULT FALSE,
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    tenant_response TEXT,
    tenant_response_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_utility_bills_collector ON utility_bills(collector_id);
CREATE INDEX IF NOT EXISTS idx_utility_bills_created_at ON utility_bills(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_utility_bill_recipients_bill ON utility_bill_recipients(bill_id);
CREATE INDEX IF NOT EXISTS idx_utility_bill_recipients_tenant ON utility_bill_recipients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_utility_bill_recipients_unit ON utility_bill_recipients(unit_id);
CREATE INDEX IF NOT EXISTS idx_utility_bill_recipients_acknowledged ON utility_bill_recipients(acknowledged);

-- Trigger to update updated_at timestamp
CREATE TRIGGER update_utility_bills_updated_at 
BEFORE UPDATE ON utility_bills 
FOR EACH ROW 
EXECUTE FUNCTION update_updated_at_column();


