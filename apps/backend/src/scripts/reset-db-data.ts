import { DatabaseService } from '../services/database.service';
import dotenv from 'dotenv';

dotenv.config();

const DEFAULT_ADMIN = {
  email_or_phone: 'admin',
  password_hash: '$2a$10$6qpwmFbPlFM0JZ5h3/Dt2eRAbqKp9vi..NXBgGkzKXAc4jTE1I/7W',
  role: 'admin',
  status: 'active',
  name: 'Administrator',
};

const PRESERVED_TABLES = ['schema_migrations'];

interface TableCount {
  table_name: string;
  row_count: number;
}

class DatabaseDataReset {
  async getTableCounts(excludeEmpty = false): Promise<TableCount[]> {
    const result = await DatabaseService.query<{ table_name: string; row_count: string }>(`
      SELECT c.relname AS table_name, c.reltuples::bigint AS row_count
      FROM pg_class c
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public'
        AND c.relkind = 'r'
      ORDER BY c.relname
    `);

    const counts = await Promise.all(
      result.rows.map(async (row) => {
        const countResult = await DatabaseService.query<{ count: string }>(
          `SELECT COUNT(*)::text AS count FROM ${row.table_name}`
        );
        return {
          table_name: row.table_name,
          row_count: parseInt(countResult.rows[0].count, 10),
        };
      })
    );

    return excludeEmpty ? counts.filter((c) => c.row_count > 0) : counts;
  }

  printCounts(label: string, counts: TableCount[]): void {
    console.log(`\n${label}`);
    const nonZero = counts.filter((c) => c.row_count > 0);
    if (nonZero.length === 0) {
      console.log('   (all tables empty)');
      return;
    }
    for (const { table_name, row_count } of nonZero) {
      console.log(`   ${table_name}: ${row_count}`);
    }
  }

  async reset(options: { keepUsers: boolean; dryRun: boolean }): Promise<void> {
    const isConnected = await DatabaseService.checkConnection();
    if (!isConnected) {
      throw new Error('Cannot connect to database. Check connection settings.');
    }

    const skipTables = [...PRESERVED_TABLES];
    if (options.keepUsers) {
      skipTables.push('users');
    }

    const tablesResult = await DatabaseService.query<{ table_name: string }>(`
      SELECT tablename AS table_name
      FROM pg_tables
      WHERE schemaname = 'public'
        AND tablename <> ALL($1::text[])
      ORDER BY tablename
    `, [skipTables]);

    const tables = tablesResult.rows.map((r) => r.table_name);
    if (tables.length === 0) {
      console.log('No tables to truncate.');
      return;
    }

    const before = await this.getTableCounts();
    this.printCounts('Before:', before);

    if (options.dryRun) {
      console.log('\n[DRY RUN] Would truncate:');
      console.log(`   ${tables.join(', ')}`);
      if (!options.keepUsers) {
        console.log('   + re-seed default admin user (admin / 112233)');
      }
      return;
    }

    const quoted = tables.map((t) => `"${t}"`).join(', ');
    await DatabaseService.query(`TRUNCATE TABLE ${quoted} RESTART IDENTITY CASCADE`);

    if (!options.keepUsers) {
      await DatabaseService.query(
        `INSERT INTO users (id, email_or_phone, password_hash, role, status, name, created_at, updated_at)
         VALUES (uuid_generate_v4(), $1, $2, $3, $4, $5, CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
         ON CONFLICT (email_or_phone) DO NOTHING`,
        [
          DEFAULT_ADMIN.email_or_phone,
          DEFAULT_ADMIN.password_hash,
          DEFAULT_ADMIN.role,
          DEFAULT_ADMIN.status,
          DEFAULT_ADMIN.name,
        ]
      );
    }

    const after = await this.getTableCounts();
    this.printCounts('After:', after);
    console.log('\nDatabase data reset complete.');
    if (!options.keepUsers) {
      console.log('Default admin restored: admin / 112233');
    }
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run');
  const keepUsers = args.includes('--keep-users');
  const confirm = args.includes('--confirm');

  if (!confirm && !dryRun) {
    console.error('Refusing to run without --confirm (use --dry-run to preview).');
    console.error('');
    console.error('Usage:');
    console.error('  npm run reset-db-data -- --dry-run');
    console.error('  npm run reset-db-data -- --confirm              # wipe all + re-seed admin');
    console.error('  npm run reset-db-data -- --confirm --keep-users # wipe data, keep users');
    process.exit(1);
  }

  const reset = new DatabaseDataReset();
  await reset.reset({ keepUsers, dryRun });
}

if (require.main === module) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Reset failed:', error.message);
      process.exit(1);
    });
}

export { DatabaseDataReset };
