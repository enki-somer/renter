# Image Storage Analysis & Production Considerations

## 📍 Current Image Storage Implementation

### Where Images Are Stored

**Physical Location:**
```
apps/backend/uploads/expenses/
```

**Storage Path in Code:**
```typescript
// apps/backend/src/services/expense.service.ts (line 7)
private static readonly UPLOAD_DIR = path.join(process.cwd(), 'uploads', 'expenses');
```

This resolves to: `/app/uploads/expenses/` inside the Docker container (or `apps/backend/uploads/expenses/` in local development).

### How Images Are Handled

#### 1. **Upload Process** (Backend)
```typescript
// apps/backend/src/routes/expense.routes.ts
- Multer configured with memoryStorage() - files stored in RAM during upload
- File size limit: 5MB
- Allowed types: JPEG, PNG, PDF
- File saved to disk using fs.writeFile()
- Returns relative URL: `/uploads/expenses/expense-{timestamp}.{ext}`
```

#### 2. **Serving Static Files** (Backend)
```typescript
// apps/backend/src/index.ts (line 58)
app.use('/uploads/expenses', express.static(path.join(process.cwd(), 'uploads', 'expenses')));
```

This serves files from the uploads directory at the `/uploads/expenses` endpoint.

#### 3. **Frontend Display**
```typescript
// apps/frontend/src/components/collectors/ExpenseApprovalModal.tsx
const imageUrl = expense.receipt_file_url.startsWith('http')
  ? expense.receipt_file_url
  : `${process.env.NEXT_PUBLIC_API_URL || '/api'}${expense.receipt_file_url}`;
```

Frontend prepends `/api` to make the URL: `/api/uploads/expenses/expense-{timestamp}.{ext}`

## ⚠️ Production Concerns

### ❌ **CRITICAL ISSUES**

#### 1. **Container Ephemeral Storage**
**Problem:** Docker containers use ephemeral filesystem. When container restarts/redeploys, all uploaded files are **LOST**.

**Current Behavior:**
- Files stored inside container at `/app/uploads/expenses/`
- No volume mounted for persistence
- Container rebuild = all images deleted

#### 2. **No Volume Mounting**
**Problem:** Dockerfile doesn't mount a volume for uploads directory.

**Missing Configuration:**
```dockerfile
# Should have:
VOLUME ["/app/uploads"]
```

#### 3. **Scaling Issues**
**Problem:** With multiple backend instances, files won't be shared.

**Scenario:**
- Backend instance 1 receives upload → saves to its local filesystem
- Backend instance 2 tries to serve file → file doesn't exist (404)

#### 4. **No Backup Strategy**
**Problem:** No mechanism to backup uploaded receipts.

**Risk:** If server crashes or data loss occurs, all receipt images are permanently lost.

### ✅ **What Works**

1. **File Upload & Validation:** ✅ Working correctly
2. **Static File Serving:** ✅ Works in single-instance deployment
3. **Frontend Image Display:** ✅ Fixed with URL prepending
4. **File Naming:** ✅ Unique timestamps prevent conflicts

## 🔧 Production Solutions

### Option 1: Docker Volume (Recommended for Single Server)

**Modify Dockerfile:**
```dockerfile
# Add volume declaration
VOLUME ["/app/uploads"]
```

**In Coolify/Docker Compose:**
```yaml
volumes:
  - expense-uploads:/app/uploads

volumes:
  expense-uploads:
    driver: local
```

**Pros:**
- ✅ Simple to implement
- ✅ Files persist across container restarts
- ✅ No code changes needed

**Cons:**
- ❌ Doesn't work with multiple backend instances
- ❌ No automatic backups
- ❌ Limited scalability

### Option 2: Cloud Storage (Recommended for Production)

**Use AWS S3, Google Cloud Storage, or Azure Blob Storage**

**Implementation:**
```typescript
// Install: npm install @aws-sdk/client-s3
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';

private static async saveReceiptFile(file: any): Promise<string> {
  const s3Client = new S3Client({ region: process.env.AWS_REGION });
  const timestamp = Date.now();
  const ext = path.extname(file.originalname || '.jpg');
  const filename = `expense-${timestamp}${ext}`;
  
  await s3Client.send(new PutObjectCommand({
    Bucket: process.env.S3_BUCKET_NAME,
    Key: `expenses/${filename}`,
    Body: file.buffer,
    ContentType: file.mimetype,
  }));
  
  return `https://${process.env.S3_BUCKET_NAME}.s3.amazonaws.com/expenses/${filename}`;
}
```

**Pros:**
- ✅ Highly scalable
- ✅ Works with multiple instances
- ✅ Built-in redundancy & backups
- ✅ CDN support for fast delivery
- ✅ Cost-effective for large volumes

**Cons:**
- ❌ Requires cloud account setup
- ❌ Additional code changes needed
- ❌ Monthly costs (usually minimal)

### Option 3: Network File System (NFS)

**Mount shared NFS volume:**

```yaml
volumes:
  - nfs-expense-uploads:/app/uploads

volumes:
  nfs-expense-uploads:
    driver: local
    driver_opts:
      type: nfs
      o: addr=nfs-server.example.com,rw
      device: ":/exports/expense-uploads"
```

**Pros:**
- ✅ Shared storage across instances
- ✅ Works with multiple backends
- ✅ Can backup NFS server

**Cons:**
- ❌ Requires NFS server setup
- ❌ Network latency
- ❌ Single point of failure (NFS server)

### Option 4: Database Storage (Not Recommended)

**Store images as base64 in database:**

**Pros:**
- ✅ No file system concerns
- ✅ Automatic backups with database

**Cons:**
- ❌ Very inefficient (large DB size)
- ❌ Poor performance
- ❌ Database bloat
- ❌ Not suitable for production

## 🎯 Recommended Production Setup

### For Small/Medium Deployment:
1. **Use Docker Volume** (Option 1)
2. **Set up automated backups** of the volume
3. **Monitor disk space**

### For Large/Enterprise Deployment:
1. **Use Cloud Storage** (Option 2 - AWS S3)
2. **Enable CDN** for faster image delivery
3. **Set up lifecycle policies** (auto-archive old files)
4. **Implement image optimization** (resize/compress)

## 📋 Immediate Action Items

### Quick Fix (For Current Deployment):
1. **Add volume mount in Coolify:**
   - Go to your application → Volumes
   - Add volume: `/app/uploads` → `/var/lib/coolify/volumes/your-app/uploads`
   - This persists files across deployments

2. **Verify volume persistence:**
   ```bash
   # Check if volume exists
   docker volume ls
   
   # Test: Upload an image, restart container, verify image still exists
   ```

### Long-term Solution:
1. **Migrate to cloud storage** (S3/GCS/Azure)
2. **Update ExpenseService** to use cloud SDK
3. **Update frontend** to use cloud URLs directly
4. **Set up backup/retention policies**

## 🔍 Current Status Check

**Working:** ✅
- File upload functionality
- Image display in admin approval view (after fix)
- File validation (size, type)

**Needs Attention:** ⚠️
- File persistence across deployments
- Multi-instance scalability
- Backup strategy

**Current Risk Level:** 🟡 **MEDIUM**
- Files will be lost on container restart/redeploy
- No redundancy or backup
- Single-instance only

## 📝 Code Locations

- **Upload Handler:** `apps/backend/src/services/expense.service.ts:24-35`
- **Static Serving:** `apps/backend/src/index.ts:58`
- **Frontend Display:** `apps/frontend/src/components/collectors/ExpenseApprovalModal.tsx:277-280`
- **File Route:** `apps/backend/src/routes/expense.routes.ts:11-22`

