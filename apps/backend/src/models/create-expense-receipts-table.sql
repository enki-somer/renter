-- Create Expense Receipts Table
-- This table stores expense receipts uploaded by collectors for admin review

CREATE TABLE IF NOT EXISTS expense_receipts (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  collector_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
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

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_expense_receipts_collector ON expense_receipts(collector_id);
CREATE INDEX IF NOT EXISTS idx_expense_receipts_status ON expense_receipts(status);
CREATE INDEX IF NOT EXISTS idx_expense_receipts_created_at ON expense_receipts(created_at DESC);

-- Add comment to table
COMMENT ON TABLE expense_receipts IS 'Expense receipts uploaded by collectors for admin review';

