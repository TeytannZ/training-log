// Safari's engine for Linux sometimes crashes by itself, inside its own libraries, when the connection breaks while it looks for a new version.
// It then forgets every helper and kept file, and no test can go on. Only that is worth a second try, and only the computer's own log proves it.
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import type { TestInfo } from '@playwright/test'

export const TRIES = process.env.ENGINE === 'webkit' ? 2 : 0
const crashes = (): number => {
  if (!TRIES) return 0
  try { return execFileSync('sudo', ['-n', 'dmesg'], { encoding: 'utf8', maxBuffer: 64e6, stdio: ['ignore', 'pipe', 'ignore'] }).match(/WPENetworkProce\S*\[\d+\]/g)?.length ?? 0 } catch { return 0 }
}
/** Around every test. Any other failure stays a failure, even if it would pass the second time */
export const onlyAfterACrash = async (give: () => Promise<void>, info: TestInfo): Promise<void> => {
  const proof = join(info.project.outputDir, `engine-crashed-${info.testId}`)
  if (info.retry && !existsSync(proof)) throw new Error('It failed without a crash of the engine, so it gets no second try')
  rmSync(proof, { force: true })
  const before = crashes()
  await give()
  if (info.status === info.expectedStatus || crashes() === before) return
  mkdirSync(info.project.outputDir, { recursive: true })
  writeFileSync(proof, '')
  console.log(`The engine itself crashed during: ${info.title}`)
}
