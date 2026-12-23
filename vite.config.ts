import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

// Relative addresses, so the same build works on GitHub Pages and inside the Android app
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { target: ['chrome111', 'safari16.4', 'firefox121'], assetsInlineLimit: 0 },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
})
