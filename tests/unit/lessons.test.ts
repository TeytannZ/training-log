// The picture and the words of a lesson must agree. Every sentence is measured on the stand itself. DESIGN, section 7.
import { describe, expect, test } from 'vitest'
import { EXERCISES } from '../../src/content/exercises'
import { FEEL, MISTAKES, SAY } from '../../src/i18n/ar/lessons'
import { solve } from '../../src/stage/bones.js'
import { cardsOf, lengthOf } from '../../src/stage/lessons/cards'
import { LESSONS, type LessonId } from '../../src/stage/lessons'
import { at } from '../../src/stage/lessons/play'
import { len, su } from '../../src/stage/math.js'
import { MOVES } from '../../src/stage/moves/index.js'
import { mix } from '../../src/stage/reach.js'
import { MEASURES } from './measures'
import { ruler, type Pose } from './measures/ruler'

const ids = Object.keys(EXERCISES) as LessonId[]
describe.each(ids)('%s', (id) => {
  const m = MOVES[id] as Pose
  const steps = LESSONS[id]
  const r = ruler(id)

  test('has a lesson with words, positions and cameras that exist', () => {
    expect(steps.length).toBeGreaterThanOrEqual(3)
    expect(FEEL[id]).toBeTruthy()
    for (const s of steps) {
      expect(SAY[s.say], s.say).toBeTruthy()
      for (const [pose] of s.play) expect(m[pose], `${s.say}: ${pose}`).toBeTruthy()
      if (s.cam) expect(m.cams[s.cam], `${s.say}: ${s.cam}`).toBeTruthy()
    }
    for (const e of m.er) { expect(MISTAKES[e.k as keyof typeof MISTAKES], e.k).toBeTruthy(); if (typeof e.cam === 'string') expect(m.cams[e.cam], e.k).toBeTruthy() }
  })
  test('does what every sentence says', () => {
    for (const s of steps) {
      if (s.kind === 'breathe') { expect(new Set(s.play.slice(1).map((b) => b[3])), 'breathes in and out').toEqual(new Set(['in', 'out'])); continue }
      const measure = MEASURES[id]?.[s.say]
      expect(measure, `nothing measures "${s.say}"`).toBeTruthy()
      for (const [what, value, least, most] of measure!(r)) {
        expect(value, `${s.say}: ${what}`).toBeGreaterThanOrEqual(least)
        expect(value, `${s.say}: ${what}`).toBeLessThanOrEqual(most)
      }
    }
  })
  test('a hand that holds on to something does not slip', () => {
    for (const s of steps) for (let i = 1; i < s.play.length; i++) {
      const [a, b] = [m[s.play[i - 1]![0]], m[s.play[i]![0]]]
      if (a.gc || len(su(a.g, b.g)) > 1e-6) continue
      for (let u = 0; u <= 1; u += 0.1) expect(len(su(mix(a, b, u).g, a.g)), s.say).toBeLessThan(0.001)
    }
  })
  test('no arm is stretched and nothing goes through the floor', () => {
    for (const s of steps) for (let time = 0; time < lengthOf(s) + 0.6; time += 0.1) {
      const p = at(m, s, time).pose as Pose
      const { T } = solve(p) as Pose
      expect(Math.min(...['EL', 'KL', 'footL', 'pelvis', 'chest'].map((j) => T[j][1])), s.say).toBeGreaterThan(0.02)
      if (!p.gc) expect(len(su(T.uaL, T.EL)) + len(su(T.EL, p.g)), s.say).toBeLessThan(0.625)
    }
  })
  test('starts with the right way, and every mistake is followed by its fix from the same side', () => {
    const cards = cardsOf(id, EXERCISES[id]!.safety)
    const kinds = cards.map((c) => c.kind)
    expect(kinds.indexOf('muscles')).toBe(cards.filter((c) => !c.mistakes).length - 1)
    cards.forEach((c, i) => { if (c.kind === 'wrong') expect(cards[i + 1]).toMatchObject({ kind: 'right', mistake: c.mistake, cam: c.cam }) })
    expect(cards.filter((c) => c.kind === 'wrong')).toHaveLength(m.er.length)
    expect(kinds.includes('careful')).toBe(EXERCISES[id]!.safety !== 'alone')
  })
})
test('nothing is measured or written that no lesson says', () => {
  const said = new Set(ids.flatMap((id) => LESSONS[id].map((s) => s.say)))
  expect(Object.keys(SAY).filter((k) => !said.has(k as keyof typeof SAY))).toEqual([])
  for (const id of ids) expect(Object.keys(MEASURES[id] ?? {}).filter((k) => !LESSONS[id].some((s) => s.say === k)), id).toEqual([])
})
