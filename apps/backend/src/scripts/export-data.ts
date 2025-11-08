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
    
    try {
      // Check connection
      const isConnected = await DatabaseService.checkConnection();
      if (!isConnected) {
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

      // Get all columns for the table
      const columnsResult = await DatabaseService.query(
        `SELECT column_name, data_type 
         FROM information_schema.columns 
         WHERE table_name = $1 
         ORDER BY ordinal_position`,
        [tableName]
      );

      const columns = columnsResult.rows.map(row => row.column_name);
      
      if (columns.length === 0) {
        console.log(`⏭️  Table '${tableName}' has no columns, skipping...`);
        return;
      }

      // Get all data from table
      const dataResult = await DatabaseService.query(
        `SELECT * FROM ${tableName} ORDER BY created_at, id`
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

