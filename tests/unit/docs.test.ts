// The guide for the owner names files. A file that moved would send them to the wrong place.
import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from 'vitest'

/** Not there yet, or only in the old app */
const ELSEWHERE = ['android/key.sha256', 'src/App.jsx']
test.each(['CLAUDE.md', 'README.md', 'docs/MAINTENANCE.md', 'docs/STATUS.md'])('every file named in %s is there', (doc) => {
  const named = [...readFileSync(doc, 'utf8').matchAll(/`((?:\.github|android|docs|firebase|icon|offline|src|tests)\/[\w./-]+)`/g)].map((x) => x[1]!)
  expect(named.filter((x) => !ELSEWHERE.includes(x) && !existsSync(x))).toEqual([])
})
