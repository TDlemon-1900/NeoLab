import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { instance, type Instance } from './instance'

const source = await instance('source')
const target = await instance('restore')
let archive: Buffer
let checksum: string
const hash = (input: Buffer) => createHash('sha256').update(input).digest('hex')

function restore(name: string, data: Buffer) {
  if (name !== target.name || name === source.name) throw new Error('目标不属于本轮恢复项目')
  if (hash(data) !== checksum) throw new Error('备份摘要错误')
  const id = target.identity()
  const state = target.psql(`SELECT current_database(),
    NOT EXISTS(SELECT FROM pg_namespace WHERE nspname !~ '^pg_' AND nspname NOT IN ('information_schema','public'))
    AND NOT EXISTS(SELECT FROM pg_class WHERE relnamespace='public'::regnamespace)
    AND NOT EXISTS(SELECT FROM pg_proc WHERE pronamespace='public'::regnamespace)
    AND NOT EXISTS(SELECT FROM pg_type WHERE typnamespace='public'::regnamespace)`)
  if (state !== name + '|t') throw new Error('恢复目标不符或非空')
  const command = ['exec', '-i', id, 'pg_restore']
  execFileSync('docker', [...command, '--list'], { input: data })
  execFileSync(
    'docker',
    [...command, '--single-transaction', '--exit-on-error', '-U', 'postgres', '-d', name],
    { input: data },
  )
}

function snapshot(db: Instance) {
  const rows = ['qa_batch', 'qa_entry', '_prisma_migrations'].map((table) =>
    db.psql(`
    SELECT count(*), encode(sha256(convert_to(string_agg(row_to_json(t)::text, chr(10) ORDER BY id),'UTF8')),'hex')
    FROM neolab.${table} t`),
  )
  const schema = db.psql(`
    SELECT indexdef FROM pg_indexes WHERE schemaname='neolab' ORDER BY indexname;
    SELECT conname,pg_get_constraintdef(oid) FROM pg_constraint WHERE connamespace='neolab'::regnamespace ORDER BY conname;
    SELECT relname,relowner::regrole FROM pg_class WHERE relnamespace='neolab'::regnamespace ORDER BY relname;
    SELECT grantee,table_name,privilege_type FROM information_schema.table_privileges WHERE table_schema='neolab' ORDER BY 1,2,3;
    SELECT has_schema_privilege('neolab_app','neolab','USAGE'),has_schema_privilege('neolab_app','neolab','CREATE'),
      has_sequence_privilege('neolab_app','neolab.qa_entry_id_seq','USAGE');
    SELECT last_value,is_called FROM neolab.qa_entry_id_seq;`)
  return { rows, schema }
}

beforeAll(async () => {
  await source.initialize(100000)
  await target.start()
  target.prepare()
  const path = join(source.dir, 'backup.dump')
  const started = performance.now()
  const dump = execFileSync(
    'docker',
    ['exec', source.identity(), 'pg_dump', '-U', 'postgres', '-Fc', '-d', source.name],
    { maxBuffer: 32 * 1024 * 1024 },
  )
  checksum = hash(dump)
  writeFileSync(path, dump, { mode: 0o600 })
  archive = readFileSync(path)
  console.log(
    'A6',
    source.name,
    target.name,
    'backup_ms',
    (performance.now() - started).toFixed(3),
    'bytes',
    archive.length,
    checksum,
  )
})

afterAll(() => {
  target.dispose()
  source.dispose()
})

test('来源和日常库均在连接前拒绝', () => {
  for (const name of [source.name, 'neolab_dev'])
    expect(() => restore(name, archive)).toThrow(/目标不属于/)
})

test('损坏的归档在还原前拒绝，目标仍为空', () => {
  const broken = archive.subarray(0, archive.length - 100)
  expect(() => restore(target.name, broken)).toThrow(/摘要/)
  expect(target.psql("SELECT to_regnamespace('neolab') IS NULL")).toBe('t')
})

test('目标非空时拒绝重写', () => {
  target.psql('CREATE TABLE public.existing(id integer)')
  expect(() => restore(target.name, archive)).toThrow(/非空/)
  expect(target.psql("SELECT to_regclass('public.existing') IS NOT NULL")).toBe('t')
  target.psql('DROP TABLE public.existing')
})

test('只有 pgx 自定义模式的库也属于非空目标', () => {
  target.psql('CREATE SCHEMA pgx')
  expect(() => restore(target.name, archive)).toThrow(/非空/)
  expect(
    target.psql("SELECT to_regnamespace('pgx') IS NOT NULL AND to_regnamespace('neolab') IS NULL"),
  ).toBe('t')
  target.psql('DROP SCHEMA pgx')
})

test('从备份时点完整还原十万条明细、关联、权限和迁移历史', async () => {
  const before = snapshot(source)
  expect(before.rows.map((row) => row.split('|')[0])).toEqual(['100', '100000', '1'])
  source.psql("INSERT INTO neolab.qa_entry(batch_id,marker,sort_key) VALUES(1,'after-backup',0)")
  const started = performance.now()
  restore(target.name, archive)
  const elapsed = performance.now() - started
  expect(snapshot(target)).toEqual(before)
  expect(
    target.psql(
      'SELECT count(*) FROM neolab.qa_entry e LEFT JOIN neolab.qa_batch b ON b.id=e.batch_id WHERE b.id IS NULL',
    ),
  ).toBe('0')
  expect(target.psql("SELECT count(*) FROM neolab.qa_entry WHERE marker='after-backup'")).toBe('0')
  process.env.DATABASE_URL = target.runtimeUrl
  const { getDatabase, closeDatabase } = await import('../../src/server/db')
  try {
    const client = getDatabase()
    const result =
      await client.$queryRaw`INSERT INTO neolab.qa_entry(batch_id,marker,sort_key) VALUES(1,'restored',0) RETURNING id`
    expect(result).toEqual([{ id: 100001 }])
    await expect(
      client.$executeRaw`INSERT INTO neolab.qa_entry(batch_id,marker,sort_key) VALUES(1,'restored',1)`,
    ).rejects.toThrow(/23505/)
    await expect(
      client.$executeRaw`INSERT INTO neolab.qa_entry(batch_id,marker,sort_key) VALUES(-1,'orphan',0)`,
    ).rejects.toThrow(/23503/)
    await expect(client.$executeRaw`CREATE TABLE neolab.forbidden(id integer)`).rejects.toThrow(
      /42501/,
    )
  } finally {
    await closeDatabase()
  }
  expect(await target.query('SELECT marker FROM neolab.qa_entry WHERE id=100001')).toEqual([
    { marker: 'restored' },
  ])
  expect(
    await source.query(
      "SELECT marker FROM neolab.qa_entry WHERE marker IN ('after-backup','restored')",
    ),
  ).toEqual([{ marker: 'after-backup' }])
  console.log('A6 restore_ms', elapsed.toFixed(3), before.rows)
}, 30000)
