# Database Migration Workflow Guide

## Quick Reference

### Adding a New Schema Change

1. **Create migration file**: `apps/backend/src/models/migrations/XXX-description.sql`
2. **Test locally**: `npm run migrate`
3. **Update main migration.sql**: Add the change to the main file
4. **Deploy to production**: `npm run migrate` (in Coolify)

## Detailed Workflow

### Step 1: Create Migration File

Create a new file in `apps/backend/src/models/migrations/`:

**File naming**: `001-description.sql`, `002-description.sql`, etc.

**Example**: `apps/backend/src/models/migrations/002-add-user-avatar.sql`

```sql
-- Migration: Add avatar_url to users table
-- Date: 2025-11-08

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'users' 
        AND column_name = 'avatar_url'
    ) THEN
        ALTER TABLE users ADD COLUMN avatar_url TEXT;
        RAISE NOTICE 'Column avatar_url added to users table';
    ELSE
        RAISE NOTICE 'Column avatar_url already exists';
    END IF;
END $$;
```

### Step 2: Test Locally

```bash
cd apps/backend
npm run migrate
```

This will:
- Show pending migrations
- Execute them in order
- Track which ones were executed

### Step 3: Update Main Migration File

Add the same change to `apps/backend/src/models/migration.sql` so fresh databases get it:

```sql
-- In the users table definition, add:
avatar_url TEXT,
```

### Step 4: Deploy to Production

**Option A: Using npm script** (in Coolify terminal):
```bash
cd apps/backend
npm run migrate
```

**Option B: Using psql directly**:
```bash
psql -h YOUR_DB_HOST -U YOUR_DB_USER -d YOUR_DB_NAME -f apps/backend/src/models/migrations/002-add-user-avatar.sql
```

### Step 5: Verify

Check migration status:
```bash
npm run migrate:status
```

Or check directly:
```sql
SELECT * FROM schema_migrations ORDER BY executed_at;
```

## Migration Types

### Adding a Column

```sql
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'table_name' 
        AND column_name = 'new_column'
    ) THEN
        ALTER TABLE table_name ADD COLUMN new_column TYPE DEFAULT value;
    END IF;
END $$;
```

### Adding a Table

```sql
CREATE TABLE IF NOT EXISTS new_table (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    -- columns
);
```

### Adding an Index

```sql
CREATE INDEX IF NOT EXISTS idx_table_column ON table_name(column_name);
```

### Modifying a Column

```sql
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'table_name' 
        AND column_name = 'column_name'
    ) THEN
        ALTER TABLE table_name ALTER COLUMN column_name TYPE new_type;
    END IF;
END $$;
```

## Important Rules

1. **Always use IF NOT EXISTS** - Prevents errors if migration runs twice
2. **One change per file** - Makes it easier to track and rollback
3. **Test locally first** - Never run untested migrations on production
4. **Update migration.sql** - Keep it in sync for fresh installs
5. **Use sequential numbers** - Makes order clear (001, 002, 003...)
6. **Add comments** - Document what and why

## Current Migrations

- `001-add-insurance-amount.sql` - Adds insurance_amount column to leases table

## Troubleshooting

**"Migration already executed"**
- This is normal if you run `npm run migrate` multiple times
- Check status: `npm run migrate:status`

**"Migration failed"**
- Check the error message
- Verify SQL syntax
- Check if change was partially applied
- May need to manually fix and re-run

**"Table doesn't exist"**
- Ensure base schema is migrated first
- Run `npm run migrate-production` for fresh database
- Or run migrations in order manually

