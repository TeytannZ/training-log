import { afterEach, describe, expect, test, vi } from 'vitest'
import { EXERCISES } from '../../src/content/exercises'
import { find } from '../../src/domain/search'
import { arabicDigits, withArabicDigits } from '../../src/i18n/digits'
import { ar } from '../../src/i18n/ar/app'
import { en } from '../../src/i18n/en/app'
import { ago, during, gained, reps, repsWord, sets, setsDone, soon, weight } from '../../src/i18n/en/numbers'

type Leaf = [path: string, value: unknown]
const leaves = (x: unknown, path = ''): Leaf[] =>
  x && typeof x === 'object' ? Object.entries(x).flatMap(([k, v]) => leaves(v, `${path}.${k}`)) : [[path, x]]
const EN = leaves(en)
const AR = leaves(ar)
/** Written in the other language on purpose, or only used by people who read Arabic */
const FOREIGN = new Set(['.account.twoLanguages'])
const OPTIONAL = /\.(also|sign|eachHand|eachLeg|help)$/

describe('English has everything the Arabic has', () => {
  const paths = (all: Leaf[]): string[] => all.map(([p]) => p).filter((p) => !OPTIONAL.test(p)).toSorted()
  test('the same words exist in both', () => expect(paths(EN)).toEqual(paths(AR)))
  test('no Arabic letter is left in it, and no text is empty where the Arabic has one', () => {
    const arabic = new Map(AR)
    for (const [path, x] of EN) {
      if (typeof x !== 'string' || FOREIGN.has(path)) continue
      expect(x, path).not.toMatch(/[\u0600-\u06FF]/)
      expect(x === '', path).toBe(arabic.get(path) === '')
      expect(x, path).not.toMatch(/ {2}|^ | $|[؟،—]/)
    }
  })
  test('warnings and signs of the exercises are the same', () => {
    for (const id of Object.keys(EXERCISES)) {
      const [a, e] = [ar.exercise(id), en.exercise(id)]
      expect([e.sign, e.eachHand, e.eachLeg, !!e.help], id).toEqual([a.sign, a.eachHand, a.eachLeg, !!a.help])
    }
  })
  test('the Learn answers keep every number', () => {
    // Small ones are often written as words, and a year or a percent never is
    const numbers = (x: unknown): string[] => (JSON.stringify(x).match(/\d[\d.,]*\d/g) ?? []).toSorted()
    for (const [id, q] of Object.entries(ar.learn.questions)) expect(numbers(en.learn.questions[id]), id).toEqual(numbers(q))
    expect(numbers([en.setup.whyOne, en.setup.whyMany, en.today.onceText, en.warmup])).toEqual(numbers([ar.setup.whyOne, ar.setup.whyMany, ar.today.onceText, ar.warmup]))
  })
  test('two exercises never have the same name', () => {
    const names = Object.keys(EXERCISES).map((id) => en.exercise(id).name)
    expect(new Set(names).size).toBe(names.length)
  })
  test('they are found the way people type them', () => {
    const texts = Object.fromEntries(Object.keys(EXERCISES).map((id) => [id, Object.values(en.exercise(id)).join(' ')]))
    expect(find('bench PRESS', texts)).toContain('benchPress')
    expect(find('biceps', texts).toSorted()).toEqual(['cableCurl', 'dumbbellCurl'])
    expect(find('lunge', texts)).toEqual(['splitSquat'])
  })
})
describe('English numbers', () => {
  test('one and more', () => {
    expect([1, 2, 0].map(reps)).toEqual(['1 rep', '2 reps', '0 reps'])
    expect([1, 3].map(sets)).toEqual(['1 set', '3 sets'])
    expect([repsWord(1, 'weight'), repsWord(30, 'timed'), gained(1, 'timed')]).toEqual(['rep', 'seconds', '1 second'])
  })
  test('days', () => {
    expect([0, 1, 5, 15, 25, 40, 90].map(ago)).toEqual(['today', 'yesterday', '5 days ago', '2 weeks ago', '3 weeks ago', 'about a month ago', 'at least 2 months ago'])
    expect([0, 1, 2].map(soon)).toEqual(['today', 'tomorrow', 'in 2 days'])
    expect([1, 7, 37, 61, 365].map(during)).toEqual(['1 day', '1 week', '5 weeks', '2 months', 'a year'])
  })
  test('sets in one line', () => {
    const s = (w: number, c: number) => ({ weight: w * 1000, count: c, at: 0 })
    expect(setsDone([s(20, 10), s(25, 8)], 'weight')).toBe('2 sets, 10 then 8, 25 kg')
    expect(setsDone([s(0, 12)], 'body')).toBe('1 set, 12 reps')
    expect(weight(22_500)).toBe('22.5')
  })
})
describe('the digits ٠١٢٣', () => {
  test('with their own point, comma and percent', () => expect(arabicDigits('14,690 و 22.5 و 50% و 2:30')).toBe('١٤٬٦٩٠ و ٢٢٫٥ و ٥٠٪ و ٢:٣٠'))
  test('a full stop after a number stays a full stop', () => expect(arabicDigits('ابدأ بـ 3. ثم 4، 5')).toBe('ابدأ بـ ٣. ثم ٤، ٥'))
  test('in every word, also inside what functions answer', () => {
    const t = withArabicDigits(ar)
    for (const [path, x] of leaves(t)) if (typeof x === 'string') expect(x, path).not.toMatch(/\d/)
    expect(t.num.kilos(22_500)).toBe('٢٢٫٥ كيلو')
    expect(t.num.date('2026-12-23').day).toBe(23)
    expect(t.today.facts({ mode: 'late', name: 'دفع', last: null, gap: 12, next: '', inDays: 0, minutes: 45, careful: false }).say).toContain('١٢')
    expect(t.lesson.sources('x')).toHaveLength(3)
  })
})
describe('the words follow what this phone chose', () => {
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules() })
  const words = async (kept: object) => {
    vi.resetModules()
    vi.stubGlobal('localStorage', { getItem: () => JSON.stringify(kept) })
    return (await import('../../src/i18n')).t
  }
  test('Arabic with pounds', async () => {
    const t = await words({ unit: 'lb' })
    expect([t.dir, t.num.kilos(61_235), t.kgEach, t.backup.head[4]]).toEqual(['rtl', '135 باوند', 'باوند لكل يد', 'باوند'])
  })
  test('English with pounds, and always with 123', async () => {
    const t = await words({ language: 'en', unit: 'lb', digits: '١٢٣' })
    expect([t.dir, t.num.kilos(61_235), t.kgEach]).toEqual(['ltr', '135 lb', 'lb per hand'])
  })
})
