import { Client } from "pg";

const { PGPASSWORD, DB_APP_PASSWORD, DB_MIGRATOR_PASSWORD } = process.env;
const credentials = [PGPASSWORD, DB_APP_PASSWORD, DB_MIGRATOR_PASSWORD];
if (credentials.some(value => !value) || new Set(credentials).size !== credentials.length ||
    DB_APP_PASSWORD.length < 32 || DB_MIGRATOR_PASSWORD.length < 32) {
  throw new Error("数据库身份需使用独立密码，应用和迁移密码至少 32 个字符");
}

const client = new Client({ connectionTimeoutMillis: 10000 });
await client.connect();
try {
  await client.query("BEGIN");
  await client.query("SET LOCAL search_path = pg_catalog");
  await client.query("SET LOCAL lock_timeout = '10s'");
  await client.query("SELECT pg_advisory_xact_lock(hashtext('neolab_migrations'))");
  await client.query("SELECT set_config('neolab.app_secret', $1, true), set_config('neolab.migration_secret', $2, true)",
    [DB_APP_PASSWORD, DB_MIGRATOR_PASSWORD]);
  await client.query(`
    DO $setup$
    DECLARE
      identity_name text;
      relation_name text;
    BEGIN
      IF current_database() <> 'neolab' OR current_user <> 'neolab' THEN
        RAISE EXCEPTION 'Unexpected bootstrap identity or database';
      END IF;
      FOREACH identity_name IN ARRAY ARRAY['neolab_app', 'neolab_migrator'] LOOP
        IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = identity_name) THEN
          EXECUTE format('CREATE ROLE %I LOGIN', identity_name);
        END IF;
        IF EXISTS (
          SELECT FROM pg_roles r WHERE r.rolname = identity_name AND
            (NOT r.rolcanlogin OR r.rolsuper OR r.rolcreatedb OR r.rolcreaterole OR r.rolreplication OR
             r.rolbypassrls OR EXISTS (SELECT FROM pg_auth_members m WHERE m.member = r.oid))
        ) THEN
          RAISE EXCEPTION 'Unexpected privileges for %', identity_name;
        END IF;
      END LOOP;
      EXECUTE format('ALTER ROLE neolab_app PASSWORD %L', current_setting('neolab.app_secret'));
      EXECUTE format('ALTER ROLE neolab_migrator PASSWORD %L', current_setting('neolab.migration_secret'));
      REVOKE CREATE ON SCHEMA public FROM PUBLIC, neolab_app;
      REVOKE CREATE, TEMPORARY ON DATABASE neolab FROM PUBLIC, neolab_app;
      GRANT CONNECT ON DATABASE neolab TO neolab_app, neolab_migrator;
      GRANT USAGE ON SCHEMA public TO neolab_app;
      GRANT USAGE, CREATE ON SCHEMA public TO neolab_migrator;
      FOR relation_name IN
        SELECT tablename FROM pg_tables
        WHERE schemaname = 'public' AND tableowner = current_user
          AND tablename IN ('neolab_migrations', 'user', 'account', 'session', 'verification')
      LOOP
        EXECUTE format('ALTER TABLE public.%I OWNER TO neolab_migrator', relation_name);
      END LOOP;
    END
    $setup$;
  `);
  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  throw new Error(`数据库身份初始化失败 (${error.code ?? "unknown"})`);
} finally {
  await client.end();
}
