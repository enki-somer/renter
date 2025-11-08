# Hetzner Persistent Storage Setup Guide

## Overview
This guide explains how to configure persistent storage for expense receipts and profile images on your Hetzner server using Coolify.

## Current Storage Status

### Expense Receipts
- **Storage Type:** Files on disk
- **Location:** `/app/uploads/expenses/` (inside container)
- **Status:** ⚠️ **NOT PERSISTENT** - Files lost on container restart

### Profile Pictures  
- **Storage Type:** Binary data in PostgreSQL database (BYTEA)
- **Location:** `renters.profile_picture` column
- **Status:** ✅ **ALREADY PERSISTENT** - Stored in database

## Solution: Mount Hetzner Global Disk as Persistent Volume

Since you have an 80GB global disk on Hetzner, we'll mount it as a Docker volume to persist all uploaded files.

## Step-by-Step Setup in Coolify

### Step 1: Configure Volume Mount

1. **Go to your application in Coolify**
2. **Navigate to:** Application → Volumes
3. **Add a new volume:**

   **Volume Configuration:**
   ```
   Container Path: /app/uploads
   Host Path: /var/lib/coolify/volumes/your-app-name/uploads
   ```

   Or use a custom path on your Hetzner disk:
   ```
   Container Path: /app/uploads
   Host Path: /mnt/your-global-disk/uploads
   ```

### Step 2: Set Environment Variable (Optional)

If you want to use a custom mount point, set this environment variable:

```
UPLOAD_DIR=/app/uploads
```

**Note:** This is optional - the code will work with the default `/app/uploads` path when the volume is mounted.

### Step 3: Verify Volume Mount

After deployment, verify the volume is mounted:

```bash
# SSH into your Hetzner server
ssh root@your-server-ip

# Check if volume directory exists
ls -la /var/lib/coolify/volumes/your-app-name/uploads/

# Or if using custom path
ls -la /mnt/your-global-disk/uploads/
```

### Step 4: Test Persistence

1. **Upload an expense receipt** through the application
2. **Restart the container** in Coolify
3. **Verify the image still exists** - it should persist!

## Directory Structure

After setup, your persistent storage will look like:

```
/app/uploads/                    (inside container)
├── expenses/
│   ├── expense-1762512963297.png
│   ├── expense-1762512963298.jpg
│   └── ...
└── profiles/                    (for future use)
    └── ...
```

## Manual File Management

### View All Uploaded Files

```bash
# SSH into server
ssh root@your-server-ip

# Navigate to uploads directory
cd /var/lib/coolify/volumes/your-app-name/uploads/expenses

# List all files
ls -lh

# Check disk usage
du -sh /var/lib/coolify/volumes/your-app-name/uploads/
```

### Delete Files Manually

```bash
# Delete a specific file
rm /var/lib/coolify/volumes/your-app-name/uploads/expenses/expense-1762512963297.png

# Delete all files older than 90 days (example)
find /var/lib/coolify/volumes/your-app-name/uploads/expenses -type f -mtime +90 -delete
```

### Backup Files

```bash
# Create a backup
tar -czf expense-receipts-backup-$(date +%Y%m%d).tar.gz \
  /var/lib/coolify/volumes/your-app-name/uploads/expenses/

# Restore from backup
tar -xzf expense-receipts-backup-20250107.tar.gz -C /
```

## Monitoring Disk Usage

### Check Available Space

```bash
# Check disk usage
df -h

# Check uploads directory size
du -sh /var/lib/coolify/volumes/your-app-name/uploads/
```

### Set Up Disk Space Alerts

Create a monitoring script (`/usr/local/bin/check-disk-space.sh`):

```bash
#!/bin/bash
THRESHOLD=80  # Alert when disk usage exceeds 80%
USAGE=$(df -h /var/lib/coolify/volumes/your-app-name/uploads/ | tail -1 | awk '{print $5}' | sed 's/%//')

if [ "$USAGE" -gt "$THRESHOLD" ]; then
    echo "WARNING: Disk usage is at ${USAGE}%"
    # Add email notification or other alert here
fi
```

Add to crontab:
```bash
# Check every day at 2 AM
0 2 * * * /usr/local/bin/check-disk-space.sh
```

## Production Best Practices

### 1. Regular Backups

Set up automated backups:

```bash
# Add to crontab for daily backups at 3 AM
0 3 * * * tar -czf /backups/expense-receipts-$(date +\%Y\%m\%d).tar.gz \
  /var/lib/coolify/volumes/your-app-name/uploads/expenses/ \
  && find /backups -name "expense-receipts-*.tar.gz" -mtime +30 -delete
```

### 2. Cleanup Old Files

If you want automatic cleanup of old expense receipts:

```bash
# Delete files older than 1 year (adjust as needed)
0 4 * * * find /var/lib/coolify/volumes/your-app-name/uploads/expenses/ \
  -type f -mtime +365 -delete
```

### 3. File Permissions

Ensure proper permissions:

```bash
# Set ownership (adjust user/group as needed)
chown -R 1000:1000 /var/lib/coolify/volumes/your-app-name/uploads/

# Set permissions
chmod -R 755 /var/lib/coolify/volumes/your-app-name/uploads/
```

## Troubleshooting

### Files Not Persisting

1. **Check volume mount:**
   ```bash
   docker inspect <container-id> | grep -A 10 Mounts
   ```

2. **Verify directory exists:**
   ```bash
   docker exec <container-id> ls -la /app/uploads/
   ```

3. **Check permissions:**
   ```bash
   docker exec <container-id> ls -la /app/uploads/expenses/
   ```

### Permission Denied Errors

```bash
# Fix permissions on host
chmod -R 755 /var/lib/coolify/volumes/your-app-name/uploads/

# Or set in Dockerfile (already done)
```

### Disk Full Errors

1. **Check disk usage:**
   ```bash
   df -h
   ```

2. **Clean up old files:**
   ```bash
   # Remove files older than X days
   find /var/lib/coolify/volumes/your-app-name/uploads/expenses/ \
     -type f -mtime +180 -delete
   ```

3. **Increase disk space** on Hetzner if needed

## Migration from Non-Persistent Storage

If you already have files in a non-persistent container:

1. **Copy files before restart:**
   ```bash
   # Get container ID
   docker ps | grep your-app-name
   
   # Copy files from container
   docker cp <container-id>:/app/uploads/expenses/ \
     /var/lib/coolify/volumes/your-app-name/uploads/expenses/
   ```

2. **Restart with volume mount** - files will now persist

## Estimated Storage Usage

- **Average expense receipt:** 200-500 KB
- **Average profile picture:** 50-200 KB
- **1000 expense receipts:** ~200-500 MB
- **1000 profile pictures:** ~50-200 MB

With 80GB available, you can store:
- **~160,000 expense receipts** (at 500KB each)
- **~400,000 profile pictures** (at 200KB each)

## Summary

✅ **What's Fixed:**
- Expense receipts now persist across container restarts
- Files stored on Hetzner global disk (80GB available)
- Manual deletion control maintained
- Ready for production use

✅ **What's Already Persistent:**
- Profile pictures stored in PostgreSQL database
- No changes needed for profile pictures

✅ **Next Steps:**
1. Configure volume mount in Coolify
2. Redeploy application
3. Test file persistence
4. Set up automated backups (recommended)

## Support

If you encounter issues:
1. Check Coolify logs: Application → Logs
2. Verify volume mount: `docker inspect <container-id>`
3. Check file permissions on host directory
4. Ensure Hetzner disk has available space

