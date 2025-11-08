# Payment System Setup Instructions

## Prerequisites
- PostgreSQL database must be running
- Database must have UTF-8 encoding
- Base tables (buildings, floors, units, renters, leases, users) must exist

## Setup Steps

### Step 1: Create Payment Tables
Run the script to create payment tables if they don't exist:
```bash
psql -U your_username -d your_database -f apps/backend/src/models/create-payment-system.sql
```

**Important**: Ensure the SQL file is saved with UTF-8 encoding. If you encounter encoding errors:
- On Windows: Save the file as UTF-8 in your editor (VS Code: File > Save with Encoding > UTF-8)
- Or use: `psql -U your_username -d your_database -f create-payment-system.sql --encoding=UTF8`

### Step 2: Create/Update Functions and Triggers
After tables are created, run:
```bash
psql -U your_username -d your_database -f apps/backend/src/models/ensure-payment-functions-triggers.sql
```

## What Gets Created

### Tables:
- `payments` - Main payment records
- `receipts` - Receipt records
- `payment_transactions` - Individual transaction records

### Functions:
- `update_payment_status()` - Automatically updates payment status
- `validate_carryover_logic()` - Validates carryover logic
- `update_updated_at_column()` - Updates timestamps

### Triggers:
- `trigger_update_payment_status` - Auto-updates status on payment changes
- `trigger_validate_carryover_logic` - Validates carryover on insert/update
- `update_payments_updated_at` - Updates updated_at timestamp

## Troubleshooting

### Encoding Errors
If you see "character with byte sequence 0x81 in encoding 'WIN1252'":
1. Save SQL files as UTF-8
2. Use `--encoding=UTF8` flag with psql
3. Or set client encoding: `SET client_encoding TO 'UTF8';` before running

### "Payments table does not exist"
Make sure you run `create-payment-system.sql` BEFORE `ensure-payment-functions-triggers.sql`

### Functions Created But Triggers Failed
This is normal if the payments table doesn't exist yet. Run `create-payment-system.sql` first, then re-run `ensure-payment-functions-triggers.sql`.

