import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import news from './news.json' with { type: 'json' }
import { writeHelper } from './offline/build.mjs'

/** The list of files for opening without internet is made after everything is built */
const offline = (): Plugin => {
  let dir = 'dist'
  return { name: 'offline', apply: 'build', configResolved: (c) => { dir = c.build.outDir }, closeBundle: { order: 'post', sequential: true, handler: () => writeHelper(dir, news) } }
}

// Relative addresses, so the same build works on GitHub Pages and inside the Android app
export default defineConfig({
  base: './',
  plugins: [react(), offline()],
  build: { target: ['chrome111', 'safari16.4', 'firefox121'], assetsInlineLimit: 0 },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
})
