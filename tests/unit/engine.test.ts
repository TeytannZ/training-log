import 'fake-indexeddb/auto'
import { afterEach, beforeEach, expect, test, vi } from 'vitest'

// Google's part is replaced: a server that is reached, but never takes this one record
const push = vi.hoisted(() => vi.fn(async (_: string, items: { id: string }[]) => items.filter((x) => x.id !== 'plan_stuck').map((x) => x.id)))
vi.mock('../../src/data/server', () => ({
  connect: () => {}, user: async () => ({ uid: 'ali' }), me: async () => 'approved', waiting: async () => 0,
  server: { pull: async () => [], push },
}))
import { db } from '../../src/data/db'
import { now, run } from '../../src/data/engine'
import { signedIn } from '../../src/data/sync'

let last = 0
/** Compares once, and says after how many seconds it wants to try again */
const wait = async (): Promise<number> => { last = 0; await run(); return last }
beforeEach(async () => {
  await Promise.all(db.tables.map((x) => x.clear()))
  await signedIn({ uid: 'ali', name: 'علي', email: 'a@example.com', status: 'approved' })
  const real = globalThis.setTimeout
  // The long waits never happen, they are only written down
  vi.stubGlobal('setTimeout', ((f: () => void, ms = 0, ...rest: unknown[]) => {
    if (ms >= 1000) { last = ms / 1000; return 0 }
    return real(f, ms, ...rest)
  }) as typeof setTimeout)
})
afterEach(() => { vi.unstubAllGlobals() })
const plan = (id: string, changed: number) => ({ id, template: 'full3' as const, week: [null], workouts: [], changed })

test('a record the server never takes is tried again less and less often, or it would eat the free amount of a whole day', async () => {
  await db.plans.put(plan('stuck', 5))
  expect([await wait(), await wait(), await wait(), await wait()]).toEqual([5, 15, 60, 300])
  expect(now().trouble).toBeNull()
  // As soon as everything is sent, it starts from the beginning
  await db.plans.clear()
  await run()
  await db.plans.put(plan('stuck', 6))
  expect(await wait()).toBe(5)
})
