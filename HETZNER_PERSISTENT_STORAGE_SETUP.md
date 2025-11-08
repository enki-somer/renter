# Simple Persistent Storage Setup for Hetzner

## Quick Setup (2 Steps)

### Step 1: Add Volume in Coolify

1. Open your app in Coolify
2. Go to **Volumes** tab
3. Click **Add Volume**
4. Fill in:
   - **Container Path:** `/app/uploads`
   - **Host Path:** `/var/lib/coolify/volumes/your-app-name/uploads`
5. Click **Save**

### Step 2: Redeploy

Click **Redeploy** in Coolify. That's it! Files will now persist.

## How It Works

- Files are stored on your Hetzner 80GB disk
- They survive container restarts
- You can delete them manually via SSH if needed

## Manual File Management (Optional)

### View Files
```bash
ssh root@your-server-ip
ls -lh /var/lib/coolify/volumes/your-app-name/uploads/expenses/
```

### Delete a File
```bash
rm /var/lib/coolify/volumes/your-app-name/uploads/expenses/expense-123.png
```

### Check Disk Usage
```bash
du -sh /var/lib/coolify/volumes/your-app-name/uploads/
```

## That's It!

No complex configuration needed. Just add the volume mount in Coolify and redeploy.
