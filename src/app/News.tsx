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
  return (
    <Sheet title={t.update.title} onClose={close} foot={<><button type="button" className="text" onClick={close}>{t.update.later}</button><button type="button" className="go" onClick={update.use}>{t.update.use}</button></>}>
      {update.news.ar ? <p>{update.news.ar}</p> : null}<p className="soft">{t.update.line}</p>
    </Sheet>
  )
}
