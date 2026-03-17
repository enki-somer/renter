-- ===========================================
-- UNIFIED DATABASE MIGRATION FILE
-- For Production Deployment (Hetzner/Coolify)
-- ===========================================
-- This file contains the complete database schema and initial admin user
-- ===========================================

-- ===========================================
-- PART 1: SCHEMA CREATION
-- ===========================================

-- Enable UUID extension for unique IDs
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ===========================================
-- BASE TABLES
-- ===========================================

-- Buildings table
CREATE TABLE IF NOT EXISTS buildings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255),
    name_ar VARCHAR(255) NOT NULL,
    address TEXT,
    address_ar TEXT,
    total_floors INTEGER NOT NULL DEFAULT 1,
    total_area_sqm DECIMAL(10,2),
    description TEXT,
    description_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Floors table
CREATE TABLE IF NOT EXISTS floors (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    floor_number INTEGER NOT NULL,
    name VARCHAR(255),
    name_ar VARCHAR(255),
    total_units INTEGER NOT NULL DEFAULT 1,
    floor_plan_image TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(building_id, floor_number)
);

-- Units table (apartments, shops, etc.)
CREATE TABLE IF NOT EXISTS units (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    floor_id UUID NOT NULL REFERENCES floors(id) ON DELETE CASCADE,
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    unit_number VARCHAR(50) NOT NULL,
    unit_display_name VARCHAR(255),
    unit_type VARCHAR(50) NOT NULL DEFAULT 'apartment',
    unit_type_ar VARCHAR(50) NOT NULL DEFAULT 'شقة',
    area_sqm DECIMAL(8,2),
    bedrooms INTEGER,
    bathrooms INTEGER,
    description TEXT,
    description_ar TEXT,
    position_x INTEGER,
    position_y INTEGER,
    width INTEGER DEFAULT 100,
    height INTEGER DEFAULT 100,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(floor_id, unit_number)
);

-- Users table for authentication (collector system)
-- NOTE: Must be created BEFORE renters (renters.user_id references users.id)
CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email_or_phone VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'collector' CHECK (role IN ('admin', 'collector', 'owner', 'tenant')),
    status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
    name VARCHAR(255),
    phone VARCHAR(20),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Renters table
CREATE TABLE IF NOT EXISTS renters (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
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
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Index for renter user_id
CREATE INDEX IF NOT EXISTS idx_renters_user_id ON renters(user_id);

-- Leases table (rental agreements)
CREATE TABLE IF NOT EXISTS leases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    unit_id UUID NOT NULL REFERENCES units(id) ON DELETE CASCADE,
    renter_id UUID NOT NULL REFERENCES renters(id) ON DELETE CASCADE,
    rent_amount DECIMAL(10,2) NOT NULL,
    rent_type VARCHAR(20) NOT NULL DEFAULT 'monthly',
    rent_type_ar VARCHAR(20) NOT NULL DEFAULT 'شهري',
    security_deposit DECIMAL(10,2) DEFAULT 0,
    insurance_amount DECIMAL(10,2) DEFAULT 0,
    lease_start_date DATE NOT NULL,
    lease_end_date DATE,
    payment_day INTEGER DEFAULT 1,
    status VARCHAR(20) DEFAULT 'active',
    status_ar VARCHAR(20) DEFAULT 'نشط',
    contract_file TEXT,
    notes TEXT,
    notes_ar TEXT,
    payment_type VARCHAR(20) DEFAULT 'basic' CHECK (payment_type IN ('basic', 'promotional')),
    promotional_rent_amount DECIMAL(10,2),
    promotional_period_months INTEGER,
    regular_rent_amount DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- PAYMENT SYSTEM TABLES
-- ===========================================

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    lease_id UUID NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    payment_type VARCHAR(20) NOT NULL DEFAULT 'rent',
    payment_type_ar VARCHAR(20) NOT NULL DEFAULT 'إيجار',
    payment_method VARCHAR(20) DEFAULT 'cash',
    payment_method_ar VARCHAR(20) DEFAULT 'نقدي',
    payment_date DATE NOT NULL,
    due_date DATE NOT NULL,
    period_start DATE NOT NULL,
    period_end DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    status_ar VARCHAR(20) DEFAULT 'معلق',
    paid_amount DECIMAL(10,2) DEFAULT 0,
    balance DECIMAL(10,2) GENERATED ALWAYS AS (amount + carryover_amount + penalty_amount - paid_amount) STORED,
    carryover_amount DECIMAL(10,2) DEFAULT 0,
    carryover_from_payment_id UUID REFERENCES payments(id),
    penalty_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) GENERATED ALWAYS AS (amount + carryover_amount + penalty_amount) STORED,
    receipt_number VARCHAR(100),
    collector_id UUID REFERENCES users(id) ON DELETE SET NULL,
    is_advance_payment BOOLEAN DEFAULT FALSE,
    advance_period_months INTEGER,
    advance_start_month INTEGER,
    advance_start_year INTEGER,
    advance_payment_id UUID REFERENCES payments(id),
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Receipts table
CREATE TABLE IF NOT EXISTS receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    receipt_number VARCHAR(100) NOT NULL UNIQUE,
    receipt_type VARCHAR(20) DEFAULT 'payment',
    amount DECIMAL(10,2) NOT NULL,
    collector_name VARCHAR(255),
    collector_name_ar VARCHAR(255),
    issued_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    printed_copies INTEGER DEFAULT 3,
    receipt_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Payment transactions table (for partial payments)
CREATE TABLE IF NOT EXISTS payment_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    receipt_id UUID REFERENCES receipts(id) ON DELETE SET NULL,
    amount DECIMAL(10,2) NOT NULL,
    transaction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    payment_method VARCHAR(20) DEFAULT 'cash',
    payment_method_ar VARCHAR(20) DEFAULT 'نقدي',
    collector_name VARCHAR(255),
    collector_id UUID REFERENCES users(id) ON DELETE SET NULL,
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Carryover history table (tracks carryover transactions for audit trail)
CREATE TABLE IF NOT EXISTS carryover_history (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    from_payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    to_payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
    carryover_amount DECIMAL(10,2) NOT NULL,
    carryover_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reason VARCHAR(100) DEFAULT 'overdue_carryover',
    reason_ar VARCHAR(100) DEFAULT 'ترحيل متأخرات',
    notes TEXT,
    notes_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- COLLECTOR SYSTEM TABLES
-- ===========================================

-- Collector buildings junction table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS collector_buildings (
    collector_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (collector_id, building_id)
);

-- Owner buildings junction table (many-to-many relationship)
CREATE TABLE IF NOT EXISTS building_owners (
    owner_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    owner_area_sqm DECIMAL(10,2),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (owner_id, building_id)
);

-- ===========================================
-- EXPENSE RECEIPTS TABLE
-- ===========================================

CREATE TABLE IF NOT EXISTS expense_receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    collector_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    building_id UUID REFERENCES buildings(id) ON DELETE SET NULL,
    amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
    description TEXT,
    description_ar TEXT,
    receipt_file_url TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
    reviewed_by UUID REFERENCES users(id),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    review_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- ===========================================
-- BUILDING RULES TABLE
-- ===========================================

CREATE TABLE IF NOT EXISTS building_rules (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
    section VARCHAR(50) NOT NULL CHECK (section IN (
        'noise', 
        'visitors', 
        'parking', 
        'pets', 
        'procedures', 
        'penalties', 
        'payment_policy'
    )),
    title VARCHAR(255),
    title_ar VARCHAR(255),
    content TEXT,
    content_ar TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(building_id, section)
);

-- ===========================================
-- INDEXES FOR PERFORMANCE
-- ===========================================

-- Buildings indexes
CREATE INDEX IF NOT EXISTS idx_buildings_name ON buildings(name);
CREATE INDEX IF NOT EXISTS idx_buildings_name_ar ON buildings(name_ar);

-- Floors indexes
CREATE INDEX IF NOT EXISTS idx_floors_building_id ON floors(building_id);

-- Units indexes
CREATE INDEX IF NOT EXISTS idx_units_floor_id ON units(floor_id);
CREATE INDEX IF NOT EXISTS idx_units_building_id ON units(building_id);
CREATE INDEX IF NOT EXISTS idx_units_unit_number ON units(unit_number);
CREATE INDEX IF NOT EXISTS idx_units_display_name ON units(unit_display_name);

-- Renters indexes
CREATE INDEX IF NOT EXISTS idx_renters_name ON renters(name);
CREATE INDEX IF NOT EXISTS idx_renters_phone ON renters(phone);
CREATE INDEX IF NOT EXISTS idx_renters_user_id ON renters(user_id);

-- Users indexes
CREATE INDEX IF NOT EXISTS idx_users_email_or_phone ON users(email_or_phone);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

-- Building rules indexes
CREATE INDEX IF NOT EXISTS idx_building_rules_building_id ON building_rules(building_id);
CREATE INDEX IF NOT EXISTS idx_building_rules_section ON building_rules(section);

-- Leases indexes
CREATE INDEX IF NOT EXISTS idx_leases_unit_id ON leases(unit_id);
CREATE INDEX IF NOT EXISTS idx_leases_renter_id ON leases(renter_id);
CREATE INDEX IF NOT EXISTS idx_leases_status ON leases(status);

-- Payments indexes
CREATE INDEX IF NOT EXISTS idx_payments_lease_id ON payments(lease_id);
CREATE INDEX IF NOT EXISTS idx_payments_due_date ON payments(due_date);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON payments(payment_date);
CREATE INDEX IF NOT EXISTS idx_payments_carryover_from ON payments(carryover_from_payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_carryover_amount ON payments(carryover_amount);
CREATE INDEX IF NOT EXISTS idx_payments_status_balance ON payments(status, balance);
CREATE INDEX IF NOT EXISTS idx_payments_carryover_source ON payments(carryover_from_payment_id) WHERE carryover_from_payment_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_payments_period_start ON payments(period_start);
CREATE INDEX IF NOT EXISTS idx_payments_collector_id ON payments(collector_id) WHERE collector_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_payments_advance_payment_id ON payments(advance_payment_id);
CREATE INDEX IF NOT EXISTS idx_payments_is_advance ON payments(is_advance_payment);
CREATE INDEX IF NOT EXISTS idx_payments_advance_start ON payments(advance_start_month, advance_start_year);

-- Receipts indexes
CREATE INDEX IF NOT EXISTS idx_receipts_receipt_number ON receipts(receipt_number);
CREATE INDEX IF NOT EXISTS idx_receipts_issued_date ON receipts(issued_date);
CREATE INDEX IF NOT EXISTS idx_receipts_payment_id ON receipts(payment_id);

-- Payment transactions indexes
CREATE INDEX IF NOT EXISTS idx_payment_transactions_payment_id ON payment_transactions(payment_id);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_transaction_date ON payment_transactions(transaction_date);
CREATE INDEX IF NOT EXISTS idx_payment_transactions_collector_id ON payment_transactions(collector_id) WHERE collector_id IS NOT NULL;

-- Carryover history indexes
CREATE INDEX IF NOT EXISTS idx_carryover_history_from_payment ON carryover_history(from_payment_id);
CREATE INDEX IF NOT EXISTS idx_carryover_history_to_payment ON carryover_history(to_payment_id);
CREATE INDEX IF NOT EXISTS idx_carryover_history_date ON carryover_history(carryover_date);

-- Collector buildings indexes
CREATE INDEX IF NOT EXISTS idx_collector_buildings_collector ON collector_buildings(collector_id);
CREATE INDEX IF NOT EXISTS idx_collector_buildings_building ON collector_buildings(building_id);

-- Building owners indexes
CREATE INDEX IF NOT EXISTS idx_building_owners_owner ON building_owners(owner_id);
CREATE INDEX IF NOT EXISTS idx_building_owners_building ON building_owners(building_id);
CREATE INDEX IF NOT EXISTS idx_building_owners_area ON building_owners(owner_area_sqm);

-- Expense receipts indexes
CREATE INDEX IF NOT EXISTS idx_expense_receipts_collector ON expense_receipts(collector_id);
CREATE INDEX IF NOT EXISTS idx_expense_receipts_status ON expense_receipts(status);
CREATE INDEX IF NOT EXISTS idx_expense_receipts_created_at ON expense_receipts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_expense_receipts_building ON expense_receipts(building_id);

-- ===========================================
-- FUNCTIONS
-- ===========================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to update payment status automatically
CREATE OR REPLACE FUNCTION update_payment_status()
RETURNS TRIGGER AS $$
DECLARE
  total_amount DECIMAL(10,2);
BEGIN
  -- Calculate total amount with tolerance for decimal precision
  total_amount := COALESCE(NEW.amount, 0) + COALESCE(NEW.carryover_amount, 0) + COALESCE(NEW.penalty_amount, 0);
  
  -- Calculate if payment is overdue (5-day grace period)
  IF NEW.due_date < CURRENT_DATE - INTERVAL '5 days' THEN
    -- Payment is overdue
    -- Use tolerance of 0.01 for floating-point comparison
    -- amount already includes rent + service_fee, so check against total_amount only
    IF COALESCE(NEW.paid_amount, 0) >= (total_amount - 0.01) THEN
      NEW.status = 'paid';
      NEW.status_ar = 'مدفوع';
    ELSIF COALESCE(NEW.paid_amount, 0) > 0 THEN
      NEW.status = 'partial_overdue';
      NEW.status_ar = 'جزئي متأخر';
    ELSE
      NEW.status = 'overdue';
      NEW.status_ar = 'متأخر';
    END IF;
  ELSE
    -- Payment is not overdue
    -- Use tolerance of 0.01 for floating-point comparison
    -- amount already includes rent + service_fee, so check against total_amount only
    IF COALESCE(NEW.paid_amount, 0) >= (total_amount - 0.01) THEN
      NEW.status = 'paid';
      NEW.status_ar = 'مدفوع';
    ELSIF COALESCE(NEW.paid_amount, 0) > 0 THEN
      NEW.status = 'partial';
      NEW.status_ar = 'جزئي';
    ELSE
      NEW.status = 'pending';
      NEW.status_ar = 'معلق';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function to validate carryover logic
CREATE OR REPLACE FUNCTION validate_carryover_logic()
RETURNS TRIGGER AS $$
BEGIN
  -- If carryover_amount > 0, ensure carryover_from_payment_id is set
  IF NEW.carryover_amount > 0 AND NEW.carryover_from_payment_id IS NULL THEN
    RAISE EXCEPTION 'Carryover amount > 0 but no source payment specified';
  END IF;
  
  -- If carryover_from_payment_id is set, ensure carryover_amount > 0
  IF NEW.carryover_from_payment_id IS NOT NULL AND NEW.carryover_amount = 0 THEN
    RAISE EXCEPTION 'Source payment specified but carryover amount is 0';
  END IF;
  
  -- Ensure carryover doesn't reference itself
  IF NEW.carryover_from_payment_id = NEW.id THEN
    RAISE EXCEPTION 'Payment cannot carryover from itself';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function for data integrity checks
CREATE OR REPLACE FUNCTION check_payment_data_integrity()
RETURNS TABLE (
  issue_type TEXT,
  payment_id UUID,
  issue_description TEXT
) AS $$
BEGIN
  -- Check for status inconsistencies
  RETURN QUERY
  SELECT 
    'status_inconsistency'::TEXT,
    p.id,
    'Status: ' || p.status || ', Balance: ' || p.balance || ', Paid: ' || p.paid_amount
  FROM payments p
  WHERE (
    (p.status = 'paid' AND p.balance > 0.01) OR
    (p.status = 'paid' AND p.paid_amount = 0) OR
    (p.status IN ('pending', 'overdue') AND p.balance = 0 AND p.paid_amount > 0)
  );
  
  -- Check for precision issues
  RETURN QUERY
  SELECT 
    'precision_issue'::TEXT,
    p.id,
    'Amount has more than 2 decimal places: ' || p.amount
  FROM payments p
  WHERE p.amount != ROUND(p.amount, 2);
  
  -- Check for carryover logic issues
  RETURN QUERY
  SELECT 
    'carryover_logic_issue'::TEXT,
    p.id,
    'Carryover amount: ' || p.carryover_amount || ', Source: ' || COALESCE(p.carryover_from_payment_id::TEXT, 'NULL')
  FROM payments p
  WHERE (
    (p.carryover_amount > 0 AND p.carryover_from_payment_id IS NULL) OR
    (p.carryover_amount = 0 AND p.carryover_from_payment_id IS NOT NULL)
  );
END;
$$ LANGUAGE plpgsql;

-- ===========================================
-- TRIGGERS
-- ===========================================

-- Triggers to update updated_at timestamps
DROP TRIGGER IF EXISTS update_buildings_updated_at ON buildings;
CREATE TRIGGER update_buildings_updated_at BEFORE UPDATE ON buildings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_floors_updated_at ON floors;
CREATE TRIGGER update_floors_updated_at BEFORE UPDATE ON floors FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_units_updated_at ON units;
CREATE TRIGGER update_units_updated_at BEFORE UPDATE ON units FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_renters_updated_at ON renters;
CREATE TRIGGER update_renters_updated_at BEFORE UPDATE ON renters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_users_updated_at ON users;
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_leases_updated_at ON leases;
CREATE TRIGGER update_leases_updated_at BEFORE UPDATE ON leases FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;
CREATE TRIGGER update_payments_updated_at BEFORE UPDATE ON payments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_expense_receipts_updated_at ON expense_receipts;
CREATE TRIGGER update_expense_receipts_updated_at BEFORE UPDATE ON expense_receipts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Payment status update trigger
DROP TRIGGER IF EXISTS trigger_update_payment_status ON payments;
CREATE TRIGGER trigger_update_payment_status
  BEFORE INSERT OR UPDATE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION update_payment_status();

-- Carryover validation trigger
DROP TRIGGER IF EXISTS trigger_validate_carryover_logic ON payments;
CREATE TRIGGER trigger_validate_carryover_logic
  BEFORE INSERT OR UPDATE ON payments
  FOR EACH ROW
  EXECUTE FUNCTION validate_carryover_logic();

-- ===========================================
-- CONSTRAINTS
-- ===========================================

-- Payment status consistency constraint
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'check_payment_status_consistency'
    ) THEN
        ALTER TABLE payments ADD CONSTRAINT check_payment_status_consistency 
        CHECK (
          (status = 'paid' AND balance <= 0.01) OR
          (status = 'partial' AND paid_amount > 0 AND balance >= 0.01) OR
          (status = 'partial_overdue' AND paid_amount > 0 AND balance >= 0.01) OR
          (status = 'pending' AND paid_amount = 0) OR
          (status = 'overdue' AND paid_amount = 0)
        );
    END IF;
END $$;

-- Amount precision constraints
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'check_amount_precision'
    ) THEN
        ALTER TABLE payments ADD CONSTRAINT check_amount_precision 
        CHECK (amount = ROUND(amount, 2));
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'check_carryover_precision'
    ) THEN
        ALTER TABLE payments ADD CONSTRAINT check_carryover_precision 
        CHECK (carryover_amount = ROUND(carryover_amount, 2));
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'check_paid_precision'
    ) THEN
        ALTER TABLE payments ADD CONSTRAINT check_paid_precision 
        CHECK (paid_amount = ROUND(paid_amount, 2));
    END IF;
END $$;

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'check_penalty_precision'
    ) THEN
        ALTER TABLE payments ADD CONSTRAINT check_penalty_precision 
        CHECK (penalty_amount = ROUND(penalty_amount, 2));
    END IF;
END $$;

-- Positive amounts constraint
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'check_positive_amounts'
    ) THEN
        ALTER TABLE payments ADD CONSTRAINT check_positive_amounts 
        CHECK (amount >= 0 AND carryover_amount >= 0 AND paid_amount >= 0 AND penalty_amount >= 0);
    END IF;
END $$;

-- Paid amount not exceeding total constraint - REMOVED
-- This constraint was removed to allow service fees to be collected with rent payments
-- Service fees are collected together with rent but paid_amount can exceed amount
-- DO $$ 
-- BEGIN
--     IF NOT EXISTS (
--         SELECT 1 FROM pg_constraint 
--         WHERE conname = 'check_paid_not_exceed_total'
--     ) THEN
--         ALTER TABLE payments ADD CONSTRAINT check_paid_not_exceed_total 
--         CHECK (paid_amount <= (amount + carryover_amount + penalty_amount));
--     END IF;
-- END $$;

-- Carryover reference constraint
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'check_carryover_reference'
    ) THEN
        ALTER TABLE payments ADD CONSTRAINT check_carryover_reference 
        CHECK (
          (carryover_amount = 0 AND carryover_from_payment_id IS NULL) OR
          (carryover_amount > 0 AND carryover_from_payment_id IS NOT NULL)
        );
    END IF;
END $$;

-- ===========================================
-- VIEWS
-- ===========================================

-- Payment summary view with validation
CREATE OR REPLACE VIEW payment_summary_validated AS
SELECT 
  p.id,
  p.lease_id,
  p.amount,
  p.carryover_amount,
  p.penalty_amount,
  p.total_amount,
  p.paid_amount,
  p.balance,
  p.status,
  p.status_ar,
  p.due_date,
  p.period_start,
  p.period_end,
  -- Validation flags
  CASE 
    WHEN (p.status = 'paid' AND p.balance > 0.01) THEN 'INVALID_STATUS'
    WHEN (p.status = 'paid' AND p.paid_amount = 0) THEN 'INVALID_STATUS'
    WHEN (p.amount != ROUND(p.amount, 2)) THEN 'PRECISION_ISSUE'
    WHEN (p.carryover_amount > 0 AND p.carryover_from_payment_id IS NULL) THEN 'CARRYOVER_ISSUE'
    ELSE 'VALID'
  END as validation_status
FROM payments p;

-- ===========================================
-- COMMENTS FOR DOCUMENTATION
-- ===========================================

COMMENT ON FUNCTION update_payment_status() IS 
'Automatically updates payment status based on due date and paid amount. Status values: pending, paid, partial, overdue, partial_overdue';

COMMENT ON FUNCTION validate_carryover_logic() IS 
'Validates carryover logic to prevent circular references and inconsistencies. Ensures carryover_amount > 0 has a source payment.';

COMMENT ON FUNCTION update_updated_at_column() IS 
'Automatically updates the updated_at timestamp column when a row is updated.';

COMMENT ON FUNCTION check_payment_data_integrity() IS 
'Checks for data integrity issues in payments table';

COMMENT ON TABLE expense_receipts IS 
'Expense receipts uploaded by collectors for admin review';

COMMENT ON COLUMN expense_receipts.building_id IS 
'Direct link to building for this expense. If NULL, expense applies to all collector buildings proportionally.';

COMMENT ON COLUMN payments.is_advance_payment IS 
'Indicates if this payment is an advance payment covering multiple months';

COMMENT ON COLUMN payments.advance_period_months IS 
'Number of months covered by this advance payment';

COMMENT ON COLUMN payments.advance_start_month IS 
'Starting month (1-12) for advance payment period';

COMMENT ON COLUMN payments.advance_start_year IS 
'Starting year for advance payment period';

COMMENT ON COLUMN payments.advance_payment_id IS 
'Reference to the original advance payment record (for linked future period payments)';

COMMENT ON COLUMN buildings.total_area_sqm IS 
'Total area of the building in square meters';

COMMENT ON COLUMN building_owners.owner_area_sqm IS 
'Area owned by this owner in square meters';

COMMENT ON COLUMN units.unit_display_name IS 
'Custom display name for the unit (can be any text, not just numbers)';

COMMENT ON COLUMN renters.profile_picture IS 
'Binary data for renter profile picture (JPEG/PNG)';

COMMENT ON COLUMN renters.profile_picture_mime_type IS 
'MIME type of the profile picture (image/jpeg, image/png, etc.)';

COMMENT ON COLUMN leases.payment_type IS 
'Payment type: basic (single amount) or promotional (discounted initial period)';

COMMENT ON COLUMN leases.promotional_rent_amount IS 
'Rent amount during promotional period (only for promotional type)';

COMMENT ON COLUMN leases.promotional_period_months IS 
'Number of months for promotional rate (only for promotional type)';

COMMENT ON COLUMN leases.regular_rent_amount IS 
'Base rent amount (after promotional period for promotional type, or main amount for basic type)';

COMMENT ON VIEW payment_summary_validated IS 
'Payment summary with built-in validation status to quickly identify issues';

-- ===========================================
-- PART 2: INITIAL ADMIN USER
-- ===========================================
-- Create default admin user for initial login
-- Username: admin
-- Password: 112233
-- Change this password after first login!
-- ===========================================

INSERT INTO users (id, email_or_phone, password_hash, role, status, name, created_at, updated_at)
VALUES (
  uuid_generate_v4(),
  'admin',
  '$2a$10$6qpwmFbPlFM0JZ5h3/Dt2eRAbqKp9vi..NXBgGkzKXAc4jTE1I/7W',
  'admin',
  'active',
  'Administrator',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT (email_or_phone) DO NOTHING;
