# migration.sql Schema Order Reference

## Overview

`migration.sql` is the unified schema for fresh database setup. Table creation order matters because of foreign key dependencies.

## Required Order

Tables must be created in this order (parent before child):

| Order | Table | Depends On |
|-------|-------|------------|
| 1 | buildings | — |
| 2 | floors | buildings |
| 3 | units | floors, buildings |
| 4 | **users** | — |
| 5 | renters | users |
| 6 | leases | units, renters |
| 7 | payments | leases |
| ... | (rest) | (see migration.sql) |

## Critical Fix (2025-03)

**Issue**: `renters` referenced `users(id)` but `users` was created after `renters`, causing `relation "users" does not exist` on fresh DB.

**Fix**: `users` was moved to be created **before** `renters` (after `units`, before `renters`).

**Rule**: Any table that references `users(id)` must be created **after** the `users` table.

## Tables That Reference users

- `renters.user_id`
- `fcm_tokens.user_id`
- `notifications.user_id`
- `payments.collector_id`
- `collector_buildings.collector_id`, `building_owners.owner_id`
- `expense_receipts.collector_id`, `reviewed_by`
- (others in migration.sql)

## Running migration.sql

```bash
cd apps/backend
npm run migrate-production
```

Or via psql:

```bash
psql -h localhost -p 5432 -U postgres -d renterDB -f src/models/migration.sql
```

## After migration.sql

Run incremental migrations:

```bash
npm run migrate
```
