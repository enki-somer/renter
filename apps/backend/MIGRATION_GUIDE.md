# FCM Migration Guide for Production

This guide explains how to deploy the FCM (Firebase Cloud Messaging) feature to production safely.

## Prerequisites

Before running migrations in production:

1. ✅ Ensure all environment variables are set in production:
   ```bash
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
   FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
   ```

2. ✅ Backup your production database:
   ```bash
   pg_dump -U username -d database_name > backup_$(date +%Y%m%d).sql
   ```

3. ✅ Ensure you have database admin privileges

## Migration Steps

### Step 1: Connect to Production Database

```bash
psql -U your_username -d production_database_name
```

### Step 2: Run the Unified Migration

```sql
-- This will create clean FCM tables
\i src/models/migrations/006-unified-fcm-notifications-schema.sql
```

Expected output:
```
CREATE EXTENSION
DROP TABLE
CREATE TABLE
CREATE INDEX
CREATE INDEX
CREATE INDEX
...
NOTICE:  FCM and Notifications schema verification successful
```

### Step 3: Verify Tables

```sql
-- Check fcm_tokens table
\d fcm_tokens

-- Check notifications table
\d notifications

-- Verify indexes
\di fcm_tokens*
\di notifications*
```

### Step 4: Test Notification System

After deployment:

1. **Test Token Registration**: Have a user login and grant notification permission
2. **Test Expense Notification**: Create an expense and verify admin receives notification
3. **Test Approval Notification**: Approve/reject expense and verify collector receives notification
4. **Check Notification Panel**: Verify notifications appear in the UI

## Important Notes

### Data Loss Warning ⚠️

Migration 006 **drops and recreates** the following tables:
- `fcm_tokens` - All device tokens will be deleted
- `notifications` - All notification history will be deleted

**Impact**:
- Users will need to re-grant notification permissions after deployment
- Historical notifications will not be visible
- This is a **one-time** migration to establish the correct schema

### First Time vs Upgrade

**First Time (FCM never deployed)**:
- Simply run migration 006
- No data loss concerns

**Upgrading (FCM already deployed)**:
- Export data if needed before running 006
- Understand that tokens and notifications will be reset
- Users will see the permission modal again after deployment

## Rollback Procedure

If you need to rollback:

```sql
-- Drop FCM tables
DROP TABLE IF EXISTS fcm_tokens CASCADE;
DROP TABLE IF EXISTS notifications CASCADE;

-- Restore from backup
psql -U username -d database_name < backup_20251205.sql
```

## Post-Deployment Checklist

- [ ] Verify migration completed successfully (check for errors)
- [ ] Test FCM token registration in production
- [ ] Send test notifications for each type:
  - [ ] Expense created (admin receives)
  - [ ] Expense approved/rejected (collector receives)
  - [ ] Payment collected (admin & owner receive)
  - [ ] Insurance deposited (owner receives)
  - [ ] Lease created (owner receives)
- [ ] Check notification panel displays correctly
- [ ] Verify notification badge updates
- [ ] Test on mobile devices (iOS, Android)
- [ ] Test on desktop browsers (Chrome, Firefox, Safari)
- [ ] Monitor backend logs for FCM errors

## Monitoring

After deployment, monitor:

### Backend Logs
```bash
# Look for FCM-related logs
grep -i "FCM" production.log
grep -i "notification" production.log

# Check for errors
grep -i "error.*notification" production.log
```

### Database Queries
```sql
-- Check active FCM tokens
SELECT COUNT(*) FROM fcm_tokens WHERE is_active = true;

-- Check notifications sent today
SELECT type, COUNT(*) 
FROM notifications 
WHERE created_at > CURRENT_DATE 
GROUP BY type;

-- Check unread notifications by user
SELECT user_id, COUNT(*) 
FROM notifications 
WHERE read_at IS NULL 
GROUP BY user_id;
```

## Troubleshooting

### Issue: Notifications not received

**Check**:
1. FCM token is registered: `SELECT * FROM fcm_tokens WHERE user_id = 'xxx';`
2. Notification was stored: `SELECT * FROM notifications WHERE user_id = 'xxx' ORDER BY created_at DESC LIMIT 5;`
3. Backend logs for FCM errors
4. Firebase console for service account credentials

### Issue: Permission modal not appearing

**Check**:
1. Frontend environment variables are set
2. Service worker is registered: Check browser DevTools > Application > Service Workers
3. User hasn't already granted/denied permission: Check localStorage

### Issue: Database column errors

**Solution**: Re-run migration 006 to ensure clean schema:
```sql
\i src/models/migrations/006-unified-fcm-notifications-schema.sql
```

## Support

For additional help:
1. Check `FCM_DEBUGGING_GUIDE.md` in the project root
2. Review migration logs for specific errors
3. Contact the development team

## Schema Reference

### fcm_tokens Table Structure
```sql
CREATE TABLE fcm_tokens (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    token TEXT UNIQUE,
    device_type VARCHAR(50),
    device_name VARCHAR(255),
    platform VARCHAR(50),
    is_active BOOLEAN,
    last_used_at TIMESTAMP,
    created_at TIMESTAMP,
    updated_at TIMESTAMP
);
```

### notifications Table Structure
```sql
CREATE TABLE notifications (
    id UUID PRIMARY KEY,
    user_id UUID REFERENCES users(id),
    type VARCHAR(50),
    title VARCHAR(255),
    title_ar VARCHAR(255),
    body TEXT,
    body_ar TEXT,
    data JSONB,
    read_at TIMESTAMP,
    created_at TIMESTAMP
);
```

## Migration History

- **003**: Dropped old fcm_tokens table (deprecated)
- **004**: Created initial FCM schema (deprecated)
- **005**: Fixed notifications schema issues (deprecated)
- **006**: **CURRENT** - Unified clean schema for production deployment





