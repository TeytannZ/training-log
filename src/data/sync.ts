// Brings the phone and the server together. The phone always comes first: nothing here is ever waited for by a screen.
// Which server it is doesn't matter here (server.ts), so all of it can be tested without one.
import { EXERCISES } from '../content/exercises'
import { joinSettings } from '../domain/backup'
import { checkRecord, Newer, Strange } from '../domain/check'
import type { Own, Settings } from '../domain/records'
import { judge, KEEP_DAYS } from '../domain/sync'
import type { Plan, Time, Workout } from '../domain/types'
import { db, type Account, type Kept, type Person, type Phone, type Stamp } from './db'

/** The shape of a record. Raise it when older apps can't understand a new one: they then pause the sync and say so */
export const VERSION = 1
/** What is sent first, so nothing ever points at something that isn't there yet */
const KINDS = ['own', 'plan', 'workout', 'settings'] as const
type Kind = (typeof KINDS)[number]
type Value = Own | Plan | Workout | Settings

export interface Remote { id: string; v: number; changed: Time; data: string; at: Stamp }
export interface Outgoing { id: string; changed: Time; base: Time | null; data: string }
export interface Server {
  /** Everything that changed after that moment, oldest first */
  pull: (uid: string, after: Stamp | null) => Promise<Remote[]>
  /** Writes only what nobody else changed since base. Gives back what was written */
  push: (uid: string, items: Outgoing[]) => Promise<string[]>
}
/** newer: the server has something from a later version of the app. other: someone else's account */
export class SyncProblem extends Error {
  readonly code: 'newer' | 'other'
  constructor(code: 'newer' | 'other') { super(code); this.code = code }
}

const every = (p: Phone) => [p.own, p.plans, p.workouts, p.settings, p.account, p.sync, p.kept]
const kindOf = (id: string): Kind | undefined => KINDS.find((k) => id.startsWith(`${k}_`))
const nameOf = (id: string): string => id.slice(id.indexOf('_') + 1)
const put = (p: Phone, kind: Kind, value: Value): Promise<unknown> =>
  kind === 'own' ? p.own.put(value as Own) : kind === 'plan' ? p.plans.put(value as Plan) : kind === 'workout' ? p.workouts.put(value as Workout) : p.settings.put(value as Settings)
const find = (p: Phone, id: string): Promise<Value | undefined> => {
  const name = nameOf(id)
  switch (kindOf(id)!) {
    case 'own': return p.own.get(name)
    case 'plan': return p.plans.get(name)
    case 'workout': return p.workouts.get(name)
    case 'settings': return p.settings.get('me')
  }
}

/** What the server doesn't have yet. An open workout stays on the phone where it was started */
export const unsent = (p: Phone = db): Promise<Outgoing[]> => p.transaction('r', every(p), async () => {
  const known = new Map((await p.sync.toArray()).map((x) => [x.id, x.changed]))
  const out = (kind: Kind, id: string, value: Value): Outgoing[] => {
    const base = known.get(`${kind}_${id}`) ?? null
    return base === value.changed ? [] : [{ id: `${kind}_${id}`, changed: value.changed, base, data: JSON.stringify(value) }]
  }
  const workouts = (await p.workouts.toArray()).filter((w) => (w.deleted ? known.has(`workout_${w.id}`) : w.ended !== null))
  const me = await p.settings.get('me')
  return [
    ...(await p.own.toArray()).flatMap((x) => out('own', x.id, x)), ...(await p.plans.toArray()).flatMap((x) => out('plan', x.id, x)),
    // A deleted workout may still be open. Nobody will go on with it, so it is sent as finished
    ...workouts.flatMap((w) => out('workout', w.id, w.ended === null ? { ...w, ended: w.changed, rest: null } : w)), ...(me ? out('settings', 'me', { ...me, choice: null }) : []),
  ]
})

const without = ({ changed: _, ...x }: Value): string => JSON.stringify(x)
const keep = (p: Phone, id: string, value: Value, now: Time): Promise<unknown> =>
  p.kept.put({ id: `${id}@${value.changed}`, record: id, value: value as Kept['value'], until: now + KEEP_DAYS * 86_400_000 })

/** One record from the server meets the one on the phone */
const meet = async (p: Phone, { id, changed }: Remote, theirs: Value, now: Time): Promise<void> => {
  const kind = kindOf(id)!
  const mine = await find(p, id)
  const base = (await p.sync.get(id))?.changed ?? null
  let verdict = judge(mine?.changed ?? null, changed, base)
  if (verdict === 'same') return
  // Never under the fingers: an open workout goes on, and is compared when it ends
  if (kind === 'workout' && mine && (mine as Workout).ended === null && !(mine as Workout).deleted) verdict = 'mine'
  await p.sync.put({ id, changed })
  if (kind === 'settings') {
    const [m, s] = [mine as Settings | undefined, theirs as Settings]
    const later = verdict === 'mine' ? m! : s
    const joined = m && verdict !== 'take' ? joinSettings(later, verdict === 'mine' ? s : m, Math.max(m.changed, s.changed) + 1) : null
    const saved = Math.max(m?.backedUp ?? 0, s.backedUp ?? 0)
    await p.settings.put({ ...(joined ?? later), choice: m?.choice ?? null, ...(saved > 0 ? { backedUp: saved } : {}) })
    return
  }
  if (mine && verdict !== 'take' && without(mine) !== without(theirs)) await keep(p, id, verdict === 'mine' ? theirs : mine, now)
  if (verdict !== 'mine') await put(p, kind, theirs)
}

const bring = async (p: Phone, uid: string, remote: readonly Remote[], now: Time): Promise<void> => {
  // Someone signed out while the answer was on its way
  const me = await p.account.get('me')
  if (me?.uid !== uid) throw new SyncProblem('other')
  if (remote.some((r) => r.v > VERSION)) throw new SyncProblem('newer')
  const own = new Set([...(await p.own.toArray()).map((o) => `own_${o.id}`), ...remote.map((r) => r.id)])
  const known = (x: string): boolean => Object.hasOwn(EXERCISES, x) || own.has(`own_${x}`)
  const good = remote.flatMap((r) => {
    const kind = kindOf(r.id)
    if (!kind) return []
    try { return [[r, checkRecord[kind](JSON.parse(r.data), known)] as const] } catch (e) {
      if (e instanceof Newer) throw new SyncProblem('newer')
      // One broken record must not hold back all the others
      if (e instanceof Strange || e instanceof SyntaxError) return []
      throw e
    }
  })
  for (const kind of KINDS) for (const [r, value] of good) if (kindOf(r.id) === kind) await meet(p, r, value, now)
  const last = remote.at(-1)?.at
  if (last) await p.account.update('me', { cursor: last })
}

/** A little is read twice, because two phones can write in the same moment */
const OVERLAP = 60
const CHUNK = 50
const ROUNDS = 5
/** Reads, joins and writes until phone and server are the same */
export const syncOnce = async (server: Server, uid: string, now: Time, p: Phone = db): Promise<void> => {
  for (let round = 0; round < ROUNDS; round++) {
    const cursor = (await p.account.get('me'))?.cursor ?? null
    const remote = await server.pull(uid, cursor && { seconds: cursor.seconds - OVERLAP, nanoseconds: 0 })
    await p.transaction('rw', every(p), () => bring(p, uid, remote, now))
    const items = await unsent(p)
    let all = true
    for (let i = 0; i < items.length; i += CHUNK) {
      const some = items.slice(i, i + CHUNK)
      const done = new Set(await server.push(uid, some))
      await p.transaction('rw', every(p), async () => {
        if ((await p.account.get('me'))?.uid === uid) await p.sync.bulkPut(some.filter((x) => done.has(x.id)).map(({ id, changed }) => ({ id, changed })))
      })
      all &&= done.size === some.length
    }
    if (all && (items.length === 0 || (await unsent(p)).length === 0)) break
  }
  await p.transaction('rw', every(p), async () => {
    await p.kept.where('until').below(now).delete()
    if ((await p.account.get('me'))?.uid === uid) await p.account.update('me', { synced: now })
  })
}

/** The earlier changes that lost, the newest first */
export const keptOf = async (now: Time, p: Phone = db): Promise<Kept[]> => (await p.kept.where('until').above(now).toArray()).toSorted((a, b) => b.until - a.until)
/** The earlier one becomes the newest, and the other one waits in its place */
export const bringBack = (id: string, now: Time, p: Phone = db): Promise<void> => p.transaction('rw', every(p), async () => {
  const kept = await p.kept.get(id)
  if (!kept) return
  const there = await find(p, kept.record)
  await p.kept.delete(id)
  if (there) await keep(p, kept.record, there, now)
  await put(p, kindOf(kept.record)!, { ...kept.value, changed: Math.max(now, (there?.changed ?? 0) + 1) })
})

/** Remembers who uses this phone. What is already on it now belongs to them */
export const signedIn = (person: Person, p: Phone = db): Promise<void> => p.transaction('rw', p.account, async () => {
  const me = await p.account.get('me')
  if (me && me.uid !== person.uid) throw new SyncProblem('other')
  await p.account.put({ key: 'me', synced: null, cursor: null, ...me, ...person })
})
/** Would something be lost if the phone were emptied now? An open workout is never sent, so it counts too */
export const wouldLose = async (p: Phone = db): Promise<boolean> => (await unsent(p)).length > 0 || (await p.workouts.toArray()).some((w) => w.ended === null && !w.deleted)
export const accountNow = (p: Phone = db): Promise<Account | null> => p.account.get('me').then((x) => x ?? null)
/** Signing out: nothing of this person stays on the phone */
export const wipe = (p: Phone = db): Promise<void> => p.transaction('rw', every(p), async () => { await Promise.all(p.tables.map((x) => x.clear())) })
