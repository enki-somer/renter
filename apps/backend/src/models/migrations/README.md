# Database Migration System

## Overview

This directory contains incremental database migrations. The migration system tracks which migrations have been executed to prevent duplicate runs and ensure safe, incremental schema updates.

## Migration Workflow

### For Schema Changes (Adding Columns, Tables, etc.)

1. **Create a new migration file** in `apps/backend/src/models/migrations/`:
   ```bash
   # Format: XXX-description.sql (use sequential numbers)
   # Example: 001-add-insurance-amount.sql
   #         002-add-new-feature.sql
   ```

2. **Write idempotent SQL** (safe to run multiple times):
   ```sql
   -- Always use IF NOT EXISTS checks
   DO $$
   BEGIN
       IF NOT EXISTS (
           SELECT 1 FROM information_schema.columns 
           WHERE table_name = 'table_name' 
           AND column_name = 'column_name'
       ) THEN
           ALTER TABLE table_name ADD COLUMN column_name TYPE DEFAULT value;
           RAISE NOTICE 'Column added successfully';
       END IF;
   END $$;
   ```

3. **Test locally first**:
   ```bash
   cd apps/backend
   npm run migrate
   ```

4. **Update main migration.sql** (for fresh installs):
   - Add the change to `apps/backend/src/models/migration.sql`
   - This ensures new databases get the latest schema

5. **Deploy to production**:
   ```bash
   # In Coolify terminal
   cd apps/backend
   npm run migrate
   ```

## Commands

- `npm run migrate` - Run all pending migrations
- `npm run migrate:status` - Show migration status (which are executed/pending)
- `npm run migrate-production` - Run full schema migration (for fresh databases only)

## Migration File Naming

Use sequential numbers with descriptive names:
- `001-add-insurance-amount.sql`
- `002-add-user-preferences.sql`
- `003-update-payment-indexes.sql`

## Best Practices

1. **Always use IF NOT EXISTS** - Makes migrations idempotent
2. **Test locally first** - Run migrations on local database before production
3. **One change per migration** - Keep migrations focused and atomic
4. **Update migration.sql** - Keep the main migration file in sync
5. **Use transactions** - Wrap risky operations in transactions when possible
6. **Add comments** - Document what the migration does and why

## Example Migration

```sql
-- Migration: Add insurance_amount to leases table
-- Date: 2025-11-08
-- Description: Adds insurance amount field to track insurance costs per lease

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'leases' 
        AND column_name = 'insurance_amount'
    ) THEN
        ALTER TABLE leases ADD COLUMN insurance_amount DECIMAL(10,2) DEFAULT 0;
        RAISE NOTICE 'Column insurance_amount added to leases table';
    ELSE
        RAISE NOTICE 'Column insurance_amount already exists';
    END IF;
END $$;
```

## Migration Tracking

The system automatically creates a `schema_migrations` table to track executed migrations. This prevents:
- Running the same migration twice
- Missing migrations
- Out-of-order execution

## Troubleshooting

**Migration fails:**
- Check the error message
- Verify SQL syntax
- Ensure database connection is correct
- Check if migration was partially applied

**Migration already executed:**
- Check `schema_migrations` table: `SELECT * FROM schema_migrations;`
- If needed, manually remove entry: `DELETE FROM schema_migrations WHERE filename = 'xxx.sql';`

