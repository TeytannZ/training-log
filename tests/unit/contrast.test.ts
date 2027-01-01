import { readFileSync } from 'node:fs'
import { describe, expect, test } from 'vitest'
import { COLOURS } from '../../src/platform/colour-names.ts'
import { STAGE } from '../../src/stage/colours.ts'

const css = ['base', 'themes'].map((x) => readFileSync(new URL(`../../src/ui/styles/${x}.css`, import.meta.url), 'utf8')).join('\n')
const read = (start: string): Record<string, string> => {
  const at = css.indexOf(`${start} {`)
  expect(at, start).toBeGreaterThan(-1)
  return Object.fromEntries([...css.slice(at, css.indexOf('}', at)).matchAll(/--([\w-]+): (#[0-9a-f]{6})/g)].map((m) => [m[1]!, m[2]!]))
}
const grounds = read(":root, [data-theme='light']")
const night = read("\n[data-theme='dark']")
const own = (c: string): Record<string, string> => read(c === COLOURS[0] ? `:root, [data-colours='${c}']` : `[data-colours='${c}']`)
const light = (c: string): Record<string, string> => ({ ...grounds, ...own(c) })
const dark = (c: string): Record<string, string> => ({ ...light(c), ...night, ...read(`[data-colours='${c}'][data-theme='dark']`) })

const channel = (v: number): number => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const shine = (hex: string): number => [0.2126, 0.7152, 0.0722].reduce((sum, k, i) => sum + k * channel(parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255), 0)
const contrast = (a: string, b: string): number => { const [x, y] = [shine(a), shine(b)].toSorted((p, q) => q - p) as [number, number]; return (x + 0.05) / (y + 0.05) }

/** Text colour on the colours it stands on. 4.5 to 1 is the usual rule for text (WCAG AA) */
const TEXT: [string, string[]][] = [
  ['ink', ['bg', 'pan']], ['soft', ['bg', 'pan']], ['accent', ['bg', 'pan']], ['on-accent', ['accent']], ['on-go', ['go']], ['on-warm', ['warm']],
  ['good', ['bg', 'pan', 'good-bg']], ['care', ['bg', 'pan', 'care-bg']], ['on-stage', ['stage', 'stage-lit', 'stage-warm']], ['on-stage-soft', ['stage', 'stage-warm']],
  ['on-chip', ['chip']], ['on-tint', ['tint', 'lit']],
]
describe.each(COLOURS.flatMap((c) => [[c, 'light', light(c)], [c, 'dark', dark(c)]] as const))('%s, %s', (name, _, c) => {
  test.each(TEXT)('%s can be read', (text, on) => {
    for (const x of on) expect(contrast(c[text]!, c[x]!), `${text} on ${x}`).toBeGreaterThanOrEqual(4.5)
  })
  // 3 to 1 is the usual rule for signs and bars
  test('marks are visible', () => {
    for (const [a, b] of [['ring', 'bg'], ['go', 'stage'], ['tint', 'stage'], ['lit', 'stage'], ['works', 'stage']] as const) expect(contrast(c[a]!, c[b]!), `${a} on ${b}`).toBeGreaterThanOrEqual(3)
  })
  test('the marks in the 3D pictures have the colour of the page', () => expect(STAGE[name].lit).toBe(c.lit))
  test('equipment stands out from the stage', () => {
    const hex = (x: readonly number[]): string => `#${x.map((v) => Math.round(v * 255).toString(16).padStart(2, '0')).join('')}`
    for (const part of [0, 3, 4, 6]) expect(contrast(hex(STAGE[name].exercise[part]!), c.stage!), String(part)).toBeGreaterThanOrEqual(3)
  })
})
test('every look names the same colours itself, and shares the calm grounds', () => {
  const all = Object.keys(own(COLOURS[0]))
  for (const c of COLOURS) { expect(Object.keys(own(c)), c).toEqual(all); expect(Object.keys(read(`[data-colours='${c}'][data-theme='dark']`))).toEqual(['accent']) }
  expect(Object.keys(night).filter((x) => !(x in grounds))).toEqual([])
})

/** Where a colour stands on the circle of colours, and how strong it is */
const circle = (hex: string): { at: number; strong: number } => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as [number, number, number]
  const [most, least] = [Math.max(r, g, b), Math.min(r, g, b)]
  const far = most - least
  const at = far === 0 ? 0 : most === r ? ((g - b) / far + 6) % 6 : most === g ? (b - r) / far + 2 : (r - g) / far + 4
  return { at: at * 60, strong: far }
}
const apart = (a: string, b: string): number => { const d = Math.abs(circle(a).at - circle(b).at); return Math.min(d, 360 - d) }
// One colour in many shades was too much for the owner
test('no look is one colour in many shades', () => {
  for (const c of COLOURS) {
    const x = light(c)
    if (circle(x.stage!).strong > 0.05) expect(apart(x.stage!, x.go!), `${c}: button and stage`).toBeGreaterThanOrEqual(40)
    expect(apart(x.accent!, x.go!), `${c}: button and what is chosen`).toBeGreaterThanOrEqual(40)
  }
  for (const x of ['bg', 'pan', 'ink', 'soft', 'line', 'ring']) for (const set of [grounds, night]) expect(circle(set[x]!).strong, x).toBeLessThanOrEqual(0.05)
})
