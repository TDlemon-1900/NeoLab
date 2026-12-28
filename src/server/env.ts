import 'server-only'
import { z } from 'zod'

const origin = z
  .url()
  .regex(/^https?:\/\/[^/?#@\\\s]+\/?$/i)
  .safeParse(process.env.APP_ORIGIN)

if (!origin.success) {
  throw new Error('APP_ORIGIN 必填，须为仅含协议、主机和可选端口的 HTTP 或 HTTPS 地址。')
}

export const appOrigin = new URL(origin.data)
export const dashboardPreview =
  process.env.NEOLAB_DASHBOARD_PREVIEW === '1' &&
  ['127.0.0.1', 'localhost', '[::1]'].includes(appOrigin.hostname)

const database = z
  .url()
  .regex(/^postgresql:\/\/neolab_app:(?:[\w.~-]|%[\da-fA-F]{2})+@127\.0\.0\.1:\d+\/[a-z0-9_]+$/)
  .optional()
  .safeParse(process.env.DATABASE_URL || undefined)

if (!database.success) {
  throw new Error('DATABASE_URL 格式错误，须使用本机的应用身份。')
}

export function getDatabaseUrl() {
  if (!database.data) throw new Error('DATABASE_URL 未配置。')
  return database.data
}
