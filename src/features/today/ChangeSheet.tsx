// Anything can change today: another workout, a lighter one, or a rest.
import { keep, useData, useWorkoutName } from '../../app/live'
import { go } from '../../app/route'
import { choose } from '../../data/store'
import { daysBetween } from '../../domain/days'
import { groupsOfWorkout, pastOf, type Home } from '../../domain/home'
import { t } from '../../i18n'
import { useAll } from '../../ui/catalogue'
import { Sheet } from '../../ui/parts'

export const ChangeSheet = ({ h, onLog, onClose }: { h: Home; onLog: () => void; onClose: () => void }) => {
  const { plan, workouts, choice } = useData()
  const all = useAll()
  const nameOf = useWorkoutName()
  const past = pastOf(workouts, all).map((p) => ({ ...p, ago: daysBetween(p.day, h.day) }))
  const tired = past.filter((p) => p.ago === 1).flatMap((p) => p.groups)
  const resting = h.mode === 'rest' || h.mode === 'lazy'
  const pick = (key: string): void => { keep(choose({ key, anyway: true }, Date.now())); onClose() }
  return (
    <Sheet title={t.today.what} onClose={onClose} foot={<button type="button" className="text" onClick={onLog}>{t.today.notLogged}</button>}>
      {plan.workouts.filter((x) => x.items.length > 0).map((x) => {
        const { key } = x
        const last = Math.min(...past.filter((p) => p.key === key).map((p) => p.ago))
        const worked = groupsOfWorkout(x, all).some((g) => tired.includes(g))
        const tag = worked ? <span className="tag careful">{t.today.yesterday}</span> : key === h.now.key ? <span className="tag good">{t.today.turn}</span> : null
        return <button key={key} type="button" className="option" onClick={() => pick(key)}>{nameOf(key)}{tag}<small>{Number.isFinite(last) ? t.today.last(last) : t.today.never}</small></button>
      })}
      <button type="button" className="option" onClick={() => keep(choose({ ...(choice?.day === h.day ? choice : null), key: h.key, anyway: true, lighter: true }, Date.now()).then(() => go({ at: 'warmup' })))}>{t.today.tired}<small>{t.today.tiredLine}</small></button>
      {resting ? null : <button type="button" className="option" onClick={() => { keep(choose({ resting: true }, Date.now())); onClose() }}>{t.today.resting}<small>{t.today.restingLine}</small></button>}
    </Sheet>
  )
}
