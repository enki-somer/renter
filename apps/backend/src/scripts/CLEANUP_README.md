# Database Cleanup Scripts

This directory contains comprehensive cleanup scripts for managing database data during development and testing.

## Available Scripts

### 1. Complete Database Cleanup
```bash
cd apps/backend
npm run cleanup-db
```

**⚠️ WARNING: This will delete ALL data from the database!**

- Deletes all buildings, floors, units, renters, leases, payments, receipts, and related data
- Includes a 5-second safety delay to allow cancellation
- Use only when you want to start completely fresh

### 2. Mock Data Only Cleanup (Recommended)
```bash
cd apps/backend
npm run cleanup-mock
```

**✅ Safe: Only removes recent mock data**

- Deletes only data created in the last 24 hours
- Preserves any original/important data
- Perfect for cleaning up after running mock data scripts

## What Gets Cleaned Up

### Complete Cleanup (`cleanup-db`)
- 🏢 Buildings
- 🏗️ Floors  
- 🏠 Units
- 👥 Renters
- 📋 Leases
- 💰 Payments
- 🧾 Receipts
- 💳 Payment Transactions
- 🔄 Carryover History

### Mock Data Cleanup (`cleanup-mock`)
- Only recent data (last 24 hours)
- Preserves original data
- Safe for development use

## Usage Examples

### Clean up after testing mock data:
```bash
npm run cleanup-mock
```

### Start completely fresh:
```bash
npm run cleanup-db
```

### Clean up and recreate mock data:
```bash
npm run cleanup-mock
npm run create-mock-buildings
npm run create-mock-renters
```

## Safety Features

- **Connection Verification**: Checks database connection before starting
- **Statistics Display**: Shows before/after counts
- **Error Handling**: Graceful error handling with detailed messages
- **Safety Delay**: 5-second delay for complete cleanup
- **Dependency Order**: Cleans up in proper order to avoid foreign key errors

## Output Example

```
🧹 Starting mock data cleanup (preserving original data)...
✅ Database connection verified

📊 Initial Database Statistics:
   🏢 Buildings: 9
   🏗️ Floors: 47
   🏠 Units: 209
   👥 Renters: 76
   📋 Leases: 26
   💰 Payments: 300

🗑️ Cleaning up data created after 2024-01-15T10:30:00.000Z...
   ✅ Deleted 8 recent buildings
   ✅ Deleted 47 recent floors
   ✅ Deleted 209 recent units
   ✅ Deleted 25 recent renters

📊 Final Database Statistics:
   🏢 Buildings: 1
   🏗️ Floors: 0
   🏠 Units: 0
   👥 Renters: 51
   📋 Leases: 26
   💰 Payments: 300

🎉 Mock data cleanup completed successfully!
📝 Note: Only recent mock data was removed. Original data preserved.
```

## Notes

- Always backup important data before running complete cleanup
- Mock data cleanup is safe for regular development use
- Scripts handle foreign key constraints properly
- All operations are logged with detailed progress information
