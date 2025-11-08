# Simple Persistent Storage Setup for Hetzner

## Quick Setup (2 Steps)

### Step 1: Add Directory Mount in Coolify

1. Open your app in Coolify
2. Go to **Storage Persistence** section
3. Click **Add Volume**
4. Select **Directory Mount** (not volume mount or file mount)
5. Fill in:
   - **Source Path** (Host Path): `/var/lib/coolify/volumes/your-app-name/uploads`
     - Or use: `/root/uploads` (simpler path)
   - **Destination Path** (Container Path): `/app/uploads`
6. Click **Save**

**Note:** If you don't see "Source Path" and "Destination Path" fields, look for:
- **Path on Host** = Source Path
- **Path in Container** = Destination Path

### Step 2: Redeploy

Click **Redeploy** in Coolify. That's it! Files will now persist.

## Which Mount Type to Use?

- ✅ **Directory Mount** - Use this for `/app/uploads` directory (recommended)
- ❌ Volume Mount - For Docker volumes (not needed here)
- ❌ File Mount - For single files only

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

## Troubleshooting

**If the directory doesn't exist on host:**
- Coolify will create it automatically when you deploy
- Or create it manually: `mkdir -p /var/lib/coolify/volumes/your-app-name/uploads`

**If files still don't persist:**
- Make sure you selected "Directory Mount" (not Volume Mount)
- Check that Destination Path is exactly `/app/uploads`
- Verify the mount after deployment: Check container logs or SSH into container

## That's It!

No complex configuration needed. Just add the directory mount in Coolify and redeploy.
