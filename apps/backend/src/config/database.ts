import { Pool, types } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

// DATE (OID 1082): return raw YYYY-MM-DD string — avoids local-midnight Date + UTC shift on JSON
types.setTypeParser(1082, (val) => val);

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'renterdb',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'password',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

export default pool;
