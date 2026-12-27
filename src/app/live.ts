import { liveQuery } from 'dexie'
import { createContext, use, useEffect, useState, useSyncExternalStore } from 'react'
import { t } from '../i18n'
import type { Account } from '../data/db'
import { now as syncNow, watch, type State } from '../data/engine'
import { load, prepare, type Loaded } from '../data/store'
import { accountNow, unsent } from '../data/sync'

const NOT_SAVED = 'not-saved'
/** Every tap that writes goes through here, so a full phone is noticed */
export const keep = (saving: Promise<unknown>): void => { saving.catch(() => dispatchEvent(new Event(NOT_SAVED))) }

/** Everything on the phone (undefined: not read yet, null: a new phone), fresh after every change, also from another tab */
export const useLoaded = (): { data: Loaded | null | undefined; failed: boolean } => {
  const [data, setData] = useState<Loaded | null | undefined>()
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    let stop = (): void => {}
    let gone = false
    prepare(Date.now()).then(() => {
      if (gone) return
      const watching = liveQuery(load).subscribe({ next: setData, error: () => setFailed(true) })
      stop = () => watching.unsubscribe()
    }).catch(() => setFailed(true))
    // The app can stay open for days. Coming back closes a forgotten workout
    const back = (): void => { if (!document.hidden) prepare(Date.now()).catch(() => setFailed(true)) }
    // A tap that could not be saved must be said, never hidden
    const lost = (): void => setFailed(true)
    addEventListener(NOT_SAVED, lost)
    document.addEventListener('visibilitychange', back)
    return () => { gone = true; stop(); removeEventListener(NOT_SAVED, lost); document.removeEventListener('visibilitychange', back) }
  }, [])
  return { data, failed }
}
export const Data = createContext<Loaded | null>(null)
export const useData = (): Loaded => use(Data)!

/** The time now, renewed every so often while the screen is open */
export const useNow = (every: number): number => {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const tick = (): void => setNow(Date.now())
    const timer = setInterval(tick, every)
    document.addEventListener('visibilitychange', tick)
    return () => { clearInterval(timer); document.removeEventListener('visibilitychange', tick) }
  }, [every])
  return now
}

/** The name a person gave to a workout, or its usual one */
export const useWorkoutName = (): ((key: string) => string) => {
  const { plan } = useData()
  return (key) => plan.workouts.find((w) => w.key === key)?.name ?? t.workoutName(key)
}

/** Any question to the phone, asked again after every change. undefined: not read yet */
export const useLive = <T>(question: () => Promise<T>): T | undefined => {
  const [answer, setAnswer] = useState<T>()
  const [asked] = useState(() => question)
  useEffect(() => { const w = liveQuery(asked).subscribe({ next: setAnswer, error: () => dispatchEvent(new Event(NOT_SAVED)) }); return () => w.unsubscribe() }, [asked])
  return answer
}
/** null: nobody signed in */
export const useAccount = (): Account | null | undefined => useLive(accountNow)
export const useSync = (): State => useSyncExternalStore(watch, syncNow)
/** The one honest sentence about where the workouts are */
export const useSaved = (): keyof typeof t.people.me.saved => {
  const { busy, trouble } = useSync()
  const waiting = useLive(async () => (await unsent()).length) ?? 0
  return busy ? 'busy' : (trouble ?? (waiting > 0 ? 'soon' : 'synced'))
}
/** Something in the account needs the person. Said in the name of the account button, and shown as a dot */
export const useAttention = (): string | null => {
  const { trouble, asking } = useSync()
  if (asking > 0) return `${t.account.open}، ${t.people.list.asking(asking)}`
  return trouble === 'signIn' || trouble === 'newer' || trouble === 'refused' ? t.num.list([t.account.open, t.people.me.saved[trouble]]) : null
}
