import { getAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

const readinessQuery = {
  query_timeout: 2000,
  text: `
    SELECT current_user = 'neolab_app'
      AND NOT (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls)
      AND NOT EXISTS (SELECT FROM pg_auth_members WHERE member = pg_roles.oid)
      AND NOT has_database_privilege(current_database(), 'CREATE, TEMPORARY')
      AND current_setting('transaction_read_only') = 'off'
      AND has_schema_privilege('public', 'USAGE')
      AND NOT has_schema_privilege('public', 'CREATE')
      AND NOT has_table_privilege('public.neolab_migrations', 'SELECT, INSERT, UPDATE, DELETE')
      AND (
        SELECT bool_and(has_table_privilege(relation, operation))
        FROM unnest(ARRAY['public."user"', 'public.account', 'public.session', 'public.verification']) AS tables(relation)
        CROSS JOIN unnest(ARRAY['SELECT', 'INSERT', 'UPDATE', 'DELETE']) AS operations(operation)
      ) AS ready
    FROM pg_roles WHERE rolname = current_user
  `,
};

async function checkReadiness() {
  const auth = getAuth();
  const [status, result] = await Promise.all([
    auth.api.ok(),
    auth.options.database.query<{ ready: boolean }>(readinessQuery),
  ]);
  return status.ok && result.rows[0]?.ready === true;
}

export async function GET() {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const deadline = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), 2500);
  });
  const ok = await Promise.race([checkReadiness(), deadline]).catch(() => false);
  clearTimeout(timer);
  return Response.json({ ok }, { status: ok ? 200 : 503, headers: { "Cache-Control": "no-store" } });
}
