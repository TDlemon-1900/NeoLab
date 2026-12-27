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
