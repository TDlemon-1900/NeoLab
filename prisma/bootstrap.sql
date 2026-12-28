DO $$
DECLARE
  actor text;
  history regclass := to_regclass('neolab._prisma_migrations');
BEGIN
  IF current_database() <> 'neolab_dev' AND current_database() !~ '^neolab018qa[a-f0-9]{12}$' THEN
    RAISE EXCEPTION '目标库不属于 NeoLab 本机开发环境';
  END IF;

  FOREACH actor IN ARRAY ARRAY['neolab_migrate', 'neolab_app'] LOOP
    IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = actor) THEN
      EXECUTE format('CREATE ROLE %I LOGIN', actor);
    ELSIF EXISTS (
      SELECT FROM pg_roles
      WHERE rolname = actor AND (
        NOT rolcanlogin OR rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls
        OR EXISTS (SELECT FROM pg_auth_members WHERE member = pg_roles.oid)
      )
    ) THEN
      RAISE EXCEPTION '已有角色 % 的权限不符', actor;
    END IF;
  END LOOP;

  IF NOT EXISTS (SELECT FROM pg_namespace WHERE nspname = 'neolab') THEN
    CREATE SCHEMA neolab AUTHORIZATION neolab_migrate;
  END IF;

  IF NOT EXISTS (
    SELECT FROM pg_namespace
    WHERE nspname = 'neolab' AND nspowner = 'neolab_migrate'::regrole
  ) OR has_database_privilege('neolab_app', current_database(), 'CREATE')
    OR has_schema_privilege('neolab_app', 'neolab', 'CREATE')
    OR has_schema_privilege('neolab_app', 'public', 'CREATE') THEN
    RAISE EXCEPTION '已有模式的所有者或权限不符';
  END IF;

  IF has_table_privilege('neolab_app', history, 'DELETE, TRUNCATE, TRIGGER')
    OR has_any_column_privilege('neolab_app', history, 'SELECT, INSERT, UPDATE, REFERENCES') THEN
    RAISE EXCEPTION '应用角色持有迁移历史权限，请先核对已有授权';
  END IF;
END
$$;
