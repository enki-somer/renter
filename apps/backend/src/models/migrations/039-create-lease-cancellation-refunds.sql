-- Lease cancellation refunds table: tracks refunds issued when a lease is cancelled
CREATE TABLE IF NOT EXISTS lease_cancellation_refunds (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lease_id UUID REFERENCES leases(id) ON DELETE SET NULL,
    cancelled_by_admin_id UUID,
    cancellation_date DATE NOT NULL,
    days_used INTEGER,
    days_remaining INTEGER,
    total_period_days INTEGER,
    period_rent_amount DECIMAL(10,2) DEFAULT 0,
    period_services_fee DECIMAL(10,2) DEFAULT 0,
    period_insurance_amount DECIMAL(10,2) DEFAULT 0,
    rent_refund_amount DECIMAL(10,2) DEFAULT 0,
    services_refund_amount DECIMAL(10,2) DEFAULT 0,
    insurance_refund_amount DECIMAL(10,2) DEFAULT 0,
    total_refund_amount DECIMAL(10,2) DEFAULT 0,
    advance_settlements_reversed BOOLEAN DEFAULT false,
    reversed_settlement_ids UUID[] DEFAULT '{}',
    reversed_settlement_total DECIMAL(10,2) DEFAULT 0,
    receipt_id UUID REFERENCES receipts(id) ON DELETE SET NULL,
    payment_id UUID REFERENCES payments(id) ON DELETE SET NULL,
    building_id UUID REFERENCES buildings(id) ON DELETE SET NULL,
    unit_id UUID REFERENCES units(id) ON DELETE SET NULL,
    renter_id UUID REFERENCES renters(id) ON DELETE SET NULL,
    renter_name VARCHAR(255),
    unit_number VARCHAR(100),
    building_name_ar VARCHAR(255),
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_lcr_lease_id ON lease_cancellation_refunds(lease_id);
CREATE INDEX IF NOT EXISTS idx_lcr_building_id ON lease_cancellation_refunds(building_id);
CREATE INDEX IF NOT EXISTS idx_lcr_cancellation_date ON lease_cancellation_refunds(cancellation_date);
