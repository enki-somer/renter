import { DatabaseService } from '../services/database.service';
import dotenv from 'dotenv';
import * as fs from 'fs';
import * as path from 'path';

dotenv.config();

interface Migration {
  filename: string;
  path: string;
  executed: boolean;
}

class MigrationRunner {
  private migrationsDir: string;
  private migrationTableName = 'schema_migrations';

  constructor() {
    // In production (dist/), migrations are in src/models/migrations (relative to project root)
    // In development (src/), migrations are in ../models/migrations
    const isProduction = __dirname.includes('dist');
    if (isProduction) {
      // Production: dist/scripts/migrate.js -> go up to app root (/app/apps/backend), then to src/models/migrations
      // Path: /app/apps/backend/dist/scripts -> /app/apps/backend/src/models/migrations
      this.migrationsDir = path.join(__dirname, '../../src/models/migrations');
    } else {
      // Development: src/scripts/migrate.ts -> ../models/migrations
      this.migrationsDir = path.join(__dirname, '../models/migrations');
    }
  }

  /**
   * Ensure migrations tracking table exists
   */
  private async ensureMigrationsTable(): Promise<void> {
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS ${this.migrationTableName} (
        id SERIAL PRIMARY KEY,
        filename VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `;
    
    await DatabaseService.query(createTableSQL);
  }

  /**
   * Get list of executed migrations
   */
  private async getExecutedMigrations(): Promise<string[]> {
    try {
      const result = await DatabaseService.query<{ filename: string }>(
        `SELECT filename FROM ${this.migrationTableName} ORDER BY executed_at`
      );
      return result.rows.map(row => row.filename);
    } catch (error) {
      // Table doesn't exist yet, return empty array
      return [];
    }
  }

  /**
   * Mark migration as executed
   */
  private async markMigrationExecuted(filename: string): Promise<void> {
    await DatabaseService.query(
      `INSERT INTO ${this.migrationTableName} (filename) VALUES ($1) ON CONFLICT (filename) DO NOTHING`,
      [filename]
    );
  }

  /**
   * Get all migration files from migrations directory
   */
  private getMigrationFiles(): Migration[] {
    if (!fs.existsSync(this.migrationsDir)) {
      console.log(`📁 Creating migrations directory: ${this.migrationsDir}`);
      fs.mkdirSync(this.migrationsDir, { recursive: true });
      return [];
    }

    const files = fs.readdirSync(this.migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort()
      .map(file => ({
        filename: file,
        path: path.join(this.migrationsDir, file),
        executed: false
      }));

    return files;
  }

  /**
   * Run all pending migrations
   */
  async runMigrations(): Promise<void> {
    console.log('🚀 Starting database migrations...\n');

    try {
      // Check connection
      const isConnected = await DatabaseService.checkConnection();
      if (!isConnected) {
        throw new Error('Cannot connect to database. Please check your connection settings.');
      }

      console.log('✅ Database connection successful');

      // Ensure migrations table exists
      await this.ensureMigrationsTable();
      console.log('✅ Migrations tracking table ready\n');

      // Get executed migrations
      const executedMigrations = await this.getExecutedMigrations();
      console.log(`📊 Already executed: ${executedMigrations.length} migrations\n`);

      // Get all migration files
      const allMigrations = this.getMigrationFiles();

      if (allMigrations.length === 0) {
        console.log('✅ No migration files found. Nothing to migrate.');
        return;
      }

      // Filter pending migrations
      const pendingMigrations = allMigrations.filter(
        m => !executedMigrations.includes(m.filename)
      );

      if (pendingMigrations.length === 0) {
        console.log('✅ All migrations are up to date. Nothing to migrate.');
        return;
      }

      console.log(`📦 Found ${pendingMigrations.length} pending migration(s):\n`);
      pendingMigrations.forEach((m, i) => {
        console.log(`   ${i + 1}. ${m.filename}`);
      });
      console.log('');

      // Execute pending migrations
      for (const migration of pendingMigrations) {
        console.log(`🔄 Running: ${migration.filename}...`);
        
        try {
          const sql = fs.readFileSync(migration.path, 'utf8');
          
          if (!sql || sql.trim().length === 0) {
            console.log(`   ⚠️  Migration file is empty, skipping...\n`);
            continue;
          }

          // Execute migration
          await DatabaseService.query(sql);

          // Mark as executed
          await this.markMigrationExecuted(migration.filename);

          console.log(`   ✅ Completed: ${migration.filename}\n`);
        } catch (error: any) {
          console.error(`   ❌ Failed: ${migration.filename}`);
          console.error(`   Error: ${error.message}`);
          throw error;
        }
      }

      console.log('🎉 All migrations completed successfully!');
    } catch (error: any) {
      console.error('\n❌ Migration failed:', error.message);
      throw error;
    }
  }

  /**
   * Show migration status
   */
  async showStatus(): Promise<void> {
    try {
      await this.ensureMigrationsTable();
      const executedMigrations = await this.getExecutedMigrations();
      const allMigrations = this.getMigrationFiles();

      console.log('\n📊 Migration Status:\n');
      console.log(`   Total migration files: ${allMigrations.length}`);
      console.log(`   Executed: ${executedMigrations.length}`);
      console.log(`   Pending: ${allMigrations.length - executedMigrations.length}\n`);

      if (allMigrations.length > 0) {
        console.log('Migration Files:');
        allMigrations.forEach(m => {
          const status = executedMigrations.includes(m.filename) ? '✅' : '⏳';
          console.log(`   ${status} ${m.filename}`);
        });
      }
    } catch (error: any) {
      console.error('Error checking status:', error.message);
    }
  }
}

async function main() {
  const runner = new MigrationRunner();
  
  const args = process.argv.slice(2);
  
  if (args.includes('--status')) {
    await runner.showStatus();
    process.exit(0);
  }

  try {
    await runner.runMigrations();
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

export { MigrationRunner };

