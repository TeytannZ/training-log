// "The update is ready". Shown only when it is whole on the phone, never during a workout. The rule is in domain/update.ts.
import { useEffect, useState, useSyncExternalStore } from 'react'
import { mayTell } from '../domain/update'
import { t } from '../i18n'
import { updateNow, watchUpdate } from '../platform/update'
import { Sheet } from '../ui/parts'
import { useSync } from './live'

const opened = Date.now()
let later: number | null = null
export const News = ({ training, main }: { training: boolean; main: boolean }) => {
  const update = useSyncExternalStore(watchUpdate, updateNow)
  const { trouble } = useSync()
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const look = (): void => {
      if (!update || document.hidden) return
      const resting = main && document.querySelector('dialog[open]') === null
      if (mayTell({ now: Date.now(), opened, later, training, resting, byItself: update.byItself, syncWaits: trouble === 'newer' })) setOpen(true)
    }
    look()
    document.addEventListener('visibilitychange', look)
    return () => document.removeEventListener('visibilitychange', look)
  }, [update, main, training, trouble])
  if (!open || !update) return null
  const close = (): void => { later = Date.now(); setOpen(false) }
  const { bytes, byItself, news } = update
  const u = t.update
  const say = bytes !== undefined ? { title: u.big, line: u.bigLine((bytes / 1e6).toFixed(1)), use: u.bigUse } : byItself ? u : { title: u.title, line: u.phoneLine, use: u.phoneUse }
  return (
    <Sheet title={say.title} onClose={close} foot={<><button type="button" className="text" onClick={close}>{u.later}</button><button type="button" className="go" onClick={() => { if (bytes !== undefined) setOpen(false); update.use() }}>{say.use}</button></>}>
      {news[t.lang] || news.ar ? <p>{news[t.lang] || news.ar}</p> : null}<p className="soft">{say.line}</p>
    </Sheet>
  )
}
