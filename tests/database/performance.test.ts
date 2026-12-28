import assert from 'node:assert/strict'
import { execFile } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'
import { promisify } from 'node:util'
import { gzipSync } from 'node:zlib'
import type { Pool, PoolClient } from 'pg'
import { afterAll, beforeAll, expect, test } from 'vitest'
import { instance } from './instance'

const server = await instance('source')
const output = mkdtempSync(join(tmpdir(), 'neolab018-metrics-'))
const docker = promisify(execFile)
const now = () => Math.round(performance.now() * 1000)
const waitUntil = (us: number) => delay(Math.max(0, (us - now()) / 1000))
const p = (numbers: number[], fraction: number) => {
  const sorted = numbers.toSorted((a, b) => a - b)
  return sorted[Math.ceil(sorted.length * fraction) - 1]
}
const save = (file: string, data: unknown) => {
  const json = JSON.stringify(data, null, 2)
  writeFileSync(join(output, file + '.json'), json + '\n')
  console.log(file, JSON.stringify(data))
}
let db: typeof import('../../src/server/db')
let id: string

beforeAll(async () => {
  console.log('样本位置', output)
  await server.initialize(10000)
  db = await import('../../src/server/db')
  id = server.identity()
  save('environment', {
    name: server.name,
    id: id.slice(0, 12),
    pid: process.pid,
    node: process.version,
    start: new Date(),
  })
})

afterAll(async () => {
  await db?.closeDatabase()
  server.dispose()
})

async function resources(file: string, start: number, count: number) {
  const samples = []
  for (let i = 0; i < count; i++) {
    await waitUntil(start + i * 5000000)
    const sampled = now()
    const { stdout } = await docker('docker', [
      'stats',
      '--no-stream',
      '--format',
      '{{.CPUPerc}} {{.MemUsage}}',
      id,
    ])
    const match = stdout.match(/^([\d.]+)% ([\d.]+)([KMGT]?i?B)/)
    assert.ok(match)
    const exponent = ['B', 'KiB', 'MiB', 'GiB'].indexOf(match[3])
    assert.ok(exponent >= 0)
    const mb = (Number(match[2]) * 1024 ** exponent) / 1e6
    const memory = process.memoryUsage()
    samples.push([sampled - start, mb, Number(match[1]), memory.rss, memory.heapUsed])
  }
  await waitUntil(start + count * 5000000)
  writeFileSync(
    join(output, file + '-resources.csv'),
    'start_us,container_mb,cpu_percent,node_rss_bytes,node_heap_bytes\n' +
      samples.join('\n') +
      '\n',
  )
  const health = (
    await docker('docker', ['inspect', '-f', '{{.State.Health.Status}} {{.RestartCount}}', id])
  ).stdout.trim()
  assert.equal(health, 'healthy 0')
  const ram = samples.map((s) => s[1])
  return {
    count: samples.length,
    health,
    ram95: p(ram, 0.95),
    peak: Math.max(...ram),
    cpu95: p(
      samples.map((s) => s[2]),
      0.95,
    ),
  }
}

test('M0 空闲十分钟', async () => {
  await delay(60000)
  const idle = await resources('idle', now(), 120)
  save('idle', idle)
  expect(idle.ram95).toBeLessThanOrEqual(150)
}, 900000)

type Entry = { id: number; batch_id: number; marker: string; sort_key: number }
function verify(rows: Entry[], first: number, step: number, count: number) {
  assert.equal(rows.length, count)
  for (let i = 0; i < count; i++) {
    const n = first + i * step
    const row = rows[i]
    assert.ok(
      row.id === n &&
        row.batch_id === ((n - 1) % 100) + 1 &&
        row.sort_key === Math.floor((n - 1) / 7) &&
        row.marker === 'seed-' + n,
    )
  }
}

test('一万条筛选和游标排序', async () => {
  const client = db.getDatabase()
  verify(
    await client.$queryRaw<Entry[]>`SELECT * FROM neolab.qa_entry WHERE batch_id=73 ORDER BY id`,
    73,
    100,
    100,
  )
  verify(
    await client.$queryRaw<
      Entry[]
    >`SELECT * FROM neolab.qa_entry WHERE (sort_key,id) > (714,5000) ORDER BY sort_key,id LIMIT 50`,
    5001,
    1,
    50,
  )
})

function observe(pool: Pool) {
  const spans: number[][] = []
  const active = new Map<PoolClient, number[]>()
  const connect = pool.connect.bind(pool)
  pool.connect = ((callback?: Parameters<Pool['connect']>[0]) => {
    const request = now()
    const queued = pool.waitingCount
    function acquired(client: PoolClient) {
      const span = [request, now(), 0, queued]
      spans.push(span)
      active.set(client, span)
      return client
    }
    if (callback)
      return connect((err, client, release) => callback(err, client && acquired(client), release))
    return connect().then(acquired)
  }) as Pool['connect']
  pool.on('release', (_, client) => {
    const span = active.get(client)
    assert.ok(span)
    span[2] = now()
    active.delete(client)
  })
  return spans
}

const operations = ['key', 'index', 'page', 'write', 'transaction'] as const
const budgets = [5, 20, 50, 30, 100]

async function operation(type: number, seq: number) {
  const client = db.getDatabase()
  const id = 1 + ((seq * 7919) % 99949)
  const group = ((id - 1) % 100) + 1
  const key = Math.floor((id - 1) / 7)
  const start = now()
  if (type === 0) {
    const rows = await client.$queryRaw<Entry[]>`SELECT * FROM neolab.qa_entry WHERE id=${id}`
    const elapsed = now() - start
    verify(rows, id, 1, 1)
    return elapsed
  }
  if (type === 1) {
    const rows = await client.$queryRaw<
      Entry[]
    >`SELECT * FROM neolab.qa_entry WHERE batch_id=${group} ORDER BY id LIMIT 20`
    const elapsed = now() - start
    verify(rows, group, 100, 20)
    return elapsed
  }
  if (type === 2) {
    const rows = await client.$queryRaw<
      Entry[]
    >`SELECT * FROM neolab.qa_entry WHERE (sort_key,id)>(${key},${id}) AND id<=100000 ORDER BY sort_key,id LIMIT 50`
    const elapsed = now() - start
    verify(rows, id + 1, 1, 50)
    return elapsed
  }
  if (type === 3) {
    const result =
      await client.$executeRaw`INSERT INTO neolab.qa_entry(batch_id,marker,sort_key) VALUES(101,${'write-' + seq},${seq})`
    const elapsed = now() - start
    assert.equal(result, 1)
    return elapsed
  }
  const parent = 102 + seq
  const result = await client.$transaction(async (tx) => {
    await tx.$executeRaw`INSERT INTO neolab.qa_batch(id) VALUES(${parent})`
    return tx.$executeRaw`INSERT INTO neolab.qa_entry(batch_id,marker,sort_key) VALUES(${parent},${'tx-' + seq},${seq})`
  })
  const elapsed = now() - start
  assert.equal(result, 1)
  return elapsed
}

const schedule = [1, 10].flatMap((users) => [1, 2, 3].map((round) => ({ users, round })))

test.each(schedule)(
  'M1/M2 $users 并发第 $round 轮',
  async ({ users, round }) => {
    const file = 'load-' + users + '-' + round
    await db.closeDatabase()
    server.seed(100000)
    server.psql('INSERT INTO neolab.qa_batch VALUES(101)')
    const plans = server.psql(`
    EXPLAIN SELECT * FROM neolab.qa_entry WHERE id=50000;
    EXPLAIN SELECT * FROM neolab.qa_entry WHERE batch_id=73 ORDER BY id LIMIT 20;
    EXPLAIN SELECT * FROM neolab.qa_entry WHERE (sort_key,id)>(7142,50000) AND id<=100000 ORDER BY sort_key,id LIMIT 50;`)
    writeFileSync(join(output, file + '-plans.txt'), plans + '\n')
    expect(plans).not.toContain('Seq Scan')
    const deadlocks = () =>
      Number(server.psql('SELECT deadlocks FROM pg_stat_database WHERE datname=current_database()'))
    const initial = deadlocks()
    db.getDatabase()
    const pool = globalThis.neolabDatabase!.pool
    const spans = observe(pool)
    const writes = new Map<number, number>()
    const samples: [number, string, number, string][] = []
    let seq = 0
    const load = async (start: number, seconds: number, measure: boolean) => {
      const until = start + seconds * 1e6
      await Promise.all(
        Array.from({ length: users }, async (_, worker) => {
          for (let i = 0; now() < until; i++) {
            const n = ++seq
            const type = (i + worker) % operations.length
            const begin = now()
            try {
              const us = await operation(type, n)
              if (type >= 3) writes.set(n, type === 3 ? 101 : 102 + n)
              if (measure) samples.push([begin - start, operations[type], us, 'ok'])
            } catch (error) {
              if (!measure) throw error
              samples.push([
                begin - start,
                operations[type],
                now() - begin,
                error instanceof Error ? error.name : 'error',
              ])
            }
            await delay(50)
          }
        }),
      )
    }
    console.log(file, '预热', new Date().toISOString())
    await load(now(), 60, false)
    spans.length = 0
    const start = now()
    console.log(file, '采样', new Date().toISOString())
    const [, usage] = await Promise.all([
      load(start, 300, true),
      users === 10 ? resources(file, start, 60) : null,
    ])
    const stopped = now()
    const events = spans.map(([request, granted, end, queued]) => [
      request - start,
      granted - start,
      end - start,
      queued,
    ])
    writeFileSync(
      join(output, file + '-operations.csv.gz'),
      gzipSync('start_us,operation,elapsed_us,status\n' + samples.join('\n') + '\n'),
    )
    writeFileSync(
      join(output, file + '-pool.csv.gz'),
      gzipSync('request_us,granted_us,released_us,queued\n' + events.join('\n') + '\n'),
    )
    const metrics = operations.map((op) => {
      const values = samples.filter((s) => s[1] === op && s[3] === 'ok').map((s) => s[2] / 1000)
      return {
        op,
        count: values.length,
        p50: p(values, 0.5),
        p95: p(values, 0.95),
        p99: p(values, 0.99),
      }
    })
    const errors = samples.filter((s) => s[3] !== 'ok')
    const slow = samples.filter((s) => s[2] >= 200000)
    const waits = events.map(([request, granted]) => (granted - request) / 1000)
    const held = events.reduce(
      (total, [, grant, release]) => total + Math.min(300e6, release) - Math.max(grant, 0),
      0,
    )
    const wait95 = p(waits, 0.95)
    const utilization = (100 * held) / (300e6 * pool.options.max)
    const committed = await server.query(
      'SELECT batch_id,marker,sort_key FROM neolab.qa_entry WHERE batch_id>=101',
    )
    const mismatches = committed.filter(({ batch_id, marker, sort_key }) => {
      const simple = batch_id === 101
      return (
        writes.get(sort_key) !== batch_id ||
        marker !== (simple ? 'write-' : 'tx-') + sort_key ||
        !writes.delete(sort_key)
      )
    })
    if (users === 10) await waitUntil(stopped + 60e6)
    const borrowed = pool.totalCount - pool.idleCount
    const waiting = pool.waitingCount
    const idleTransactions = Number(
      server.psql(
        "SELECT count(*) FROM pg_stat_activity WHERE datname=current_database() AND state LIKE 'idle in transaction%'",
      ),
    )
    const deadlockCount = deadlocks() - initial
    save(file, {
      users,
      round,
      metrics,
      errors: errors.length,
      slow,
      throughput: samples.length / 300,
      borrows: spans.length,
      wait95,
      utilization,
      usage,
      borrowed,
      waiting,
      idleTransactions,
      deadlockCount,
      missingWrites: writes.size,
      incorrectWrites: mismatches.length,
    })
    expect(errors).toHaveLength(0)
    expect(writes.size + mismatches.length).toBe(0)
    expect(events.length).toBe(samples.length)
    expect(events.every(([request, grant, end]) => request <= grant && grant <= end)).toBe(true)
    expect(borrowed + waiting + idleTransactions + deadlockCount).toBe(0)
    for (const [i, metric] of metrics.entries()) {
      expect(metric.count).toBeGreaterThanOrEqual(500)
      expect(metric.p95).toBeLessThanOrEqual(budgets[i])
    }
    if (usage) {
      expect(usage.ram95).toBeLessThanOrEqual(300)
      expect(utilization).toBeLessThanOrEqual(70)
      expect(wait95).toBeLessThanOrEqual(20)
    }
  },
  900000,
)

test('M3 预热后独立统计一千次索引读取', async () => {
  await db.closeDatabase()
  server.seed(100000)
  const plan = server.psql(
    'EXPLAIN SELECT * FROM neolab.qa_entry WHERE batch_id=73 ORDER BY id LIMIT 20',
  )
  expect(plan).toMatch(/Index (Only )?Scan/)
  const client = db.getDatabase()
  const counters = async () => {
    await client.$queryRaw`SELECT pg_stat_force_next_flush()::text`
    return (
      await server.query(`SELECT blks_hit::int AS hits, blks_read::int AS reads, stats_reset
      FROM pg_stat_database WHERE datname=current_database()`)
    )[0]
  }
  const until = now() + 60e6
  for (let n = 1; now() < until; n++) {
    await operation(1, n)
    await delay(50)
  }
  const before = await counters()
  for (let n = 1; n <= 1000; n++) await operation(1, n)
  const after = await counters()
  const hits = after.hits - before.hits
  const reads = after.reads - before.reads
  expect(after.stats_reset).toEqual(before.stats_reset)
  expect(hits + reads).toBeGreaterThan(0)
  save('buffers', { plan, before, after, hits, reads, hitRate: (100 * hits) / (hits + reads) })
}, 180000)
