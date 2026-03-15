-- Make bill_image_url optional for utility bills
ALTER TABLE utility_bills ALTER COLUMN bill_image_url DROP NOT NULL;
