// Someone sent a schedule. It is shown first, and nothing changes before they say yes.
import { useState, type ReactNode } from 'react'
import { go } from '../../app/route'
import { CODES } from '../../content/codes'
import { EXERCISES } from '../../content/exercises'
import { unpack, type Shared } from '../../domain/share'
import { t } from '../../i18n'
import { AllExercises, wordsIn } from '../../ui/catalogue'
import { Bar } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'
import { PlanWeek } from '../plan/templates'

const newId = (): string => crypto.randomUUID()
export const useShared = (text: string): Shared | null => useState(() => unpack(text, CODES, EXERCISES, (n) => (n ? `own-${newId()}` : newId()), Date.now()))[0]

interface Props { text: string; firstWeekday: number; note?: ReactNode; onTake: (s: Shared) => void }
export const Get = ({ text, firstWeekday, note, onTake }: Props) => {
  const shared = useShared(text)
  const home = (): void => go({ at: 'today' }, true)
  if (!shared) {
    return (
      <><main><div className="message"><h1>{t.share.broken}</h1><p>{t.share.brokenLine}</p></div></main>
        <div className="foot"><button type="button" className="go" onClick={home}>{t.share.home}</button></div></>
    )
  }
  const { plan, own } = shared
  const all = { ...EXERCISES, ...Object.fromEntries(own.map((e) => [e.id, e])) }
  const risky = plan.workouts.some((w) => w.items.some((i) => all[i.exercise]!.safety !== 'alone'))
  return (
    <AllExercises value={all}>
      <Bar title="" />
      <main>
        <h1>{t.share.got}</h1><p className="soft">{t.share.gotLine}</p>
        <PlanWeek week={plan.week} firstWeekday={firstWeekday} nameOf={(k) => plan.workouts.find((w) => w.key === k)?.name ?? t.workoutName(k)} />
        {plan.workouts.map((w) => (
          <section key={w.key} className="got">
            <h2>{w.name ?? t.workoutName(w.key)}</h2>
            <div className="day-list">{w.items.map((i) => <div key={i.exercise}><Thumb move={i.exercise} /><span>{wordsIn(all, i.exercise).name}<small>{t.num.sets(i.sets)}</small></span></div>)}</div>
          </section>
        ))}
        {risky ? <p className="careful">{t.share.careful}</p> : null}{note}
      </main>
      <div className="foot"><button type="button" className="text" onClick={home}>{t.share.no}</button><button type="button" className="go" onClick={() => onTake(shared)}>{t.share.take}</button></div>
    </AllExercises>
  )
}
