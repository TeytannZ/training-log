// One exercise at a time. Everything it does is one change of the saved record, so a reload lands on the same place.
import { useEffect, useState } from 'react'
import { keep, useData, useNow } from '../../app/live'
import { go } from '../../app/route'
import { change, load, setNote } from '../../data/store'
import { current, finish, finishSet, finishWarmup, changeWeight, sessionsOf } from '../../domain/session'
import { shouldAsk } from '../../domain/suggest'
import type { Item, Workout as Record } from '../../domain/types'
import { WARMUP_REPS } from '../../domain/warmup'
import { hasWeight, plus, typed } from '../../domain/weight'
import { t } from '../../i18n'
import { useAll, useWords } from '../../ui/catalogue'
import { allowSound, keepAwake, restIsOver } from '../../platform/alert'
import { Icon } from '../../ui/icons'
import { NumberSheet, Pips, Sheet, Stepper, TextSheet } from '../../ui/parts'
import { Moving, MuscleMap, MuscleWords } from '../../ui/pictures'
import { musclesOf } from '../../domain/home'
import { relation } from './advice'
import { LessonButton } from '../lesson/LessonButton'
import { FixSheet } from './FixSheet'
import { MachineSheet } from './MachineSheet'
import { MenuSheet } from './MenuSheet'
import { Rest } from './Rest'

export const Workout = () => {
  const { workouts } = useData()
  const open = workouts.find((x) => x.ended === null)
  const [id, setId] = useState(open?.id)
  if (open && open.id !== id) setId(open.id)
  const w = workouts.find((x) => x.id === id)
  useEffect(keepAwake, [])
  useEffect(() => {
    if (w && w.ended !== null) go({ at: 'finish', id: w.id }, true)
    // Just started: the record is on the phone a moment before it is on the screen
    if (!w) void load().then((d) => { if (d?.workouts.every((x) => x.ended !== null)) go({ at: 'today' }, true) })
  }, [w])
  if (!w || w.ended !== null) return null
  return w.rest ? <Rest key={`${w.at}-${current(w).log.length}`} w={w} /> : <Playing key={current(w).exercise} w={w} item={current(w)} />
}

/** Counts the seconds of a set, and rings once at the goal */
const Count = ({ from, goal }: { from: number; goal: number }) => {
  const seconds = Math.max(0, Math.floor((useNow(250) - from) / 1000))
  const there = seconds >= goal
  useEffect(() => { if (there) restIsOver() }, [there])
  return <strong role="timer" className={there ? 'good' : ''}>{t.num.clock(seconds)}</strong>
}

type Open = 'menu' | 'machine' | 'muscles' | 'weight' | 'fix' | 'note' | null
const Playing = ({ w, item }: { w: Record; item: Item }) => {
  const all = useAll()
  const { workouts, offerLesson, seen, notes } = useData()
  const [open, setOpen] = useState<Open>(null)
  /** When a timed set began */
  const [from, setFrom] = useState<number | null>(null)
  const e = all[item.exercise]!
  const words = useWords()(e.id)
  const muscles = musclesOf([e.id], all)
  const known = !shouldAsk(e, sessionsOf(e.id, workouts), w.day)
  const advice = relation(e, item, known)
  const close = (): void => setOpen(null)
  const act = (how: (x: Record, now: number) => Record): void => { keep(change(w.id, (x) => how(x, Date.now()))) }
  const setWeight = (weight: number): void => act((x, now) => changeWeight(x, weight, now))
  const step = (by: number): void => act((x, now) => changeWeight(x, plus(e, current(x).weight, by), now))
  const warm = item.warmups[0]
  const unit = words.eachHand ? t.kgEach : t.kg
  const n = item.log.length

  return (
    <>
      <header className="bar on-stage">
        <button type="button" aria-label={t.back} onClick={() => go({ at: 'today' }, true)}><Icon name="back" /></button>
        <span>{t.workout.bar(w.at + 1, w.items.length)}</span>
        <button type="button" aria-label={t.options} onClick={() => setOpen('menu')}><Icon name="more" /></button>
      </header>
      <main className="still">
        <div className="with-lesson">
          <Moving move={e.id} className="bleed fill" />
          {e.own ? null : <LessonButton id={e.id} first={offerLesson && !seen.includes(e.id) && sessionsOf(e.id, workouts).length === 0 && n === 0} />}
        </div>
        <div className="exercise-name"><h1>{words.name}</h1><Pips done={n} all={item.sets} label={t.workout.setsDone(n, item.sets)} /></div>
        <button type="button" className="muscle-line" aria-label={t.workout.musclesOf(t.muscles(muscles.flat()))} onClick={() => setOpen('muscles')}>
          <i className="dot" />{t.muscles(muscles[0])}{muscles[1].length > 0 ? <span><i className="dot helps" />{t.muscles(muscles[1])}</span> : null}
        </button>
        {notes[e.id] ? <button type="button" className="note-line" onClick={() => setOpen('note')}><Icon name="note" />{notes[e.id]}</button> : null}
        {n === 0 && words.sign ? <button type="button" className="quiet-help" onClick={() => setOpen('machine')}><Icon name="question" />{t.workout.notThere}</button> : null}
        {warm !== undefined ? (
          <div className="warm-set">
            <b><Icon name="fire" />{t.workout.warmupSet(item.warmupsDone + 1, item.warmupsDone + item.warmups.length)}</b>
            <p><strong><bdi>{t.num.weight(warm)}</bdi></strong> {unit} <span className="times">×</span> <strong><bdi>{t.num.plain(WARMUP_REPS)}</bdi></strong> {t.num.repsWord(WARMUP_REPS, e.kind)}</p>
            <span>{t.workout.warmupWhy(t.num.kilos(item.weight))}</span>
          </div>
        ) : (
          <>
            {words.help ? <p className="careful center help-line">{words.help}</p> : null}
            <div className="load">
              {hasWeight(e) ? <Stepper value={t.num.weight(item.weight)} unit={unit} less={t.workout.lessWeight} more={t.workout.moreWeight} tone={advice.tone} typeLabel={t.workout.typeWeight}
                onLess={() => step(-1)} onMore={() => step(1)} onType={() => setOpen('weight')} /> : null}
              <p className="aim">
                {from === null ? <strong><bdi>{t.num.plain(item.goal.count)}</bdi></strong> : <Count from={from} goal={item.goal.count} />}
                {from === null ? t.num.repsWord(item.goal.count, e.kind) : t.workout.goalIs(item.goal.count)}{words.eachLeg ? <small>{t.workout.eachLeg}</small> : null}
              </p>
            </div>
            <p className={`why ${advice.tone}`} role="status">{t.workout.advice(advice.is, advice.step)}</p>
          </>
        )}
      </main>
      <div className="foot">
        {warm !== undefined
          ? <button type="button" className="go" onClick={() => act(finishWarmup)}>{t.workout.warmupDone}</button>
          : <>
              {workouts.length === 1 && n === 0 && w.at === 0 ? <p className="soft center">{t.workout.tapAfter}</p> : null}
              {e.kind === 'timed' && from === null
                ? <button type="button" className="go" onClick={() => { allowSound(); setFrom(Date.now()) }}>{t.workout.count}</button>
                : <button type="button" className="go" onClick={() => {
                    allowSound()
                    // Whole seconds, like the count on the screen
                    const held = from === null ? undefined : Math.max(1, Math.floor((Date.now() - from) / 1000))
                    act((x, now) => (current(x).exercise === e.id && current(x).log.length === n && !x.rest ? finishSet(x, all, now, held) : x))
                  }}>{t.workout.finished(n + 1)}</button>}
            </>}
      </div>
      {open === 'menu' ? <MenuSheet w={w} act={act} onClose={close} onSwap={() => setOpen('machine')} onFix={() => setOpen('fix')} onNote={() => setOpen('note')} onEnd={() => act(finish)} /> : null}
      {open === 'machine' ? <MachineSheet w={w} act={act} onClose={close} /> : null}
      {open === 'note' ? <TextSheet title={t.workout.note} start={notes[e.id] ?? ''} most={40} onClose={close} onSave={(text) => { keep(setNote(e.id, text, Date.now())); close() }} /> : null}
      {open === 'fix' ? <FixSheet w={w} item={w.at} onClose={close} /> : null}
      {open === 'weight' ? <NumberSheet title={t.workout.typeWeight} start={t.num.weight(item.weight)} onClose={close} onSave={(x) => { setWeight(typed(e, x)); close() }} /> : null}
      {open === 'muscles' ? (
        <Sheet title={words.name} onClose={close} foot={<button type="button" className="go" onClick={close}>{t.close}</button>}><MuscleMap exercises={[e.id]} /><MuscleWords muscles={muscles} /></Sheet>
      ) : null}
    </>
  )
}
