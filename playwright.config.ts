import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests/landing',
  testMatch: '**/*.e2e.ts',
  use: {
    baseURL: 'http://127.0.0.1:3000',
    channel: 'chrome',
    locale: 'zh-CN',
    screenshot: 'only-on-failure',
  },
})
