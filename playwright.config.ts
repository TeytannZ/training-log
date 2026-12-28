import { defineConfig } from '@playwright/test'

// Runs against the built app, without its server (signing in is tested in tests/server). Sizes are the smallest and a usual phone
const launchOptions = { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }
/** ENGINE=webkit (Safari's) or firefox: the same journeys in the engines of other browsers, on one screen size. Firefox has no 3D without a window, so it gets one */
const engine = process.env.ENGINE as 'webkit' | 'firefox' | undefined
const small = { viewport: { width: 360, height: 660 }, colorScheme: 'dark' as const, hasTouch: true }
export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  timeout: 45_000,
  reporter: 'line',
  use: { baseURL: 'http://localhost:4173', locale: 'ar', timezoneId: 'Africa/Cairo', trace: 'off', serviceWorkers: 'block', actionTimeout: 10_000, ...(engine ? { browserName: engine, headless: engine !== 'firefox' } : { launchOptions }) },
  projects: engine ? [{ name: engine, use: small }] : [
    { name: 'small-dark', use: small },
    { name: 'usual-light', use: { viewport: { width: 390, height: 800 }, colorScheme: 'light', hasTouch: true } },
  ],
  webServer: { command: 'npx vite preview --outDir dist-alone --port 4173 --strictPort', url: 'http://localhost:4173', reuseExistingServer: !process.env.CI },
})
