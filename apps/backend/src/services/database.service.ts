import pool from '../config/database';
import { QueryResult, QueryResultRow } from 'pg';

export class DatabaseService {
  /**
   * Execute a query with parameters
   */
  static async query<T extends QueryResultRow = any>(text: string, params?: any[]): Promise<QueryResult<T>> {
    const client = await pool.connect();
    try {
      const result = await client.query<T>(text, params);
      return result;
    } finally {
      client.release();
    }
  }

  /**
   * Execute multiple queries in a transaction
   */
  static async transaction<T extends QueryResultRow>(queries: Array<{ text: string; params?: any[] }>): Promise<T[]> {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      
      const results: T[] = [];
      for (const query of queries) {
        const result = await client.query<T>(query.text, query.params);
        results.push(result.rows as unknown as T);
      }
      
      await client.query('COMMIT');
      return results;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  /**
   * Initialize database schema
   */
  static async initializeSchema(): Promise<void> {
    const fs = require('fs');
    const path = require('path');
    
    try {
      const schemaPath = path.join(__dirname, '../models/schema.sql');
      const schema = fs.readFileSync(schemaPath, 'utf8');
      
      await this.query(schema);
      console.log('✅ Database schema initialized successfully');
    } catch (error) {
      console.error('❌ Failed to initialize database schema:', error);
      throw error;
    }
  }

  /**
   * Check database connection
   */
  static async checkConnection(): Promise<boolean> {
    try {
      await this.query('SELECT 1');
      return true;
    } catch (error) {
      console.error('Database connection failed:', error);
      return false;
    }
  }

  /**
   * Get database statistics
   */
  static async getStats(): Promise<any> {
    try {
      const buildingsCount = await this.query('SELECT COUNT(*) as count FROM buildings');
      const floorsCount = await this.query('SELECT COUNT(*) as count FROM floors');
      const unitsCount = await this.query('SELECT COUNT(*) as count FROM units');
      const rentersCount = await this.query('SELECT COUNT(*) as count FROM renters');
      const leasesCount = await this.query('SELECT COUNT(*) as count FROM leases');
      const paymentsCount = await this.query('SELECT COUNT(*) as count FROM payments');

      return {
        buildings: parseInt(buildingsCount.rows[0].count),
        floors: parseInt(floorsCount.rows[0].count),
        units: parseInt(unitsCount.rows[0].count),
        renters: parseInt(rentersCount.rows[0].count),
        leases: parseInt(leasesCount.rows[0].count),
        payments: parseInt(paymentsCount.rows[0].count),
      };
    } catch (error) {
      console.error('Failed to get database stats:', error);
      return null;
    }
  }

  /**
   * Get a client from the pool (for transactions)
   */
  static async getClient() {
    return await pool.connect();
  }
}
