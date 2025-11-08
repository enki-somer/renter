import { DatabaseService } from '../services/database.service';
import dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

async function migrateAddInsurance(): Promise<void> {
  console.log('🚀 Adding insurance_amount column to leases table...');
  
  try {
    // Check connection
    const isConnected = await DatabaseService.checkConnection();
    if (!isConnected) {
      throw new Error('Cannot connect to database. Please check your connection settings.');
    }
    
    console.log('✅ Database connection successful');
    
    // Read the migration SQL file
    const migrationPath = path.join(__dirname, '../models/add-insurance-amount.sql');
    
    if (!fs.existsSync(migrationPath)) {
      throw new Error(`Migration file not found: ${migrationPath}`);
    }
    
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📖 Running migration...');
    
    // Execute the migration
    await DatabaseService.query(migrationSQL);
    
    console.log('✅ Migration completed successfully!');
    console.log('✅ insurance_amount column added to leases table');
    
  } catch (error: any) {
    console.error('\n❌ Migration failed:', error.message);
    
    if (error.code) {
      console.error(`   Error code: ${error.code}`);
    }
    
    throw error;
  }
}

async function main() {
  try {
    await migrateAddInsurance();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Migration failed. Please check the errors above.');
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export { migrateAddInsurance };

