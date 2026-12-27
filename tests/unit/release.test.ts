// The two tools behind an Android release, run for real in an empty folder.
import { execFileSync, spawnSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterAll, beforeAll, expect, test } from 'vitest'

let home: string
beforeAll(() => { home = mkdtempSync(join(tmpdir(), 'release-')) })
afterAll(() => rmSync(home, { recursive: true }))
const key = (folder: string) => spawnSync('bash', ['android/key.sh', folder], { encoding: 'utf8' })

// Making a long key takes a different time each time, longer on a busy computer
test('the signing key: made once, never replaced, and only its public fingerprints are printed', () => {
  const folder = join(home, 'keys')
  const one = key(folder)
  expect(one.status, one.stderr).toBe(0)
  const file = join(folder, 'training-log.p12')
  const [password, coded] = readFileSync(join(folder, 'for-github.txt'), 'utf8').split('\n') as [string, string]
  expect(password.length).toBeGreaterThanOrEqual(32)
  expect(Buffer.from(coded, 'base64').equals(readFileSync(file))).toBe(true)
  expect(one.stdout).not.toContain(password)
  expect(one.stdout).not.toContain(coded.slice(0, 40))
  // Nobody else on the computer can read it
  for (const x of [folder, file, join(folder, 'for-github.txt')]) expect(statSync(x).mode & 0o077, x).toBe(0)
  const [, sha1, sha256] = one.stdout.match(/^([0-9A-F]{40}) ([0-9A-F]{64})$/m) ?? []
  const certificate = execFileSync('openssl', ['pkcs12', '-in', file, '-passin', `pass:${password}`, '-nokeys', '-clcerts'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const raw = Buffer.from(certificate.split('-----BEGIN CERTIFICATE-----')[1]!.split('-----END')[0]!, 'base64')
  expect([sha1, sha256]).toEqual(['sha1', 'sha256'].map((x) => createHash(x).update(raw).digest('hex').toUpperCase()))
  const before = readFileSync(file)
  const two = key(folder)
  expect(two.status).toBe(1)
  expect(two.stdout).toContain('RESULT: NOT DONE')
  expect(readFileSync(file).equals(before)).toBe(true)
}, 40_000)
test('what an installed app reads about a new version', () => {
  const [from, to] = [join(home, 'built'), join(home, 'out')]
  mkdirSync(from)
  writeFileSync(join(from, 'app-release.apk'), 'made-up app')
  writeFileSync(join(from, 'output-metadata.json'), JSON.stringify({ elements: [{ versionCode: 20301, outputFile: 'app-release.apk' }] }))
  execFileSync('node', ['android/facts.mjs', from, to])
  expect(readFileSync(join(to, 'training-log.apk'), 'utf8')).toBe('made-up app')
  expect(JSON.parse(readFileSync(join(to, 'update.json'), 'utf8'))).toEqual({
    code: 20301, bytes: 11, sha256: createHash('sha256').update('made-up app').digest('hex'), news: JSON.parse(readFileSync('news.json', 'utf8')),
  })
  expect(existsSync(join(to, 'output-metadata.json'))).toBe(false)
})
