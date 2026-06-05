-- ONE-TIME DATA RESET
-- Wipes all application data, preserves schema + schema_migrations history.
-- Tracked in schema_migrations: runs once on deploy, never again.
-- Re-seeds default admin (admin / 112233).

BEGIN;

DO $$
DECLARE
  tables TEXT;
BEGIN
  SELECT string_agg(format('%I.%I', schemaname, tablename), ', ' ORDER BY tablename)
  INTO tables
  FROM pg_tables
  WHERE schemaname = 'public'
    AND tablename NOT IN ('schema_migrations');

  IF tables IS NOT NULL THEN
    EXECUTE 'TRUNCATE TABLE ' || tables || ' RESTART IDENTITY CASCADE';
    RAISE NOTICE 'Truncated all data tables (schema_migrations preserved)';
  END IF;
END $$;

INSERT INTO users (id, email_or_phone, password_hash, role, status, name, created_at, updated_at)
VALUES (
  uuid_generate_v4(),
  'admin',
  '$2a$10$6qpwmFbPlFM0JZ5h3/Dt2eRAbqKp9vi..NXBgGkzKXAc4jTE1I/7W',
  'admin',
  'active',
  'Administrator',
  CURRENT_TIMESTAMP,
  CURRENT_TIMESTAMP
)
ON CONFLICT (email_or_phone) DO NOTHING;

COMMIT;
