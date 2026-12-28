import { cpSync, mkdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, resolve } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { afterAll, beforeAll, expect, test, vi } from 'vitest'
import { instance } from './instance'

test.each([
  ['', '未配置'],
  ['invalid-address', '格式'],
  ['postgresql://postgres:invalid@127.0.0.1:15432/neolab_dev', '格式'],
])('拒绝缺失、格式错误或身份错误的连接配置 %#', async (input, message) => {
  vi.resetModules()
  if (input) process.env.DATABASE_URL = input
  else delete process.env.DATABASE_URL
  await expect(import('../../src/server/env').then((env) => env.getDatabaseUrl())).rejects.toThrow(
    message,
  )
})

const source = await instance('source')
let db: typeof import('../../src/server/db')

beforeAll(async () => {
  await source.initialize(1000)
  db = await import('../../src/server/db')
})

afterAll(async () => {
  await db?.closeDatabase()
  source.dispose()
})

test('错误密码被拒绝，更正地址后使用应用身份', async () => {
  await db.closeDatabase()
  process.env.DATABASE_URL = source.runtimeUrl.replace(/:([^:]+)@/, ':invalid@')
  vi.resetModules()
  db = await import('../../src/server/db')
  await expect(db.getDatabase().$queryRaw`SELECT 1`).rejects.toThrow(/28P01/)
  await db.closeDatabase()
  process.env.DATABASE_URL = source.runtimeUrl
  vi.resetModules()
  db = await import('../../src/server/db')
  const result = await db.getDatabase()
    .$queryRaw`SELECT current_user::text AS actor, current_database()::text AS db`
  expect(result).toEqual([{ actor: 'neolab_app', db: source.name }])
})

test('应用可以读写授权数据，不能改动结构或迁移历史', async () => {
  const client = db.getDatabase()
  expect(await client.$executeRaw`UPDATE neolab.qa_entry SET sort_key=0 WHERE id=1`).toBe(1)
  const denied = /42501/
  await expect(client.$executeRaw`CREATE TABLE neolab.forbidden(id integer)`).rejects.toThrow(
    denied,
  )
  await expect(
    client.$executeRaw`ALTER TABLE neolab.qa_entry ADD COLUMN forbidden integer`,
  ).rejects.toThrow(denied)
  await expect(client.$executeRaw`DELETE FROM neolab._prisma_migrations`).rejects.toThrow(denied)
  expect(
    source.psql('SELECT count(*) FROM neolab._prisma_migrations WHERE finished_at IS NOT NULL'),
  ).toBe('1')
  expect(
    source.psql(
      "SELECT to_regclass('neolab.forbidden') IS NULL AND NOT EXISTS (SELECT FROM information_schema.columns WHERE table_schema='neolab' AND column_name='forbidden')",
    ),
  ).toBe('t')
})

test.each([1, 2, 3])(
  '空库初始化及迁移重放 %i',
  async (round) => {
    const target = round === 1 ? source : await instance('source')
    try {
      if (target !== source) {
        await target.initialize(1000)
        process.env.DATABASE_URL = source.runtimeUrl
      }
      const version = '20261228000000_schema_access'
      const checksum = createHash('sha256')
        .update(readFileSync('prisma/migrations/' + version + '/migration.sql'))
        .digest('hex')
      const state = () =>
        target.psql(`SELECT migration_name, checksum, finished_at IS NOT NULL, rolled_back_at IS NULL,
      has_schema_privilege('neolab_app','neolab','USAGE'), has_schema_privilege('neolab_app','neolab','CREATE'),
      has_table_privilege('neolab_app','neolab._prisma_migrations','SELECT'),
      (SELECT count(*) FROM neolab.qa_entry WHERE marker='seed-1')
      FROM neolab._prisma_migrations`)
      const before = state()
      expect(before).toBe([version, checksum, 't', 't', 't', 'f', 'f', '1'].join('|'))
      target.psql(readFileSync('prisma/bootstrap.sql', 'utf8'))
      for (const command of ['deploy', 'status'] as const) {
        const result = target.migrateCommand(command, process.cwd())
        target.checkOutput(result.output)
        expect(result.code, result.output).toBe(0)
      }
      expect(state()).toBe(before)
      if (round === 1) source.checkCredentials()
      console.log('A1', round, target.name, 'deploy=0 replay=0 status=0', checksum)
      if (round === 3) {
        const root = target.dir
        cpSync('prisma', join(root, 'prisma'), { recursive: true })
        cpSync('prisma.config.ts', join(root, 'prisma.config.ts'))
        symlinkSync(resolve('node_modules'), join(root, 'node_modules'), 'dir')
        const bad = join(root, 'prisma/migrations/20261228000001_qa_failure')
        mkdirSync(bad)
        writeFileSync(join(bad, 'migration.sql'), 'SELECT 1 / 0;')
        for (const code of ['P3018', 'P3009']) {
          const result = target.migrateCommand('deploy', root)
          target.checkOutput(result.output)
          expect(result.code).toBe(1)
          expect(result.output).toContain(code)
        }
        expect(
          target.psql('SELECT count(*) FROM neolab._prisma_migrations WHERE finished_at IS NULL'),
        ).toBe('1')
        expect(target.psql("SELECT count(*) FROM neolab.qa_entry WHERE marker='seed-1'")).toBe('1')
      }
    } finally {
      if (target !== source) target.dispose()
    }
  },
  60_000,
)

test('已有迁移历史误授权时停止初始化，保留现场', () => {
  const bootstrap = readFileSync('prisma/bootstrap.sql', 'utf8')
  source.psql('GRANT SELECT, UPDATE ON neolab._prisma_migrations TO neolab_app')
  try {
    expect(() => source.psql(bootstrap)).toThrow(/迁移历史/)
    expect(
      source.psql("SELECT has_table_privilege('neolab_app','neolab._prisma_migrations','UPDATE')"),
    ).toBe('t')
  } finally {
    source.psql('REVOKE SELECT, UPDATE ON neolab._prisma_migrations FROM neolab_app')
  }
})

test('一千条明细完整读写，按复合游标遍历二十页', async () => {
  const client = db.getDatabase()
  const baseline = Array.from({ length: 1000 }, (_, i) => ({
    id: i + 1,
    batch_id: (i % 100) + 1,
    marker: 'seed-' + (i + 1),
    sort_key: Math.floor(i / 7),
  }))
  const pages: typeof baseline = []
  for (let page = 0; page < 20; page++) {
    const last = pages.at(-1)
    const entries = await client.$queryRaw<typeof baseline>`
      SELECT * FROM neolab.qa_entry WHERE (sort_key,id) > (${last?.sort_key ?? -1},${last?.id ?? 0})
      ORDER BY sort_key,id LIMIT 50`
    expect(entries).toHaveLength(50)
    pages.push(...entries)
  }
  expect(pages).toEqual(baseline)
  expect(
    await client.$executeRaw`INSERT INTO neolab.qa_entry(batch_id,marker,sort_key)
    SELECT 1, 'write-' || n, n FROM generate_series(1,1000) n`,
  ).toBe(1000)
  expect(
    await client.$executeRaw`UPDATE neolab.qa_entry SET sort_key=sort_key+1 WHERE marker LIKE 'write-%'`,
  ).toBe(1000)
  const result =
    await client.$queryRaw`SELECT marker, sort_key FROM neolab.qa_entry WHERE marker LIKE 'write-%' ORDER BY sort_key`
  expect(result).toEqual(baseline.map(({ id }) => ({ marker: 'write-' + id, sort_key: id + 1 })))
  expect(await client.$executeRaw`DELETE FROM neolab.qa_entry WHERE marker LIKE 'write-%'`).toBe(
    1000,
  )
  expect(await source.query('SELECT * FROM neolab.qa_entry ORDER BY id')).toEqual(baseline)
})

test('提交、唯一性冲突和外键失败各十次，独立连接验证原子性', async () => {
  const client = db.getDatabase()
  for (let i = 0; i < 30; i++) {
    const id = 200 + i
    const kind = i % 3
    const marker = kind === 1 ? 'seed-1' : 'tx-' + id
    const pending = client.$transaction(async (tx) => {
      await tx.$executeRaw`INSERT INTO neolab.qa_batch(id) VALUES (${id})`
      return tx.$executeRaw`INSERT INTO neolab.qa_entry(batch_id,marker,sort_key)
        VALUES (${kind === 2 ? -1 : id}, ${marker},0)`
    })
    if (kind === 0) await expect(pending).resolves.toBe(1)
    else await expect(pending).rejects.toThrow(kind === 1 ? /23505/ : /23503/)
  }
  await db.closeDatabase()
  const rows = await source.query(`SELECT b.id, e.marker FROM neolab.qa_batch b
    LEFT JOIN neolab.qa_entry e ON b.id=e.batch_id WHERE b.id>=200 ORDER BY b.id`)
  expect(rows).toEqual(
    Array.from({ length: 10 }, (_, i) => ({ id: 200 + 3 * i, marker: 'tx-' + (200 + 3 * i) })),
  )
  expect(source.psql('SELECT count(*) FROM neolab.qa_entry')).toBe('1010')
  expect(source.psql('SELECT marker FROM neolab.qa_entry WHERE id=1')).toBe('seed-1')
})

test('十次重载始终共用一个池，三次耗尽后均可恢复', async () => {
  const client = db.getDatabase()
  const pool = globalThis.neolabDatabase!.pool
  expect(pool.options.max).toBe(10)
  const sessions = `SELECT count(*)::int AS total,
    count(*) FILTER(WHERE state LIKE 'idle in transaction%')::int AS idle
    FROM pg_stat_activity WHERE datname=current_database() AND application_name='neolab-web'`
  const deadlocks = () =>
    source.psql('SELECT deadlocks FROM pg_stat_database WHERE datname=current_database()')
  const startDeadlocks = deadlocks()
  for (let i = 0; i < 10; i++) {
    vi.resetModules()
    const next = await import('../../src/server/db')
    expect(next.getDatabase()).toBe(client)
    expect(globalThis.neolabDatabase!.pool).toBe(pool)
    await next.getDatabase().$queryRaw`SELECT 1`
  }
  for (let i = 0; i < 3; i++) {
    const held = await Promise.all(Array.from({ length: 10 }, () => pool.connect()))
    try {
      expect(pool.totalCount).toBe(10)
      expect(await source.query(sessions)).toEqual([{ total: 10, idle: 0 }])
      const started = performance.now()
      const extra = pool.connect()
      expect(pool.waitingCount).toBe(1)
      await expect(extra).rejects.toThrow(/timeout/)
      const elapsed = performance.now() - started
      expect(elapsed).toBeLessThanOrEqual(3000)
      console.log('A4', i + 1, 'limit', pool.totalCount, 'wait_ms', elapsed.toFixed(3))
    } finally {
      for (const connection of held) connection.release()
    }
    expect(await client.$queryRaw`SELECT 1 AS ok`).toEqual([{ ok: 1 }])
  }
  await delay(60_000)
  expect(pool.totalCount - pool.idleCount).toBe(0)
  expect(pool.waitingCount).toBe(0)
  expect(await source.query(sessions)).toEqual([{ total: 0, idle: 0 }])
  expect(deadlocks()).toBe(startDeadlocks)
}, 90_000)

test('原进程在停启及保留数据卷重建后恢复，未知提交先读回', async () => {
  const client = db.getDatabase()
  const snapshot = async () =>
    createHash('sha256')
      .update(
        JSON.stringify(
          await source.query(`
    SELECT b.id AS batch, e.* FROM neolab.qa_batch b LEFT JOIN neolab.qa_entry e ON e.batch_id=b.id
    ORDER BY b.id,e.id`),
        ),
      )
      .digest('hex')
  const insert = (key: string) =>
    client.$executeRaw`INSERT INTO neolab.qa_entry(batch_id,marker,sort_key) VALUES(1,${key},1)`
  const count = async (key: string) =>
    (await source.query('SELECT id FROM neolab.qa_entry WHERE marker=$1', [key])).length
  console.log('A5', source.volume, 'pid', process.pid)
  for (let i = 0; i < 6; i++) {
    const rebuild = i >= 3
    const before = source.identity()
    const expected = await snapshot()
    await client.$queryRaw`SELECT 1`
    source.stop(rebuild)
    const started = performance.now()
    await expect(client.$queryRaw`SELECT 1`).rejects.toThrow()
    const offline = performance.now() - started
    expect(offline).toBeLessThanOrEqual(5000)
    if (i === 0) {
      for (const [port, pattern] of [
        [3000, /<h1[^>]*>管理团队的 Agent 与知识<\/h1>/],
        [24173, /ACT[\s\S]*CONNECT[\s\S]*THINK/],
      ] as const) {
        const response = await fetch('http://127.0.0.1:' + port)
        const content = await response.text()
        source.checkOutput(content)
        expect(response.status).toBe(200)
        if (port === 3000) expect(content).toContain('NeoLab')
        expect(content).toMatch(pattern)
        console.log('A7', port, response.status)
      }
    }
    const { id, ready } = await source.start()
    expect(id !== before).toBe(rebuild)
    expect(db.getDatabase()).toBe(client)
    await expect
      .poll(async () => client.$queryRaw`SELECT 1 AS ok`, { interval: 1000, timeout: 10_000 })
      .toEqual([{ ok: 1 }])
    expect(await snapshot()).toBe(expected)
    const key = 'recover-' + i
    expect(await insert(key)).toBe(1)
    expect(await count(key)).toBe(1)
    const recovered = performance.now() - ready
    console.log(
      'A5',
      i + 1,
      before.slice(0, 12),
      id.slice(0, 12),
      offline.toFixed(3),
      recovered.toFixed(3),
      expected,
    )
    expect(recovered).toBeLessThanOrEqual(10000)
  }
  const pending = 'unconfirmed'
  const sequence = () => Number(source.psql('SELECT last_value FROM neolab.qa_entry_id_seq'))
  const previous = sequence()
  await insert(pending)
  expect(await count(pending)).toBe(1)
  expect(await count('unknown-marker')).toBe(0)
  expect(sequence() - previous).toBe(1)
}, 180_000)
