-- Migration: Create employees tables
-- Creates: employees, building_employee_assignments, employee_salary_payments

CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  name_ar VARCHAR(255),
  national_id VARCHAR(50),
  documents JSONB DEFAULT '[]',
  role VARCHAR(50) NOT NULL DEFAULT 'other',
  role_ar VARCHAR(100),
  deleted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_employees_role ON employees(role);
CREATE INDEX IF NOT EXISTS idx_employees_deleted_at ON employees(deleted_at);

CREATE TABLE IF NOT EXISTS building_employee_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  monthly_salary DECIMAL(10,2) NOT NULL CHECK (monthly_salary > 0),
  is_active BOOLEAN DEFAULT TRUE,
  start_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_id, building_id)
);

CREATE INDEX IF NOT EXISTS idx_bea_employee_id ON building_employee_assignments(employee_id);
CREATE INDEX IF NOT EXISTS idx_bea_building_id ON building_employee_assignments(building_id);
CREATE INDEX IF NOT EXISTS idx_bea_is_active ON building_employee_assignments(is_active);

CREATE TABLE IF NOT EXISTS employee_salary_payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
  building_id UUID NOT NULL REFERENCES buildings(id) ON DELETE CASCADE,
  assignment_id UUID NOT NULL REFERENCES building_employee_assignments(id) ON DELETE CASCADE,
  amount DECIMAL(10,2) NOT NULL CHECK (amount > 0),
  payment_year INTEGER NOT NULL,
  payment_month INTEGER NOT NULL CHECK (payment_month BETWEEN 1 AND 12),
  paid_by UUID REFERENCES users(id),
  paid_at TIMESTAMPTZ DEFAULT NOW(),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(assignment_id, payment_year, payment_month)
);

CREATE INDEX IF NOT EXISTS idx_esp_employee_id ON employee_salary_payments(employee_id);
CREATE INDEX IF NOT EXISTS idx_esp_building_id ON employee_salary_payments(building_id);
CREATE INDEX IF NOT EXISTS idx_esp_assignment_id ON employee_salary_payments(assignment_id);
CREATE INDEX IF NOT EXISTS idx_esp_year_month ON employee_salary_payments(payment_year, payment_month);
