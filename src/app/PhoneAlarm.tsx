// Keeps the Android alarm the same as the rest on the screen, and the reminder the same as the schedule. On the website nothing happens.
import { useEffect, useRef } from 'react'
import { change } from '../data/store'
import { home } from '../domain/home'
import { heard, remindAt, restKey, type AlarmNow } from '../domain/phone'
import { current, endRest } from '../domain/session'
import type { Workout } from '../domain/types'
import { t } from '../i18n'
import { phone, type Phone } from '../platform/phone'
import { useClock } from '../platform/reminder'
import { useAll, useWords } from '../ui/catalogue'
import { go } from './route'
import { keep, useData, useNow, useWorkoutName } from './live'

/** Opened from its icon or a notification, not a page that was reloaded */
let fresh = location.hash === ''
const Alarm = ({ p, w }: { p: Phone; w: Workout | null }) => {
  const words = useWords()
  const key = w?.rest ? restKey(w) : null
  const ends = w?.rest?.ends ?? 0
  const id = w?.id
  const now = useRef(key)
  useEffect(() => { now.current = key })
  // First hear what was pressed in the notification while the app slept, and only then set the alarm again
  const ready = useRef<Promise<void>>(undefined)
  useEffect(() => {
    if (!id) return
    const hear = async (): Promise<void> => {
      const alarm = await p.restNow()
      // Android closes apps that wait in the background. In the middle of a rest, the person wants the workout and not the first screen
      if (fresh && alarm.key && alarm.key === now.current) go({ at: 'workout' })
      fresh = false
      if (alarm.key) await change(id, (x) => heard(x, alarm as AlarmNow, Date.now()))
    }
    const back = (): void => { if (!document.hidden) keep(hear()) }
    ready.current = hear().catch(() => {})
    document.addEventListener('visibilitychange', back)
    const listening = p.addListener('rest', () => keep(hear()))
    return () => { document.removeEventListener('visibilitychange', back); void listening.then((l) => l.remove()) }
  }, [p, id])
  const after = w?.rest ? endRest(w, 0) : null
  const item = after ? current(after) : null
  const next = item ? t.rest.nextSet(words(item.exercise).name, item.log.length + 1, item.sets) : ''
  useEffect(() => {
    let gone = false
    const set = async (): Promise<void> => {
      await ready.current
      if (gone) return
      if (key === null) { await p.clearRest(); return }
      if ((await p.notifications()).allowed === 'ask') await p.askNotifications()
      if (!gone && ends > Date.now()) await p.setRest({ key, ends, title: t.rest.title, next, over: t.rest.over, skip: t.rest.skip, more: t.rest.more })
    }
    // Without the alarm the rest still counts on the screen
    set().catch(() => {})
    return () => { gone = true }
  }, [p, key, ends, next])
  return null
}
const Reminder = ({ p }: { p: Phone }) => {
  const data = useData()
  const all = useAll()
  const nameOf = useWorkoutName()
  const clock = useClock()
  const { next, active, items } = home(data, all, useNow(60_000))
  const name = nameOf(next.key)
  const due = clock !== null && active === null && items.length > 0
  useEffect(() => {
    p.remind({ at: due ? remindAt(Date.now(), next.inDays, clock) : 0, title: t.reminder.today, text: name }).catch(() => {})
  }, [p, due, clock, next.inDays, name])
  // Signed out, blocked or deleted: nobody is reminded any more
  useEffect(() => () => { p.remind({ at: 0, title: '', text: '' }).catch(() => {}) }, [p])
  return null
}
export const PhoneAlarm = () => {
  const { workouts } = useData()
  if (!phone) return null
  return <><Alarm p={phone} w={workouts.find((w) => w.ended === null && !w.deleted) ?? null} /><Reminder p={phone} /></>
}
