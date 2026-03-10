-- Migration: Add salary support for collectors
-- Adds monthly_salary to collector_buildings (per-building salary)
-- Creates collector_salary_payments for month-by-month payment tracking

ALTER TABLE collector_buildings ADD COLUMN IF NOT EXISTS monthly_salary DECIMAL(10,2) DEFAULT NULL;

CREATE TABLE IF NOT EXISTS collector_salary_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collector_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  payment_year INTEGER NOT NULL,
  payment_month INTEGER NOT NULL CHECK (payment_month BETWEEN 1 AND 12),
  paid_by UUID REFERENCES users(id),
  paid_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(collector_id, building_id, payment_year, payment_month)
);

CREATE INDEX IF NOT EXISTS idx_csp_collector_id ON collector_salary_payments(collector_id);
CREATE INDEX IF NOT EXISTS idx_csp_building_id ON collector_salary_payments(building_id);
CREATE INDEX IF NOT EXISTS idx_csp_year_month ON collector_salary_payments(payment_year, payment_month);
