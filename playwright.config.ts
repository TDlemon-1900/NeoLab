import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: process.env.NEOLAB_DASHBOARD_PREVIEW === '0' ? '**/preview.closed.ts' : '**/*.e2e.ts',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    channel: 'chrome',
    locale: 'zh-CN',
    screenshot: 'only-on-failure',
  },
})
