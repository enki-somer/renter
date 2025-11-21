-- Create Payments Tables and Functions/Triggers
-- This script creates payment tables if they don't exist and sets up functions/triggers
-- Run this AFTER running schema.sql to ensure all base tables exist
-- UTF-8 encoding required - save file as UTF-8 before running

-- ===========================================
-- 0. CREATE PAYMENTS TABLE IF NOT EXISTS
-- ===========================================
DO $$ 
BEGIN
    -- Create payments table if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payments') THEN
        EXECUTE '
        CREATE TABLE payments (
            id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            lease_id UUID NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
            amount DECIMAL(10,2) NOT NULL,
            payment_type VARCHAR(20) NOT NULL DEFAULT ''rent'',
            payment_type_ar VARCHAR(20) NOT NULL DEFAULT ''إيجار'',
            payment_method VARCHAR(20) DEFAULT ''cash'',
            payment_method_ar VARCHAR(20) DEFAULT ''نقدي'',
            payment_date DATE NOT NULL,
            due_date DATE NOT NULL,
            period_start DATE NOT NULL,
            period_end DATE NOT NULL,
            status VARCHAR(20) DEFAULT ''pending'',
            status_ar VARCHAR(20) DEFAULT ''معلق'',
            paid_amount DECIMAL(10,2) DEFAULT 0,
            balance DECIMAL(10,2) GENERATED ALWAYS AS (amount + carryover_amount + penalty_amount - paid_amount) STORED,
            carryover_amount DECIMAL(10,2) DEFAULT 0,
            carryover_from_payment_id UUID REFERENCES payments(id),
            penalty_amount DECIMAL(10,2) DEFAULT 0,
            total_amount DECIMAL(10,2) GENERATED ALWAYS AS (amount + carryover_amount + penalty_amount) STORED,
            receipt_number VARCHAR(100),
            notes TEXT,
            notes_ar TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )';
        
        RAISE NOTICE 'Payments table created successfully';
    ELSE
        RAISE NOTICE 'Payments table already exists';
    END IF;
    
    -- Add collector_id column if it doesn't exist
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payments') THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'payments' AND column_name = 'collector_id'
        ) THEN
            ALTER TABLE payments ADD COLUMN collector_id UUID REFERENCES users(id) ON DELETE SET NULL;
            RAISE NOTICE 'Added collector_id column to payments table';
        END IF;
    END IF;
    
    -- Create receipts table if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'receipts') THEN
        EXECUTE '
        CREATE TABLE receipts (
            id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
            receipt_number VARCHAR(100) NOT NULL UNIQUE,
            receipt_type VARCHAR(20) DEFAULT ''payment'',
            amount DECIMAL(10,2) NOT NULL,
            collector_name VARCHAR(255),
            collector_name_ar VARCHAR(255),
            issued_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            printed_copies INTEGER DEFAULT 3,
            receipt_data JSONB,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )';
        
        RAISE NOTICE 'Receipts table created successfully';
    END IF;
    
    -- Create payment_transactions table if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payment_transactions') THEN
        EXECUTE '
        CREATE TABLE payment_transactions (
            id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
            payment_id UUID NOT NULL REFERENCES payments(id) ON DELETE CASCADE,
            receipt_id UUID REFERENCES receipts(id) ON DELETE SET NULL,
            amount DECIMAL(10,2) NOT NULL,
            transaction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
            payment_method VARCHAR(20) DEFAULT ''cash'',
            payment_method_ar VARCHAR(20) DEFAULT ''نقدي'',
            collector_name VARCHAR(255),
            notes TEXT,
            notes_ar TEXT,
            created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )';
        
        RAISE NOTICE 'Payment transactions table created successfully';
    END IF;
    
    -- Add collector_id to payment_transactions if it doesn't exist
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payment_transactions') THEN
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'payment_transactions' AND column_name = 'collector_id'
        ) THEN
            ALTER TABLE payment_transactions ADD COLUMN collector_id UUID REFERENCES users(id) ON DELETE SET NULL;
            RAISE NOTICE 'Added collector_id column to payment_transactions table';
        END IF;
    END IF;
END $$;

-- ===========================================
-- 1. CREATE OR REPLACE FUNCTION: update_payment_status()
-- ===========================================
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

-- ===========================================
-- 2. CREATE OR REPLACE FUNCTION: validate_carryover_logic()
-- ===========================================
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

-- ===========================================
-- 3. CREATE OR REPLACE FUNCTION: update_updated_at_column()
-- ===========================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ===========================================
-- 4. CREATE TRIGGERS (only if payments table exists)
-- ===========================================
DO $$ 
BEGIN
    -- Only create triggers if payments table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payments') THEN
        -- Drop existing triggers if they exist
        DROP TRIGGER IF EXISTS trigger_update_payment_status ON payments;
        DROP TRIGGER IF EXISTS trigger_validate_carryover_logic ON payments;
        DROP TRIGGER IF EXISTS update_payments_updated_at ON payments;

        -- Create trigger for automatic payment status updates
        EXECUTE '
        CREATE TRIGGER trigger_update_payment_status
          BEFORE INSERT OR UPDATE ON payments
          FOR EACH ROW
          EXECUTE FUNCTION update_payment_status()';

        -- Create trigger for carryover validation
        EXECUTE '
        CREATE TRIGGER trigger_validate_carryover_logic
          BEFORE INSERT OR UPDATE ON payments
          FOR EACH ROW
          EXECUTE FUNCTION validate_carryover_logic()';

        -- Create trigger for updated_at timestamp
        EXECUTE '
        CREATE TRIGGER update_payments_updated_at
          BEFORE UPDATE ON payments
          FOR EACH ROW
          EXECUTE FUNCTION update_updated_at_column()';
        
        RAISE NOTICE 'Payment triggers created successfully';
    ELSE
        RAISE NOTICE 'Payments table does not exist. Triggers will not be created.';
    END IF;
END $$;

-- ===========================================
-- 5. CREATE INDEXES FOR PERFORMANCE
-- ===========================================
DO $$ 
BEGIN
    -- Only create indexes if payments table exists
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payments') THEN
        CREATE INDEX IF NOT EXISTS idx_payments_status_balance ON payments(status, balance);
        CREATE INDEX IF NOT EXISTS idx_payments_carryover_source ON payments(carryover_from_payment_id) WHERE carryover_from_payment_id IS NOT NULL;
        CREATE INDEX IF NOT EXISTS idx_payments_lease_id ON payments(lease_id);
        CREATE INDEX IF NOT EXISTS idx_payments_due_date ON payments(due_date);
        CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);
        CREATE INDEX IF NOT EXISTS idx_payments_payment_date ON payments(payment_date);
        CREATE INDEX IF NOT EXISTS idx_payments_period_start ON payments(period_start);
        
        -- Collector ID index (if column exists)
        IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'payments' AND column_name = 'collector_id'
        ) THEN
            CREATE INDEX IF NOT EXISTS idx_payments_collector_id ON payments(collector_id) WHERE collector_id IS NOT NULL;
        END IF;
    END IF;
    
    -- Indexes for payment_transactions table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'payment_transactions') THEN
        CREATE INDEX IF NOT EXISTS idx_payment_transactions_payment_id ON payment_transactions(payment_id);
        CREATE INDEX IF NOT EXISTS idx_payment_transactions_transaction_date ON payment_transactions(transaction_date);
        
        -- Collector ID index (if column exists)
        IF EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'payment_transactions' AND column_name = 'collector_id'
        ) THEN
            CREATE INDEX IF NOT EXISTS idx_payment_transactions_collector_id ON payment_transactions(collector_id) WHERE collector_id IS NOT NULL;
        END IF;
    END IF;
    
    -- Indexes for receipts table
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'receipts') THEN
        CREATE INDEX IF NOT EXISTS idx_receipts_receipt_number ON receipts(receipt_number);
        CREATE INDEX IF NOT EXISTS idx_receipts_payment_id ON receipts(payment_id);
        CREATE INDEX IF NOT EXISTS idx_receipts_issued_date ON receipts(issued_date);
    END IF;
END $$;

-- ===========================================
-- 6. ADD COMMENTS FOR DOCUMENTATION
-- ===========================================
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_payment_status') THEN
        COMMENT ON FUNCTION update_payment_status() IS 
        'Automatically updates payment status based on due date and paid amount. Status values: pending, paid, partial, overdue, partial_overdue';
    END IF;
    
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'validate_carryover_logic') THEN
        COMMENT ON FUNCTION validate_carryover_logic() IS 
        'Validates carryover logic to prevent circular references and inconsistencies. Ensures carryover_amount > 0 has a source payment.';
    END IF;
    
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'update_updated_at_column') THEN
        COMMENT ON FUNCTION update_updated_at_column() IS 
        'Automatically updates the updated_at timestamp column when a row is updated.';
    END IF;
END $$;

-- ===========================================
-- SUCCESS MESSAGE
-- ===========================================
SELECT 'Payment tables, functions and triggers created/updated successfully!' as result;

