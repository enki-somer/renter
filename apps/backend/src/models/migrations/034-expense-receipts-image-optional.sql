-- Make receipt_file_url optional for expense receipts
ALTER TABLE expense_receipts ALTER COLUMN receipt_file_url DROP NOT NULL;
