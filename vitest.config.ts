import { defineConfig } from 'vitest/config'

export default defineConfig({
  ssr: {
    resolve: {
      conditions: ['react-server', 'node', 'module'],
      externalConditions: ['react-server', 'node'],
    },
  },
  test: {
    fileParallelism: false,
    hookTimeout: 60_000,
  },
})
