// The last set opens this at once: what was done, what comes next, and one button.
import { useEffect, useState } from 'react'
import { keep, useData, useNow, useWorkoutName } from '../../app/live'
import { go } from '../../app/route'
import { change, remove } from '../../data/store'
import { home, pastOf } from '../../domain/home'
import { counts, resume } from '../../domain/session'
import { t } from '../../i18n'
import { keepStorage } from '../../platform/file'
import { shouldAsk } from '../../platform/install'
import { useAll, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Pips } from '../../ui/parts'
import { MuscleMap, Thumb } from '../../ui/pictures'
import { FixSheet } from '../workout/FixSheet'

export const Finish = ({ id }: { id: string }) => {
  const all = useAll()
  const words = useWords()
  const nameOf = useWorkoutName()
  const data = useData()
  const time = useNow(20_000)
  const [fix, setFix] = useState<number | null>(null)
  const w = data.workouts.find((x) => x.id === id)
  // There is something to lose now, so the browser is asked not to clean it away
  useEffect(() => { void keepStorage() }, [])
  useEffect(() => { if (!w) go({ at: 'today' }, true) }, [w])
  if (!w) return null
  const back = (): void => { keep(change(id, (x) => resume(x, Date.now())).then(() => go({ at: 'workout' }, true))) }
  const bar = <header className="bar"><span /><span />{w.ended !== null ? <button type="button" onClick={back}>{t.undo}</button> : null}</header>
  if (!counts(w)) {
    return (
      <>
        {bar}
        <main><div className="message"><h1>{t.finish.nothing}</h1><p className="soft">{t.finish.nothingLine}</p></div></main>
        <div className="foot"><button type="button" className="go" onClick={() => keep(remove(id, Date.now()).then(() => go({ at: 'today' }, true)))}>{t.done}</button></div>
      </>
    )
  }
  const did = w.items.map((item, i) => ({ item, i })).filter(({ item }) => item.log.length > 0)
  const { now, next } = home(data, all, time)
  const beginner = pastOf(data.workouts, all).length <= 2
  return (
    <>
      {bar}
      <main>
        <h1 className="center finished"><Icon name="check" />{t.finish.title}</h1>
        <MuscleMap exercises={did.map(({ item }) => item.exercise)} short />
        <div className="rows">
          {did.map(({ item, i }) => (
            <button key={item.exercise} type="button" className="row" onClick={() => setFix(i)}>
              <Thumb move={item.exercise} /><span><b>{words(item.exercise).name}</b><small>{t.num.setsDone(item.log, all[item.exercise]!.kind)}</small></span><Icon name="next" />
            </button>
          ))}
        </div>
        <p className="soft center small">{t.finish.fix}</p>
        <div className="after push"><div><Pips done={now.done} all={now.goal} /><b>{t.finish.week(now.done, now.goal)}</b></div><p>{t.finish.next(nameOf(next.key), next.inDays)}</p></div>
        {beginner ? <p className="soft center small">{t.finish.sore}</p> : null}
      </main>
      <div className="foot"><button type="button" className="go" onClick={() => go({ at: shouldAsk('workout') ? 'install' : 'today' }, true)}>{t.done}</button></div>
      {fix !== null ? <FixSheet w={w} item={fix} onClose={() => setFix(null)} /> : null}
    </>
  )
}
