-- Renting Management App Database Schema
-- Arabic-friendly schema with proper indexing for performance

-- Enable UUID extension for unique IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Buildings table
CREATE TABLE buildings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    name_ar VARCHAR(255) NOT NULL,
    address TEXT,
    address_ar TEXT,
    total_floors INTEGER NOT NULL DEFAULT 1,
    description TEXT,
    description_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Floors table
CREATE TABLE floors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    floor_number INTEGER NOT NULL,
    name VARCHAR(255),
    name_ar VARCHAR(255),
    total_units INTEGER NOT NULL DEFAULT 1,
    floor_plan_image TEXT, -- URL to floor plan image
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(building_id, floor_number)
);

-- Units table (apartments, shops, etc.)
CREATE TABLE units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    unit_number VARCHAR(50) NOT NULL,
    unit_type VARCHAR(50) NOT NULL DEFAULT 'apartment', -- apartment, shop, office
    unit_type_ar VARCHAR(50) NOT NULL DEFAULT 'شقة',
    area_sqm DECIMAL(8,2), -- Area in square meters
    bedrooms INTEGER,
    bathrooms INTEGER,
    description TEXT,
    description_ar TEXT,
    position_x INTEGER, -- For visual editor positioning
    position_y INTEGER, -- For visual editor positioning
    width INTEGER DEFAULT 100, -- For visual editor sizing
    height INTEGER DEFAULT 100, -- For visual editor sizing
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(floor_id, unit_number)
);

-- Renters table
CREATE TABLE renters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    name_ar VARCHAR(255),
    phone VARCHAR(20),
    email VARCHAR(255),
    national_id VARCHAR(50),
    address TEXT,
    address_ar TEXT,
    emergency_contact_name VARCHAR(255),
    emergency_contact_phone VARCHAR(20),
    notes TEXT,
    notes_ar TEXT,
    profile_picture BYTEA,
    profile_picture_mime_type VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Leases table (rental agreements)
CREATE TABLE leases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    unit_id UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
    renter_id UUID NOT NULL REFERENCES renters(id) ON DELETE CASCADE,
    rent_amount DECIMAL(10,2) NOT NULL,
    rent_type VARCHAR(20) NOT NULL DEFAULT 'monthly', -- monthly, annual
    rent_type_ar VARCHAR(20) NOT NULL DEFAULT 'شهري',
    security_deposit DECIMAL(10,2) DEFAULT 0,
    lease_start_date DATE NOT NULL,
    lease_end_date DATE,
    payment_day INTEGER DEFAULT 1, -- Day of month for payment
    status VARCHAR(20) DEFAULT 'active', -- active, expired, terminated
    status_ar VARCHAR(20) DEFAULT 'نشط',
    contract_file TEXT, -- URL to contract file
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payments table
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lease_id UUID NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    payment_type VARCHAR(20) NOT NULL DEFAULT 'rent', -- rent, deposit, penalty
    payment_type_ar VARCHAR(20) NOT NULL DEFAULT 'إيجار',
    payment_method VARCHAR(20) DEFAULT 'cash', -- cash, bank_transfer, check
    payment_method_ar VARCHAR(20) DEFAULT 'نقدي',
    payment_date DATE NOT NULL,
    due_date DATE NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending', -- pending, paid, partial, overdue, partial_overdue
    status_ar VARCHAR(20) DEFAULT 'معلق',
    paid_amount DECIMAL(10,2) DEFAULT 0,
    balance DECIMAL(10,2) GENERATED ALWAYS AS (amount - paid_amount) STORED,
    -- Carryover fields for overdue rental management
    carryover_amount DECIMAL(10,2) DEFAULT 0, -- Amount carried over from previous unpaid periods
    carryover_from_payment_id UUID REFERENCES payments(id), -- Reference to the payment this carryover came from
    penalty_amount DECIMAL(10,2) DEFAULT 0, -- Late payment penalty
    total_amount DECIMAL(10,2) GENERATED ALWAYS AS (amount + carryover_amount + penalty_amount) STORED,
    receipt_number VARCHAR(100),
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Receipts table
CREATE TABLE receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    receipt_number VARCHAR(100) NOT NULL UNIQUE,
    receipt_type VARCHAR(20) DEFAULT 'payment', -- payment, refund
    amount DECIMAL(10,2) NOT NULL,
    collector_name VARCHAR(255),
    collector_name_ar VARCHAR(255),
    issued_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    printed_copies INTEGER DEFAULT 3, -- renter, collector, admin
    receipt_data JSONB, -- Store receipt details as JSON
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payment transactions table (for partial payments)
CREATE TABLE payment_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    receipt_id UUID REFERENCES receipts(id) ON DELETE SET NULL,
    amount DECIMAL(10,2) NOT NULL,
    transaction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(20) DEFAULT 'cash',
    payment_method_ar VARCHAR(20) DEFAULT 'نقدي',
    collector_name VARCHAR(255),
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Carryover history table (tracks carryover transactions for audit trail)
CREATE TABLE carryover_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    from_payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    to_payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    carryover_amount DECIMAL(10,2) NOT NULL,
    penalty_amount DECIMAL(10,2) DEFAULT 0,
    carryover_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reason VARCHAR(100) DEFAULT 'overdue_carryover',
    reason_ar VARCHAR(100) DEFAULT 'ترحيل متأخرات',
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX idx_buildings_name ON buildings(name);
CREATE INDEX idx_buildings_name_ar ON buildings(name_ar);
CREATE INDEX idx_floors_building_id ON floors(building_id);
CREATE INDEX idx_units_floor_id ON units(floor_id);
CREATE INDEX idx_units_building_id ON units(building_id);
CREATE INDEX idx_units_unit_number ON units(unit_number);
CREATE INDEX idx_renters_name ON renters(name);
CREATE INDEX idx_renters_name_ar ON renters(name_ar);
CREATE INDEX idx_renters_phone ON renters(phone);
CREATE INDEX idx_leases_unit_id ON leases(unit_id);
CREATE INDEX idx_leases_renter_id ON leases(renter_id);
CREATE INDEX idx_leases_status ON leases(status);
CREATE INDEX idx_payments_lease_id ON payments(lease_id);
CREATE INDEX idx_payments_due_date ON payments(due_date);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_payments_payment_date ON payments(payment_date);
CREATE INDEX idx_payments_carryover_from ON payments(carryover_from_payment_id);
CREATE INDEX idx_payments_carryover_amount ON payments(carryover_amount);
CREATE INDEX idx_receipts_receipt_number ON receipts(receipt_number);
CREATE INDEX idx_receipts_issued_date ON receipts(issued_date);
CREATE INDEX idx_carryover_history_from_payment ON carryover_history(from_payment_id);
CREATE INDEX idx_carryover_history_to_payment ON carryover_history(to_payment_id);
CREATE INDEX idx_carryover_history_date ON carryover_history(carryover_date);

-- Triggers to update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_buildings_updated_at BEFORE UPDATE ON buildings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_floors_updated_at BEFORE UPDATE ON floors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_units_updated_at BEFORE UPDATE ON units FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_renters_updated_at BEFORE UPDATE ON renters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_leases_updated_at BEFORE UPDATE ON leases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert sample data for development
INSERT INTO buildings (name, name_ar, address, address_ar, total_floors) VALUES
('Sunrise Complex', 'مجمع شروق الشمس', '123 Main Street', 'شارع الرئيسي ١٢٣', 3),
('Downtown Plaza', 'بلازا وسط المدينة', '456 City Center', 'مركز المدينة ٤٥٦', 5);

INSERT INTO floors (building_id, floor_number, name, name_ar, total_units) VALUES
((SELECT id FROM buildings WHERE name = 'Sunrise Complex'), 1, 'Ground Floor', 'الطابق الأرضي', 4),
((SELECT id FROM buildings WHERE name = 'Sunrise Complex'), 2, 'First Floor', 'الطابق الأول', 4),
((SELECT id FROM buildings WHERE name = 'Downtown Plaza'), 1, 'Ground Floor', 'الطابق الأرضي', 6);

-- Sample units will be inserted via the application
