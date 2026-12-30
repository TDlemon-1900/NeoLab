import { createHash } from "node:crypto";
import { readdir, readFile } from "node:fs/promises";
import { Client } from "pg";

if (!process.env.DATABASE_URL) throw new Error("需要 DATABASE_URL");
const client = new Client({ connectionString: process.env.DATABASE_URL, connectionTimeoutMillis: 10000 });
const directory = new URL("./", import.meta.url);
const files = (await readdir(directory)).filter(name => name.endsWith(".sql")).sort();
if (!files.length) throw new Error("未找到数据库迁移");

await client.connect();
try {
  await client.query("BEGIN");
  const identity = await client.query("SELECT current_user AS role, current_database() AS database");
  if (identity.rows[0].role !== "neolab_migrator" || identity.rows[0].database !== "neolab") {
    throw new Error("必须使用专用迁移身份连接项目数据库");
  }
  await client.query("SET LOCAL lock_timeout = '10s'");
  await client.query("SELECT pg_advisory_xact_lock(hashtext('neolab_migrations'))");
  await client.query(`CREATE TABLE IF NOT EXISTS neolab_migrations (
    version text PRIMARY KEY,
    checksum text NOT NULL,
    applied_at timestamptz NOT NULL DEFAULT now()
  )`);
  const { rows } = await client.query("SELECT version, checksum FROM neolab_migrations ORDER BY version");
  if (rows.some((row, index) => row.version !== files[index])) throw new Error("数据库迁移历史与镜像不一致");
  for (const [index, version] of files.entries()) {
    const sql = await readFile(new URL(version, directory), "utf8");
    const checksum = createHash("sha256").update(sql).digest("hex");
    if (rows[index]) {
      if (rows[index].checksum !== checksum) throw new Error(`已执行的迁移发生变更：${version}`);
      continue;
    }
    await client.query(sql);
    await client.query("INSERT INTO neolab_migrations (version, checksum) VALUES ($1, $2)", [version, checksum]);
  }
  await client.query("COMMIT");
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  await client.end();
}
