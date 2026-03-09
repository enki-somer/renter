/**
 * Run migration to add documents and national_id columns to users table.
 * Run with: npm run migrate:users-columns
 */
import dotenv from 'dotenv';
import { DatabaseService } from '../services/database.service';

dotenv.config();

async function run() {
  try {
    await DatabaseService.query(`
      ALTER TABLE users
        ADD COLUMN IF NOT EXISTS documents JSONB DEFAULT '[]'::jsonb,
        ADD COLUMN IF NOT EXISTS national_id VARCHAR(50);
    `);
    console.log('✅ Successfully added documents and national_id columns to users table');
  } catch (error: any) {
    console.error('❌ Migration failed:', error.message);
    process.exit(1);
  } finally {
    process.exit(0);
  }
}

run();
