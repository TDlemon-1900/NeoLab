import 'server-only'
import { hash } from 'node:crypto'
import { PrismaPg } from '@prisma/adapter-pg'
import { Pool } from 'pg'
import { PrismaClient } from '../generated/prisma/client'
import { getDatabaseUrl } from './env'

declare global {
  var neolabDatabase: { client: PrismaClient; pool: Pool } | undefined
}

export function getDatabase() {
  if (globalThis.neolabDatabase) return globalThis.neolabDatabase.client

  const pool = new Pool({
    connectionString: getDatabaseUrl(),
    application_name: 'neolab-web',
    max: 10,
    connectionTimeoutMillis: 2_000,
    idleTimeoutMillis: 10_000,
    statement_timeout: 2_500,
    query_timeout: 2_800,
    allowExitOnIdle: true,
  })
  const adapter = new PrismaPg(pool, {
    schema: 'neolab',
    statementNameGenerator: ({ sql }) => hash('sha256', sql, 'base64url'),
    onPoolError: () => console.warn('数据库空闲连接已中断。'),
  })
  const client = new PrismaClient({ adapter, errorFormat: 'minimal' })
  globalThis.neolabDatabase = { client, pool }
  process.once('beforeExit', closeDatabase)
  return client
}

export async function closeDatabase() {
  const current = globalThis.neolabDatabase
  if (!current) return
  globalThis.neolabDatabase = undefined
  process.off('beforeExit', closeDatabase)
  try {
    await current.client.$disconnect()
  } finally {
    await current.pool.end()
  }
}
