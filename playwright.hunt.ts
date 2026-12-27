import { defineConfig } from '@playwright/test'

// Runs against the built app, without its server (signing in is tested in tests/server). Sizes are the smallest and a usual phone
const launchOptions = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }
export default defineConfig({
  testDir: 'tests/hunt',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 45_000,
  reporter: 'line',
  use: { baseURL: 'http://localhost:4173', locale: 'ar', timezoneId: 'Africa/Cairo', trace: 'off', serviceWorkers: 'block', actionTimeout: 10_000, launchOptions },
  projects: [
    { name: 'small-dark', use: { viewport: { width: 360, height: 660 }, colorScheme: 'dark', hasTouch: true } },
    { name: 'usual-light', use: { viewport: { width: 390, height: 800 }, colorScheme: 'light', hasTouch: true } },
  ],
  webServer: { command: 'npx vite preview --outDir dist-alone --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
})
