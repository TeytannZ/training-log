// Puts a built app next to what an installed one reads about it: node android/facts.mjs <Gradle's folder> <empty folder>
// The other side is Updates.java.
import { createHash } from 'node:crypto'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const [from, to] = process.argv.slice(2)
const { versionCode, outputFile } = JSON.parse(readFileSync(join(from, 'output-metadata.json'), 'utf8')).elements[0]
const app = readFileSync(join(from, outputFile))
const news = JSON.parse(readFileSync(fileURLToPath(new URL('../news.json', import.meta.url)), 'utf8'))
mkdirSync(to, { recursive: true })
copyFileSync(join(from, outputFile), join(to, 'training-log.apk'))
writeFileSync(join(to, 'update.json'), JSON.stringify({ code: versionCode, bytes: app.length, sha256: createHash('sha256').update(app).digest('hex'), news }))
