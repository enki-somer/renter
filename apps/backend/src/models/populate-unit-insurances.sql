-- Migration script to populate unit_insurances table from existing leases
-- This script creates insurance records for all leases that have insurance_amount > 0

-- Insert insurance records from existing leases
INSERT INTO unit_insurances (
    lease_id,
    unit_id,
    building_id,
    insurance_amount,
    payment_status,
    insurance_status
)
SELECT 
    l.id as lease_id,
    l.unit_id,
    u.building_id,
    l.insurance_amount,
    CASE 
        WHEN EXISTS (
            SELECT 1 FROM payment_transactions pt
            INNER JOIN payments p ON p.id = pt.payment_id
            WHERE p.lease_id = l.id
        ) THEN 'paid'
        ELSE 'unpaid'
    END as payment_status,
    'held' as insurance_status
FROM leases l
INNER JOIN units u ON u.id = l.unit_id
WHERE l.insurance_amount IS NOT NULL 
    AND l.insurance_amount > 0
    AND NOT EXISTS (
        SELECT 1 FROM unit_insurances ui WHERE ui.lease_id = l.id
    )
ON CONFLICT (lease_id) DO NOTHING;

-- Log the number of records created
DO $$
DECLARE
    record_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO record_count FROM unit_insurances;
    RAISE NOTICE 'Total insurance records: %', record_count;
END $$;










