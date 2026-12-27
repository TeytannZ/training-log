// Between sets: a clock, how many repetitions, and only at first how the weight was.
// When the time is over the screen waits, so the question is never missed while the phone is in a pocket.
import { useEffect, useRef, useState } from 'react'
import { keep, useData, useNow } from '../../app/live'
import { change } from '../../data/store'
import { answer, correctLast, current, endRest, moreRest, sessionsOf, undo } from '../../domain/session'
import { shouldAsk } from '../../domain/suggest'
import type { Feel, Workout } from '../../domain/types'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { restIsOver } from '../../platform/alert'
import { phone } from '../../platform/phone'
import { Stepper } from '../../ui/parts'
import { Drain } from './Drain'

const FEELS: readonly Feel[] = ['heavy', 'right', 'light', 'veryLight']
export const Rest = ({ w }: { w: Workout }) => {
  const { workouts } = useData()
  const all = useAll()
  const words = useWords()
  const now = useNow(250)
  const item = current(w)
  const e = all[item.exercise]!
  const last = item.log.at(-1)!
  const complete = item.log.length >= item.sets
  // Decided once, when the rest begins, so the question can't disappear under the finger
  const [ask] = useState(() => !complete && (last.feel !== undefined || shouldAsk(e, sessionsOf(e.id, workouts), w.day)))
  const firstTime = workouts.length === 1 && complete === false && w.at === 0
  const act = (how: (x: Workout, at: number) => Workout): void => { keep(change(w.id, (x) => (x.rest ? how(x, Date.now()) : x))) }
  const { ends, total } = w.rest!
  const left = Math.max(0, Math.ceil((ends - now) / 1000))
  const running = useRef(left > 0)
  useEffect(() => {
    if (left > 0) running.current = true
    else if (running.current) { running.current = false; restIsOver() }
  }, [left])
  const next = w.items[endRest(w, now).at]!
  const by = e.kind === 'timed' ? 5 : 1

  return (
    <>
      <header className="bar on-stage"><span /><span>{t.rest.title}</span><button type="button" onClick={() => act(undo)}>{t.undo}</button></header>
      <main className="still">
        <Drain part={(ends - now) / 1000 / total} text={left ? t.num.clock(left) : t.rest.over}
          after={<button type="button" className="on-drain" onClick={() => act((x, at) => moreRest(x, 30, at))}>{t.rest.more}</button>} />
        <div className="after-set">
          <p className="center question"><b>{e.kind === 'timed' ? t.rest.howLong : t.rest.how}</b></p>
          <Stepper value={t.num.plain(last.count)} unit={t.num.repsWord(last.count, e.kind)} less={t.less} more={t.more} onLess={() => act((x, at) => correctLast(x, all, -by, at))} onMore={() => act((x, at) => correctLast(x, all, by, at))} />
          {ask ? (
            <div className="feel">
              <p id="feel"><b>{t.rest.feel}</b> {last.feel ? null : t.rest.feelWhy}</p>
              <div role="group" aria-labelledby="feel">
                {FEELS.map((f) => <button key={f} type="button" aria-pressed={last.feel === f} onClick={() => act((x, at) => answer(x, all, f, at))}>{t.rest.feels[f]}</button>)}
              </div>
              <p className="good center next-weight" role="status">{last.feel ? (item.weight === last.weight ? t.rest.stay : t.rest.nextWeight(t.num.kilos(item.weight))) : null}</p>
            </div>
          ) : null}
          {firstTime && !phone ? <p className="soft center small">{t.rest.onlyOpen}</p> : null}
        </div>
      </main>
      <div className="foot"><button type="button" className={`go ${left ? '' : 'ready'}`} onClick={() => act(endRest)}>{complete ? t.rest.next(words(next.exercise).name) : t.rest.start(item.log.length + 1)}</button></div>
    </>
  )
}
