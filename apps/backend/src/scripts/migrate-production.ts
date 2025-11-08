import { DatabaseService } from '../services/database.service';
import dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

class ProductionMigrator {
  private migrationFilePath: string;

  constructor() {
    this.migrationFilePath = path.join(__dirname, '../models/migration.sql');
  }

  async migrate(): Promise<void> {
    console.log('🚀 Starting production database migration...');
    console.log(`📄 Migration file: ${this.migrationFilePath}`);
    
    // Show connection details (without password)
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbPort = process.env.DB_PORT || '5432';
    const dbName = process.env.DB_NAME || 'renterdb';
    const dbUser = process.env.DB_USER || 'postgres';
    
    console.log(`\n📊 Database connection details:`);
    console.log(`   Host: ${dbHost}`);
    console.log(`   Port: ${dbPort}`);
    console.log(`   Database: ${dbName}`);
    console.log(`   User: ${dbUser}`);
    console.log(`   Password: ${process.env.DB_PASSWORD ? '***' : 'NOT SET'}`);
    
    try {
      // Check connection
      const isConnected = await DatabaseService.checkConnection();
      if (!isConnected) {
        console.error('\n❌ Connection failed. Please check:');
        console.error('   1. Database is running and accessible');
        console.error('   2. Environment variables are set correctly in Coolify:');
        console.error('      - DB_HOST (e.g., your-postgres-host)');
        console.error('      - DB_PORT (usually 5432)');
        console.error('      - DB_NAME (your database name)');
        console.error('      - DB_USER (your database user)');
        console.error('      - DB_PASSWORD (your database password)');
        console.error('   3. Network connectivity to database host');
        console.error('   4. Database user has proper permissions');
        throw new Error('Cannot connect to database. Please check your connection settings.');
      }
      
      console.log('✅ Database connection successful');
      
      // Check if migration file exists
      if (!fs.existsSync(this.migrationFilePath)) {
        throw new Error(`Migration file not found: ${this.migrationFilePath}`);
      }
      
      // Read migration file
      console.log('📖 Reading migration file...');
      const migrationSQL = fs.readFileSync(this.migrationFilePath, 'utf8');
      
      if (!migrationSQL || migrationSQL.trim().length === 0) {
        throw new Error('Migration file is empty');
      }
      
      console.log(`📊 Migration file size: ${migrationSQL.length} characters`);
      
      // Check if database is empty (for fresh database)
      const tablesCheck = await DatabaseService.query(`
        SELECT COUNT(*) as count 
        FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name NOT IN ('pg_stat_statements')
      `);
      
      const tableCount = parseInt(tablesCheck.rows[0].count);
      
      if (tableCount > 0) {
        console.log(`⚠️  Warning: Database already contains ${tableCount} tables.`);
        console.log('   This migration is designed for a fresh database.');
        console.log('   Proceeding anyway...');
      } else {
        console.log('✅ Database appears to be fresh (no existing tables)');
      }
      
      // Execute migration
      console.log('\n🔄 Executing migration...');
      console.log('   This may take a few moments...\n');
      
      const startTime = Date.now();
      
      // Split SQL into statements and execute them
      // PostgreSQL doesn't support multiple statements in a single query easily
      // So we'll execute the entire SQL file as one query (PostgreSQL supports this)
      await DatabaseService.query(migrationSQL);
      
      const endTime = Date.now();
      const duration = ((endTime - startTime) / 1000).toFixed(2);
      
      console.log(`\n✅ Migration completed successfully in ${duration} seconds`);
      
      // Verify migration
      await this.verifyMigration();
      
      console.log('\n🎉 Production database migration completed successfully!');
      
    } catch (error: any) {
      console.error('\n❌ Migration failed:', error.message);
      
      if (error.code) {
        console.error(`   Error code: ${error.code}`);
      }
      
      if (error.position) {
        console.error(`   Error position: ${error.position}`);
      }
      
      throw error;
    }
  }

  private async verifyMigration(): Promise<void> {
    console.log('\n🔍 Verifying migration...');
    
    try {
      // Check for key tables
      const expectedTables = [
        'buildings',
        'floors',
        'units',
        'renters',
        'users',
        'leases',
        'payments',
        'receipts',
        'payment_transactions',
        'carryover_history',
        'collector_buildings',
        'building_owners',
        'expense_receipts'
      ];
      
      const existingTables: string[] = [];
      const missingTables: string[] = [];
      
      for (const tableName of expectedTables) {
        const result = await DatabaseService.query(
          `SELECT EXISTS (
            SELECT FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name = $1
          )`,
          [tableName]
        );
        
        if (result.rows[0].exists) {
          existingTables.push(tableName);
        } else {
          missingTables.push(tableName);
        }
      }
      
      console.log(`   ✅ Found ${existingTables.length} expected tables`);
      
      if (missingTables.length > 0) {
        console.log(`   ⚠️  Missing tables: ${missingTables.join(', ')}`);
      }
      
      // Check for functions
      const functionsResult = await DatabaseService.query(`
        SELECT proname 
        FROM pg_proc 
        WHERE proname IN ('update_updated_at_column', 'update_payment_status', 'validate_carryover_logic')
      `);
      
      console.log(`   ✅ Found ${functionsResult.rows.length} expected functions`);
      
      // Get row counts for tables with data
      if (existingTables.length > 0) {
        console.log('\n📊 Data summary:');
        
        for (const tableName of existingTables.slice(0, 5)) { // Show first 5 tables
          try {
            const countResult = await DatabaseService.query(`SELECT COUNT(*) as count FROM ${tableName}`);
            const count = parseInt(countResult.rows[0].count);
            if (count > 0) {
              console.log(`   ${tableName}: ${count} rows`);
            }
          } catch (e) {
            // Skip if table doesn't exist or error
          }
        }
      }
      
    } catch (error) {
      console.error('   ⚠️  Verification encountered errors:', error);
    }
  }
}

async function main() {
  const migrator = new ProductionMigrator();
  
  try {
    await migrator.migrate();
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

export { ProductionMigrator };

