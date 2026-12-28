import { existsSync } from 'node:fs'
import { defineConfig } from 'prisma/config'
import { z } from 'zod'

function migrationSource() {
  if (!process.argv.includes('migrate')) return
  if (process.env.MIGRATION_DATABASE_URL === undefined && existsSync('.env.migrate.local')) {
    process.loadEnvFile('.env.migrate.local')
  }
  const result = z
    .url()
    .regex(
      /^postgresql:\/\/neolab_migrate:(?:[\w.~-]|%[\da-fA-F]{2})+@127\.0\.0\.1:\d+\/[a-z0-9_]+\?schema=neolab$/,
    )
    .safeParse(process.env.MIGRATION_DATABASE_URL)
  if (!result.success) {
    throw new Error('MIGRATION_DATABASE_URL 必填，须使用本机的迁移身份和 neolab 模式。')
  }
  return { url: result.data }
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: migrationSource(),
})
