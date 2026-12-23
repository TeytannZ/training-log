import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'

const css = readFileSync(new URL('../../src/ui/styles/base.css', import.meta.url), 'utf8')
const read = (block: string): Record<string, string> => Object.fromEntries([...block.matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1]!, m[2]!]))
const blockAfter = (start: string): string => css.slice(css.indexOf(start), css.indexOf('}', css.indexOf(start)))
const light = read(blockAfter(':root {'))
const dark = { ...light, ...read(blockAfter(":root[data-theme='dark'] {")) }

const channel = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const shine = (hex: string): number => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => sum + k * channel(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255), 0)
const contrast = (a: string, b: string): number => { const [x, y] = [shine(a), shine(b)].toSorted((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05) }

/** Text colour on the colours it stands on. 4.5 to 1 is the usual rule for text (WCAG AA) */
const TEXT: [string, string[]][] = [
  ['ink', ['bg', 'pan']], ['soft', ['bg', 'pan']], ['accent', ['bg']], ['on-accent', ['accent']], ['on-go', ['go']], ['on-warm', ['warm']],
  ['good', ['bg', 'pan', 'good-bg']], ['care', ['bg', 'care-bg']], ['on-stage', ['stage', 'stage-lit']], ['on-stage-soft', ['stage']],
]
describe.each([['light', light], ['dark', dark]])('%s', (_, c) => {
  test.each(TEXT)('%s can be read', (text, on) => {
    for (const x of on) expect(contrast(c[text]!, c[x]!), `${text} on ${x}`).toBeGreaterThanOrEqual(4.5)
  })
  test('empty set marks are visible', () => expect(contrast(c.ring!, c.bg!)).toBeGreaterThanOrEqual(3))
})
test('dark looks the same when the phone asks for it and when the person chooses it', () => {
  expect(read(blockAfter(":root:not([data-theme='light'])"))).toEqual(read(blockAfter(":root[data-theme='dark'] {")))
})
