# 🗄️ Database Setup Guide

## Step 1: Install PostgreSQL

### Windows:
1. Download from: https://www.postgresql.org/download/windows/
2. Install with these settings:
   - Port: `5432`
   - Username: `postgres`
   - Password: `password123` (or your choice)
   - Create database: `renting_management_db`

### Alternative - Docker:
```bash
docker run --name postgres-rent -e POSTGRES_PASSWORD=password123 -e POSTGRES_DB=renting_management_db -p 5432:5432 -d postgres:15
```

## Step 2: Create .env file

Create `apps/backend/.env` with this content:

```env
# Database Configuration
DATABASE_URL=postgresql://postgres:password123@localhost:5432/renting_management_db
DB_HOST=localhost
DB_PORT=5432
DB_NAME=renting_management_db
DB_USER=postgres
DB_PASSWORD=password123

# Server Configuration
PORT=5000
NODE_ENV=development

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRES_IN=7d

# CORS Configuration
FRONTEND_URL=http://localhost:3000

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

**IMPORTANT**: Replace `password123` with your actual PostgreSQL password!

## Step 3: Initialize Database Schema

Once PostgreSQL is running and .env is created, run:

```bash
cd apps/backend
npm run init-db
```

This will create all the tables and sample data.

## Step 4: Restart Development Server

```bash
# In project root
npm run dev
```

## Verification

1. Backend should start without database errors
2. Visit http://localhost:3000/buildings 
3. You should see the buildings interface working
4. Try creating a new building!

---

**Need help?** 
- Check PostgreSQL is running: `pg_isready -h localhost -p 5432`
- Check database exists: `psql -h localhost -U postgres -l`
