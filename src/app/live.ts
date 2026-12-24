import { liveQuery } from 'dexie'
import { createContext, use, useEffect, useState } from 'react'
import { t } from '../i18n'
import { load, prepare, type Loaded } from '../data/store'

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
