// Decides when phone and server are compared. No screen ever waits for this.
import { liveQuery } from 'dexie'
import { SERVER } from '../config'
import { troubleOf, pause, type Trouble } from '../domain/trouble'
import { accountNow, signedIn, syncOnce, SyncProblem, unsent, wipe } from './sync'
import { db, type Account, type Status } from './db'

export interface State {
  busy: boolean
  /** null: all is well, as far as we know */
  trouble: Trouble | null
  /** For the owner: how many people ask to come in */
  asking: number
  /** The owner deleted this account, and this phone was just emptied */
  erased: boolean
}
let state: State = { busy: false, trouble: null, asking: 0, erased: false }
const watchers = new Set<() => void>()
const set = (x: Partial<State>): void => { state = { ...state, ...x }; for (const f of watchers) f() }
export const now = (): State => state
export const watch = (f: () => void): (() => void) => { watchers.add(f); return () => watchers.delete(f) }

/** signingIn: this person still has to sign in */
export const load = async (signingIn = false) => { const s = await import('./server'); s.connect(signingIn); return s }
const isIn = (s: Status): boolean => s === 'approved' || s === 'owner'

/** Only one tab at a time */
const alone = <T>(work: () => Promise<T>): Promise<T> => (navigator.locks ? navigator.locks.request('training-log-sync', work) as Promise<T> : work())
/** A connection that never answers counts as none */
const within = <T>(work: Promise<T>, seconds: number): Promise<T> => new Promise((ok, no) => {
  const timer = setTimeout(() => no(new Error('too slow')), seconds * 1000)
  work.then(ok, no).finally(() => clearTimeout(timer))
})

/** The answer of the owner. Asked once each time the app opens, and while waiting */
let asked = false
const askStatus = async (account: Account): Promise<Status> => {
  const s = await load()
  // Deleted from another phone, or by hand on the server: this phone keeps what it has, but it is no member any more
  const status = (await s.me(account.uid)) ?? 'removed'
  if (status === 'deleted') {
    await wipe()
    asked = false
    set({ asking: 0, erased: true })
    await s.leave()
    return status
  }
  if (status !== account.status) await db.account.update('me', { status })
  asked = true
  return status
}
const compare = async (account: Account): Promise<void> => {
  const s = await load()
  const user = await s.user()
  if (user?.uid !== account.uid) throw new SyncProblem('other')
  const status = asked && isIn(account.status) ? account.status : await askStatus(account)
  if (!isIn(status)) return
  try { await syncOnce(s.server, account.uid, Date.now()) } catch (e) {
    // Refused: maybe the owner removed this person a moment ago
    if (troubleOf(e) === 'refused' && !isIn(await askStatus(account))) return
    throw e
  }
  if (status === 'owner') set({ asking: await s.waiting() })
}

let failed = 0
/** How often in a row something was left that the server didn't take. Usually it was only written meanwhile */
let left = 0
let last = 0
let timer: ReturnType<typeof setTimeout> | undefined
const later = (seconds: number): void => { clearTimeout(timer); timer = setTimeout(() => void run(), seconds * 1000) }
/** Compares now. Never throws: what went wrong is in the state */
export const run = async (): Promise<void> => {
  clearTimeout(timer)
  const account = SERVER ? await accountNow() : null
  if (!account || state.busy) return
  set({ busy: true })
  last = Date.now()
  try {
    await within(alone(() => compare(account)), 60)
    failed = 0
    set({ busy: false, trouble: null })
    // Each try costs a part of the free amount of the day, so one that never works must become rare
    if (isIn((await accountNow())?.status ?? 'waiting') && (await unsent()).length > 0) later(pause(++left))
    else left = 0
  } catch (e) {
    failed++
    const trouble = troubleOf(e)
    set({ busy: false, trouble })
    // The other reasons need the person, or an update. Trying again would change nothing
    if (trouble === 'offline' || trouble === 'full') later(trouble === 'full' ? 3600 : pause(failed))
  }
}

/** Called once, when the app is on the screen */
export const start = (): (() => void) => {
  if (!SERVER) return () => {}
  later(1)
  // A few seconds later, so quick corrections go out together
  const watching = liveQuery(async () => ((await accountNow()) ? (await unsent()).length : 0)).subscribe({ next: (n) => { if (n > 0 && !state.busy && failed === 0 && left < 2) later(4) }, error: () => {} })
  const seen = (): void => { if (!document.hidden && Date.now() - last > 60_000) void run() }
  const online = (): void => { failed = 0; left = 0; void run() }
  document.addEventListener('visibilitychange', seen)
  addEventListener('online', online)
  return () => { clearTimeout(timer); watching.unsubscribe(); document.removeEventListener('visibilitychange', seen); removeEventListener('online', online) }
}

/** Must be called from a tap, or the browser blocks Google's window */
export const enter = async (): Promise<void> => {
  const s = await load(true)
  const user = await s.signIn()
  try {
    let status = await s.me(user.uid)
    // Deleted by the owner: nothing old comes back, and the person may ask again like someone new
    if (status === 'deleted') { if ((await accountNow())?.uid === user.uid) await wipe(); status = null }
    if (!status) await s.ask(user)
    await signedIn({ uid: user.uid, name: user.displayName ?? '', email: user.email ?? '', status: status ?? 'waiting' })
  } catch (e) {
    // Another person's phone: their workouts must not go to this account
    await s.leave()
    throw e
  }
  asked = true
  failed = 0
  set({ erased: false })
  await run()
}
/** Signing out. The phone is emptied first, so nothing stays even if the rest fails */
export const exit = (): Promise<void> => alone(async () => {
  await wipe()
  asked = false
  set({ trouble: null, asking: 0 })
  await (await load()).leave()
})
/** Deletes the account everywhere. Called from a tap, because Google wants a fresh sign-in first. If it breaks off halfway, it can simply be done again */
export const forgetMe = async (): Promise<void> => {
  const s = await load(true)
  const user = await s.signIn()
  await alone(async () => {
    if ((await accountNow())?.uid !== user.uid) { await s.leave(); throw new SyncProblem('other') }
    await s.forget(user)
    await wipe()
    asked = false
    set({ trouble: null, asking: 0 })
  })
}
