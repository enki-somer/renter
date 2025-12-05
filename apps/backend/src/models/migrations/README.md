# Database Migrations

This directory contains SQL migration files for the rental management system.

## Migration Order

Migrations should be run in numerical order:

### Core Migrations
1. `001-*.sql` - Initial database schema
2. `002-*.sql` - Additional tables and features

### FCM (Firebase Cloud Messaging) Migrations
3. `003-drop-fcm-tokens-table.sql` - Cleanup old FCM tokens table (deprecated)
4. `004-create-fcm-notifications-tables.sql` - Initial FCM schema (deprecated)
5. `005-fix-notifications-table.sql` - Schema fixes (deprecated)
6. **`006-unified-fcm-notifications-schema.sql` - CURRENT: Complete unified FCM schema**

## Production Deployment

For **production environments**, you have two options:

### Option 1: Fresh FCM Installation (Recommended)
If FCM has never been deployed to production, simply run:
```sql
\i 006-unified-fcm-notifications-schema.sql
```

This will create clean `fcm_tokens` and `notifications` tables with the correct schema.

### Option 2: Upgrading Existing FCM Installation
If you already ran migrations 003, 004, or 005 in production:
```sql
\i 006-unified-fcm-notifications-schema.sql
```

⚠️ **Warning**: Migration 006 will **DROP and RECREATE** the `fcm_tokens` and `notifications` tables. This means:
- All existing FCM tokens will be lost (users will need to re-register)
- All notification history will be lost
- This ensures a clean schema without conflicts

If you need to preserve data, export it before running migration 006.

## Development Environment

For development, migration 006 supersedes 003, 004, and 005. You can safely run 006 to reset your local schema.

## Running Migrations

### Using psql:
```bash
psql -U your_username -d your_database -f migration_file.sql
```

### Using the migration script:
```bash
npm run migrate
```

## Migration File Naming Convention

Migrations follow the pattern: `XXX-description.sql` where:
- `XXX` is a 3-digit number (001, 002, etc.)
- `description` is a brief kebab-case description
- Extension is always `.sql`

## Table Schemas

### fcm_tokens
Stores Firebase Cloud Messaging device tokens for push notifications.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Reference to users table |
| token | TEXT | FCM device token (unique) |
| device_type | VARCHAR(50) | Device type (ios, android, web) |
| device_name | VARCHAR(255) | Human-readable device name |
| platform | VARCHAR(50) | Platform identifier |
| is_active | BOOLEAN | Whether token is active |
| last_used_at | TIMESTAMP | Last time token was used |
| created_at | TIMESTAMP | Creation timestamp |
| updated_at | TIMESTAMP | Last update timestamp |

### notifications
Stores notification history for all users.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | Reference to users table |
| type | VARCHAR(50) | Notification type |
| title | VARCHAR(255) | Notification title (English) |
| title_ar | VARCHAR(255) | Notification title (Arabic) |
| body | TEXT | Notification body (English) |
| body_ar | TEXT | Notification body (Arabic) |
| data | JSONB | Additional JSON data |
| read_at | TIMESTAMP | When marked as read (NULL if unread) |
| created_at | TIMESTAMP | Creation timestamp |

## Notification Types

- `expense_created` - New expense submitted for approval
- `expense_approved` - Expense approved by admin
- `expense_rejected` - Expense rejected by admin
- `payment_collected` - Payment collected from tenant
- `insurance_deposited` - Insurance deposit made
- `lease_created` - New lease agreement created

## Rollback

Migration 006 cannot be easily rolled back as it drops tables. Always backup production data before running.

## Support

For issues or questions about migrations, contact the development team.
