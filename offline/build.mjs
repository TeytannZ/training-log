// Writes sw.js into a built website: the helper from sw.js in this folder, with the list of files it must keep.
import { createHash } from 'node:crypto'
import { readdir, readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'

const digest = (/** @type {string | Buffer} */ x) => createHash('sha256').update(x).digest('hex')
/** @param {string} dir @param {Record<string, string>} news what is new in this version, in each language */
export const writeHelper = async (dir, news) => {
  const all = await readdir(dir, { recursive: true, withFileTypes: true })
  const names = all.filter((f) => f.isFile()).map((f) => join(f.parentPath, f.name).slice(dir.replace(/\/$/, '').length + 1)).filter((n) => n !== 'sw.js').toSorted()
  const files = Object.fromEntries(await Promise.all(names.map(async (n) => [n, digest(await readFile(join(dir, n)))])))
  const helper = await readFile(new URL('sw.js', import.meta.url), 'utf8')
  const facts = { name: `training-log-app-${digest(JSON.stringify([files, news])).slice(0, 12)}`, files, news }
  await writeFile(join(dir, 'sw.js'), helper.replace('__FACTS__', () => JSON.stringify(facts)))
}
