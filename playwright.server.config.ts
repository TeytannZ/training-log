import { defineConfig } from '@playwright/test'
import usual from './playwright.config.ts'

// Signing in, approval and sync, against Google's test server on this computer. Only made-up people. Start it with: npm run e2e:server
export default defineConfig({
  ...usual,
  testDir: 'tests/server',
  // The test server is slow on a small computer
  timeout: 90_000,
  expect: { timeout: 20_000 },
  use: { ...usual.use, baseURL: 'http://localhost:4174' },
  webServer: { command: 'npx vite preview --outDir dist-server --port 4174 --strictPort', url: 'http://localhost:4174', reuseExistingServer: !process.env.CI },
})
