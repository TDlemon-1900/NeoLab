import { getMigrations } from "better-auth/db/migration";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) throw new Error("需要 DATABASE_URL");
const database = new Pool({ connectionString: process.env.DATABASE_URL });

try {
  const plan = await getMigrations({ database, emailAndPassword: { enabled: true } });
  if (plan.schemaProblems.length) throw new Error(plan.schemaProblems.join("\n"));
  const sql = await plan.compileMigrations();
  if (sql !== ";") console.log(sql);
} finally {
  await database.end();
}
