# 🚀 Coolify Deployment Fix Guide

## Problem Summary
Your build is failing because:
1. ❌ `NODE_ENV=development` during build time skips devDependencies (TypeScript, Next.js, etc.)
2. ❌ Both "Available at Buildtime" and "Available at Runtime" unchecked - variable not available during build!
3. ❌ Build times out during `npm ci` (~20 minutes)
4. ❌ Nixpacks doesn't understand your monorepo structure

## ✅ Solutions

### Option 1: Using Dockerfile (Recommended)
I've created a Dockerfile that properly handles your monorepo setup.

**In Coolify:**
1. Go to your application settings
2. Go to "Docker" tab
3. Make sure "Use Dockerfile" is selected
4. Set these environment variables:

#### Build-time Variables (Uncheck "Runtime Only")
```
NODE_ENV=production
```

#### Runtime-only Variables (Check "Runtime Only")
```
DATABASE_URL=postgresql://salah:enki@localhost:5432/renterdb
DB_HOST=localhost
DB_NAME=renterdb
DB_USER=salah
DB_PASSWORD=enki
DB_PORT=5432
PORT=5000
FRONTEND_URL=<your-frontend-url>
JWT_SECRET=<your-secret>
JWT_EXPIRES_IN=7d
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
WHATSAPP_API_TOKEN=
WHATSAPP_PHONE_NUMBER_ID=
```

#### Start Command
```
npm run dev
```

Or if you want to run frontend and backend separately, create multiple services in Coolify.

### Option 2: Using Nixpacks Configuration
I've created a `.nixpacks.toml` configuration file.

**In Coolify:**
1. Keep using Nixpacks
2. Set these environment variables:

#### Build-time Variables (Uncheck "Runtime Only")
```
NODE_ENV=production
```

#### Runtime-only Variables (Check "Runtime Only")
```
DATABASE_URL=postgresql://salah:enki@localhost:5432/renterdb
DB_HOST=localhost
DB_NAME=renterdb
DB_USER=salah
DB_PASSWORD=enki
DB_PORT=5432
PORT=5000
FRONTEND_URL=<your-frontend-url>
JWT_SECRET=<your-secret>
JWT_EXPIRES_IN=7d
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
```

### Option 3: Increase Build Timeout
Coolify has a default build timeout. You may need to:
1. Go to Settings → Build
2. Increase build timeout to 30-40 minutes
3. Check memory limits on your Hetzner VPS

## 🔧 Additional Recommendations

### Separate Frontend and Backend
Consider deploying as two separate applications:
- Frontend service → serves Next.js app
- Backend service → serves Express API

This gives you better scaling and separation.

### Start Commands

**For Combined Deployment:**
```
npm run dev
```

**For Separate Deployments:**

*Backend Service:*
```
cd apps/backend && npm start
```

*Frontend Service:*
```
cd apps/frontend && npm start
```

## 📝 Verification Steps

After deployment:
1. Check build logs for successful completion
2. Verify environment variables are set correctly
3. Check that database connection works
4. Test API endpoints
5. Access frontend

## 🆘 If Still Failing

1. **Check VPS resources:**
   - Disk space: `df -h`
   - Memory: `free -h`
   - Ensure at least 2GB free disk space and 1GB RAM

2. **Check Coolify logs:**
   ```
   docker logs <container-id>
   ```

3. **Rebuild without cache:**
   - In Coolify, click "Force Rebuild"

4. **Check database connection:**
   - Ensure PostgreSQL is accessible from Coolify container

## 📦 Files Created

- ✅ `.nixpacks.toml` - Nixpacks configuration
- ✅ `Dockerfile` - Docker build configuration  
- ✅ `.dockerignore` - Docker ignore patterns

