import { IDBFactory, IDBKeyRange } from 'fake-indexeddb'
import { beforeEach, describe, expect, test } from 'vitest'
import { EXERCISES } from '../../src/content/exercises'
import { Phone } from '../../src/data/db'
import { bringBack, keptOf, signedIn, syncOnce, unsent, wipe, type Remote, type Server } from '../../src/data/sync'
import type { Settings } from '../../src/domain/records'
import { ownPlain } from '../../src/domain/own'
import { finishSet } from '../../src/domain/session'
import { judge } from '../../src/domain/sync'
import type { Plan, Workout } from '../../src/domain/types'
import { begin } from './make'

test('who wins', () => {
  expect(judge(5, 5, 5)).toBe('same')
  expect(judge(null, 5, null)).toBe('take')
  expect(judge(5, 9, 5)).toBe('take')
  expect(judge(9, 5, 5)).toBe('same')
  expect(judge(7, 9, 5)).toBe('theirs')
  expect(judge(9, 7, 5)).toBe('mine')
  expect(judge(9, 9, 5)).toBe('take')
  expect(judge(9, 7, null)).toBe('mine')
})

/** A server that keeps everything in memory. Its clock moves by itself, phones' clocks don't matter */
class Fake implements Server {
  docs = new Map<string, Remote>()
  clock = 1000
  down = false
  pulls = 0
  /** Runs just before a write, to let another phone be faster */
  before: (() => Promise<void>) | null = null
  async pull(_: string, after: Remote['at'] | null): Promise<Remote[]> {
    if (this.down) throw new Error('offline')
    this.pulls++
    return structuredClone([...this.docs.values()].filter((d) => !after || d.at.seconds > after.seconds).toSorted((a, b) => a.at.seconds - b.at.seconds))
  }
  async push(_: string, items: { id: string; changed: number; base: number | null; data: string }[]): Promise<string[]> {
    if (this.down) throw new Error('offline')
    const wait = this.before; this.before = null; await wait?.()
    return items.flatMap(({ id, changed, base, data }) => {
      if ((this.docs.get(id)?.changed ?? null) !== base) return []
      this.docs.set(id, { id, v: 1, changed, data, at: { seconds: ++this.clock, nanoseconds: 0 } })
      return [id]
    })
  }
}
const NOW = new Date(2026, 11, 23, 18).getTime()
const plan: Plan = { id: 'p1', template: 'full3', week: ['full', null, 'full', null, 'full', null, null], workouts: [{ key: 'full', items: [{ exercise: 'legPress', sets: 3 }] }], changed: 5 }
const me: Settings = { key: 'me', person: { experience: 1, slow: false, place: 'gym', missing: [], learned: [] }, plan: 'p1', choice: null, firstWeekday: 6, offerLesson: true, changed: 5 }
const workout = (id: string, changed = 10, more: Partial<Workout> = {}): Workout => ({ ...finishSet(begin(['legPress'], NOW), EXERCISES, NOW), id, ended: NOW, rest: null, changed, ...more })
const reps = (w: Workout | undefined): number | undefined => w?.items[0]!.log[0]!.count
const withReps = (w: Workout, count: number, changed: number): Workout => ({ ...w, changed, items: w.items.map((i) => ({ ...i, log: i.log.map((s) => ({ ...s, count })) })) })

let server: Fake
const phone = async (uid = 'ali'): Promise<Phone> => {
  const p = new Phone({ indexedDB: new IDBFactory(), IDBKeyRange })
  await signedIn({ uid, name: 'علي', email: 'a@example.com', status: 'approved' }, p)
  return p
}
const go = (p: Phone, now = NOW) => syncOnce(server, 'ali', now, p)
const fill = (p: Phone) => Promise.all([p.settings.put(me), p.plans.put(plan), p.workouts.bulkPut([workout('a'), workout('b')])])
beforeEach(() => { server = new Fake() })

describe('two phones', () => {
  test('a new phone gets everything, and nothing is sent twice', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one)
    expect(await unsent(one)).toHaveLength(4)
    await go(one)
    expect(await unsent(one)).toHaveLength(0)
    expect((await one.account.get('me'))!.synced).toBe(NOW)
    await go(two)
    expect(await two.workouts.toArray()).toEqual(await one.workouts.toArray())
    expect(await two.plans.toArray()).toEqual([plan])
    expect(await two.settings.get('me')).toEqual(me)
    expect(await unsent(two)).toHaveLength(0)
    const before = server.clock
    await go(one); await go(two)
    expect(server.clock).toBe(before)
  })
  test('workouts of both phones are kept', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one); await go(two)
    await one.workouts.put(workout('c', 20)); await two.workouts.put(workout('d', 21))
    await go(one); await go(two); await go(one)
    for (const p of [one, two]) expect((await p.workouts.toArray()).map((w) => w.id)).toEqual(['a', 'b', 'c', 'd'])
  })
  test('the same workout corrected on both: the later one stays, the earlier one is kept', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one); await go(two)
    await one.workouts.put(withReps(workout('a'), 5, 100)); await two.workouts.put(withReps(workout('a'), 6, 200))
    await go(two); await go(one)
    for (const p of [one, two]) expect(reps(await p.workouts.get('a'))).toBe(6)
    expect((await keptOf(NOW, one)).map((k) => reps(k.value as Workout))).toEqual([5])
    expect(await keptOf(NOW, two)).toEqual([])
  })
  test('and also when the earlier one arrived first', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one); await go(two)
    await one.workouts.put(withReps(workout('a'), 5, 100)); await two.workouts.put(withReps(workout('a'), 6, 200))
    await go(one); await go(two); await go(one)
    for (const p of [one, two]) expect(reps(await p.workouts.get('a'))).toBe(6)
    expect((await keptOf(NOW, two)).map((k) => reps(k.value as Workout))).toEqual([5])
  })
  test('the earlier one can be brought back, and then it is the newest everywhere', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one); await go(two)
    await one.workouts.put(withReps(workout('a'), 5, 100)); await two.workouts.put(withReps(workout('a'), 6, 200))
    await go(two); await go(one)
    await bringBack((await keptOf(NOW, one))[0]!.id, NOW, one)
    await go(one); await go(two)
    for (const p of [one, two]) expect(reps(await p.workouts.get('a'))).toBe(5)
    expect((await keptOf(NOW, one)).map((k) => reps(k.value as Workout))).toEqual([6])
  })
  test('after 30 days it is gone', async () => {
    const one = await phone()
    await fill(one); await go(one)
    await one.workouts.put(withReps(workout('a'), 5, 100))
    server.docs.set('workout_a', { ...server.docs.get('workout_a')!, changed: 200, data: JSON.stringify(withReps(workout('a'), 6, 200)), at: { seconds: 5000, nanoseconds: 0 } })
    await go(one)
    expect(await keptOf(NOW + 29 * 86_400_000, one)).toHaveLength(1)
    expect(await keptOf(NOW + 31 * 86_400_000, one)).toHaveLength(0)
    await go(one, NOW + 31 * 86_400_000)
    expect(await one.kept.count()).toBe(0)
  })
  test('another phone is faster between looking and writing: nothing is overwritten', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one); await go(two)
    await one.workouts.put(withReps(workout('a'), 5, 300)); await two.workouts.put(withReps(workout('a'), 6, 200))
    server.before = () => go(two)
    await go(one)
    expect(reps(await one.workouts.get('a'))).toBe(5)
    expect((await keptOf(NOW, one)).map((k) => reps(k.value as Workout))).toEqual([6])
    await go(two)
    expect(reps(await two.workouts.get('a'))).toBe(5)
  })
  test('a deleted workout is deleted on both and does not come back', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one); await go(two)
    await one.workouts.put(workout('a', 50, { deleted: true }))
    await go(one); await go(two); await go(one)
    for (const p of [one, two]) expect((await p.workouts.get('a'))!.deleted).toBe(true)
  })
  test('notes and answers of both phones are joined', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one); await go(two)
    await one.settings.put({ ...me, notes: { squat: 'واسع' }, answers: { a: 'right' }, firstWeekday: 1, changed: 100 })
    await two.settings.put({ ...me, notes: { legPress: '4' }, answers: { b: 'wrong' }, changed: 200 })
    await go(one); await go(two); await go(one)
    for (const p of [one, two]) expect(await p.settings.get('me')).toMatchObject({ notes: { squat: 'واسع', legPress: '4' }, answers: { a: 'right', b: 'wrong' }, firstWeekday: 6 })
    expect(await unsent(one)).toEqual([]); expect(await unsent(two)).toEqual([])
    expect(await keptOf(NOW, two)).toEqual([])
  })
  test('own exercises travel with the workouts that use them', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one)
    await one.own.put({ id: 'own-1', exercise: ownPlain('own-1', 'تمريني', 'abs', 'timed'), changed: 3 })
    await one.workouts.put(workout('x', 9, { items: workout('x').items.map((i) => ({ ...i, exercise: 'own-1' })) }))
    await go(one); await go(two)
    expect(await two.own.count()).toBe(1)
    expect((await two.workouts.get('x'))!.items[0]!.exercise).toBe('own-1')
  })
})
describe('what stays on this phone', () => {
  test('an open workout, and today\'s choice', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one)
    await one.settings.put({ ...me, choice: { day: '2026-12-23', key: 'full' }, changed: 6 })
    await one.workouts.put(workout('open', 10, { ended: null }))
    await go(one); await go(two)
    expect(await two.workouts.get('open')).toBeUndefined()
    expect((await two.settings.get('me'))!.choice).toBeNull()
    await two.settings.put({ ...me, firstWeekday: 2, changed: 90 }); await go(two); await go(one)
    expect(await one.settings.get('me')).toMatchObject({ firstWeekday: 2, choice: { key: 'full' } })
  })
  test('a workout that is open again is never replaced under the fingers', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one); await go(two)
    await one.workouts.put(workout('a', 50, { ended: null }))
    await two.workouts.put(withReps(workout('a'), 6, 200))
    await go(two); await go(one)
    expect((await one.workouts.get('a'))!.ended).toBeNull()
  })
  test('one that was deleted before it was ever sent', async () => {
    const one = await phone()
    await one.workouts.put(workout('a', 1, { deleted: true }))
    expect(await unsent(one)).toEqual([])
  })
})
describe('when something goes wrong', () => {
  test('no internet: everything waits and nothing is lost', async () => {
    const one = await phone()
    await fill(one); server.down = true
    await expect(go(one)).rejects.toThrow('offline')
    expect(await unsent(one)).toHaveLength(4)
    server.down = false
    await go(one)
    expect(await unsent(one)).toHaveLength(0)
  })
  test('a change during the sending is sent next', async () => {
    const one = await phone()
    await fill(one)
    server.before = async () => { await one.workouts.put(withReps(workout('a'), 9, 77)) }
    await go(one)
    expect(await unsent(one)).toEqual([])
    expect(reps(JSON.parse(server.docs.get('workout_a')!.data))).toBe(9)
  })
  test('something from a newer app stops the sync and changes nothing', async () => {
    const one = await phone()
    await fill(one); await go(one)
    for (const [v, w] of [[2, workout('n')], [1, workout('n', 1, { items: workout('n').items.map((i) => ({ ...i, exercise: 'notYet' })) })]] as const) {
      server.docs.set('workout_n', { id: 'workout_n', v, changed: 1, data: JSON.stringify(w), at: { seconds: 9000, nanoseconds: 0 } })
      await expect(go(one)).rejects.toMatchObject({ code: 'newer' })
    }
    expect(await one.workouts.get('n')).toBeUndefined()
  })
  test('a broken record is left out, the rest arrives', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one)
    server.docs.set('workout_bad', { id: 'workout_bad', v: 1, changed: 1, data: '{"id":"bad"}', at: { seconds: 900, nanoseconds: 0 } })
    server.docs.set('workout_bad2', { id: 'workout_bad2', v: 1, changed: 1, data: 'no', at: { seconds: 900, nanoseconds: 0 } })
    await go(two)
    expect((await two.workouts.toArray()).map((w) => w.id)).toEqual(['a', 'b'])
  })
  test('a phone clock that is far ahead cannot win for ever', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one); await go(two)
    await one.workouts.put(withReps(workout('a'), 5, 9_000_000)); await go(one); await go(two)
    await two.workouts.put(withReps(workout('a'), 7, 300)); await go(two); await go(one)
    for (const p of [one, two]) expect(reps(await p.workouts.get('a'))).toBe(7)
  })
})
describe('accounts never mix', () => {
  test('signing out empties the phone', async () => {
    const one = await phone()
    await fill(one); await go(one); await wipe(one)
    for (const x of one.tables) expect(await x.count(), x.name).toBe(0)
  })
  test('a sync that is still on its way after signing out writes nothing', async () => {
    const [one, two] = [await phone(), await phone()]
    await fill(one); await go(one)
    const slow = server.pull.bind(server)
    server.pull = async (...x) => { const r = await slow(...x); await wipe(two); await signedIn({ uid: 'sara', name: 'سارة', email: 's@example.com', status: 'approved' }, two); return r }
    await expect(go(two)).rejects.toMatchObject({ code: 'other' })
    expect(await two.workouts.count()).toBe(0)
  })
  test('someone else signs in on a phone that is not empty: refused', async () => {
    const one = await phone()
    await expect(signedIn({ uid: 'sara', name: 'سارة', email: 's@example.com', status: 'approved' }, one)).rejects.toMatchObject({ code: 'other' })
  })
})
