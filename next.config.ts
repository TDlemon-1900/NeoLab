import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
  typescript: { tsconfigPath: 'tsconfig.web.json' },
  agentRules: false,
  experimental: { agentUpgrade: false },
}

export default nextConfig
