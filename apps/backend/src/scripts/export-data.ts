import { DatabaseService } from '../services/database.service';
import dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

interface TableExport {
  tableName: string;
  columns: string[];
  data: any[];
}

class DataExporter {
  private output: string[] = [];
  
  // Define table export order based on dependencies
  private readonly tableOrder = [
    'buildings',
    'floors',
    'units',
    'renters',
    'users',
    'collector_buildings',
    'building_owners',
    'leases',
    'payments',
    'receipts',
    'payment_transactions',
    'carryover_history',
    'expense_receipts'
  ];

  async exportAllData(): Promise<void> {
    console.log('🚀 Starting data export from development database...');
    
    // Show connection details (without password)
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbPort = process.env.DB_PORT || '5432';
    const dbName = process.env.DB_NAME || 'renterdb';
    const dbUser = process.env.DB_USER || 'postgres';
    
    console.log(`📊 Database connection details:`);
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
        console.error('   2. Environment variables are set correctly:');
        console.error('      - DB_HOST');
        console.error('      - DB_PORT');
        console.error('      - DB_NAME');
        console.error('      - DB_USER');
        console.error('      - DB_PASSWORD');
        console.error('   3. If running locally, ensure .env file exists in apps/backend/');
        console.error('   4. If running in Coolify, ensure environment variables are set in Coolify UI');
        throw new Error('Cannot connect to database. Please check your connection settings.');
      }
      
      console.log('✅ Database connection successful');
      
      // Start SQL output
      this.output.push('-- ===========================================');
      this.output.push('-- EXPORTED DATA FROM DEVELOPMENT DATABASE');
      this.output.push(`-- Export Date: ${new Date().toISOString()}`);
      this.output.push('-- ===========================================\n');
      
      // Export each table in order
      for (const tableName of this.tableOrder) {
        await this.exportTable(tableName);
      }
      
      // Write to file
      const outputPath = path.join(__dirname, '../models/exported-data.sql');
      const sqlContent = this.output.join('\n');
      fs.writeFileSync(outputPath, sqlContent, 'utf8');
      
      console.log(`\n✅ Data exported successfully to: ${outputPath}`);
      console.log(`📊 Total lines: ${this.output.length}`);
      
    } catch (error) {
      console.error('❌ Data export failed:', error);
      throw error;
    }
  }

  private async exportTable(tableName: string): Promise<void> {
    try {
      // Check if table exists
      const tableExists = await DatabaseService.query(
        `SELECT EXISTS (
          SELECT FROM information_schema.tables 
          WHERE table_schema = 'public' 
          AND table_name = $1
        )`,
        [tableName]
      );

      if (!tableExists.rows[0].exists) {
        console.log(`⏭️  Table '${tableName}' does not exist, skipping...`);
        return;
      }

      // Get all columns for the table, excluding generated columns
      const columnsResult = await DatabaseService.query(
        `SELECT column_name, data_type, 
                CASE 
                  WHEN is_generated = 'ALWAYS' THEN true 
                  ELSE false 
                END as is_generated
         FROM information_schema.columns 
         WHERE table_name = $1 
         ORDER BY ordinal_position`,
        [tableName]
      );

      // Filter out generated columns (they are calculated automatically)
      const columns = columnsResult.rows
        .filter(row => !row.is_generated)
        .map(row => row.column_name);
      
      const generatedColumns = columnsResult.rows
        .filter(row => row.is_generated)
        .map(row => row.column_name);
      
      if (generatedColumns.length > 0) {
        console.log(`   ⚠️  Skipping generated columns: ${generatedColumns.join(', ')}`);
      }
      
      if (columns.length === 0) {
        console.log(`⏭️  Table '${tableName}' has no columns, skipping...`);
        return;
      }

      // Build ORDER BY clause based on available columns
      const hasId = columns.includes('id');
      const hasCreatedAt = columns.includes('created_at');
      
      let orderByClause = '';
      if (hasCreatedAt && hasId) {
        orderByClause = 'ORDER BY created_at, id';
      } else if (hasCreatedAt) {
        orderByClause = 'ORDER BY created_at';
      } else if (hasId) {
        orderByClause = 'ORDER BY id';
      } else {
        // For junction tables without id or created_at, order by first column
        orderByClause = `ORDER BY "${columns[0]}"`;
      }

      // Get all data from table
      const dataResult = await DatabaseService.query(
        `SELECT * FROM ${tableName} ${orderByClause}`
      );

      if (dataResult.rows.length === 0) {
        console.log(`📭 Table '${tableName}' is empty, skipping...`);
        return;
      }

      console.log(`📦 Exporting ${dataResult.rows.length} rows from '${tableName}'...`);

      // Generate INSERT statements
      this.output.push(`\n-- ===========================================`);
      this.output.push(`-- Table: ${tableName}`);
      this.output.push(`-- Rows: ${dataResult.rows.length}`);
      this.output.push(`-- ===========================================`);

      // Generate INSERT statements in batches for better performance
      const batchSize = 100;
      for (let i = 0; i < dataResult.rows.length; i += batchSize) {
        const batch = dataResult.rows.slice(i, i + batchSize);
        const insertStatements = this.generateInsertStatements(tableName, columns, batch);
        this.output.push(...insertStatements);
      }

    } catch (error) {
      console.error(`❌ Error exporting table '${tableName}':`, error);
      // Continue with other tables
    }
  }

  private generateInsertStatements(tableName: string, columns: string[], rows: any[]): string[] {
    const statements: string[] = [];
    
    // Get column types to handle BYTEA properly
    const columnTypes = new Map<string, string>();
    
    for (const row of rows) {
      const values = columns.map(col => {
        const value = row[col];
        
        if (value === null || value === undefined) {
          return 'NULL';
        }
        
        // Handle Buffer (BYTEA) - convert to hex format
        if (Buffer.isBuffer(value)) {
          return `'\\x${value.toString('hex')}'`;
        }
        
        // Handle different data types
        if (typeof value === 'string') {
          // Escape single quotes and wrap in quotes
          return `'${value.replace(/'/g, "''")}'`;
        }
        
        if (typeof value === 'boolean') {
          return value ? 'TRUE' : 'FALSE';
        }
        
        if (value instanceof Date) {
          return `'${value.toISOString()}'`;
        }
        
        if (typeof value === 'object') {
          // Handle JSONB/JSON columns
          return `'${JSON.stringify(value).replace(/'/g, "''")}'`;
        }
        
        // Numbers, UUIDs, etc.
        return String(value);
      });
      
      const columnsStr = columns.map(col => `"${col}"`).join(', ');
      const valuesStr = values.join(', ');
      
      statements.push(`INSERT INTO ${tableName} (${columnsStr}) VALUES (${valuesStr});`);
    }
    
    return statements;
  }
}

async function main() {
  const exporter = new DataExporter();
  
  try {
    await exporter.exportAllData();
    process.exit(0);
  } catch (error) {
    console.error('❌ Export failed:', error);
    process.exit(1);
  }
}

// Run if called directly
if (require.main === module) {
  main();
}

export { DataExporter };

