// Shows how an exercise is done: one sentence, one movement. It plays by itself, and every step can be moved by hand.
import { useEffect, useRef, useState } from 'react'
import { keep, useData } from '../../app/live'
import { back } from '../../app/route'
import { sawLesson } from '../../data/store'
import { musclesOf } from '../../domain/home'
import { current } from '../../domain/session'
import { t } from '../../i18n'
import type { Guide } from '../../stage/guide'
import { LESSONS, type LessonId } from '../../stage/lessons'
import type { Breath } from '../../stage/lessons/build'
import { cardsOf, type Card } from '../../stage/lessons/cards'
import { useAll, useWords } from '../../ui/catalogue'
import { Icon } from '../../ui/icons'
import { Bar, Sheet } from '../../ui/parts'
import { MuscleWords } from '../../ui/pictures'
import { AngleSheet } from './AngleSheet'

const wordsOf = (card: Card): readonly [string, string?] => {
  const w = t.lesson
  switch (card.kind) {
    case 'careful': return w.careful[card.careful!]
    case 'angle': return w.elbows
    case 'wrong': return [w.mistakes[card.mistake!]![0]]
    case 'right': { const [, right, more] = w.mistakes[card.mistake!]!; return more ? [right, more] : [right] }
    case 'muscles': return ['']
    default: return w.say[card.step!.say]
  }
}
const SIGNS = { wrong: 'wrong', right: 'check', careful: 'warning' } as const
const calm = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches
const TICK = 100

export const Lesson = ({ id }: { id: string }) => {
  const up = (): void => back({ at: 'library' })
  return id in LESSONS ? <Show id={id as LessonId} /> : <><Bar title={t.library.title} onBack={up} /><main><p className="center">{t.library.nothing}</p></main></>
}
const Show = ({ id }: { id: LessonId }) => {
  const { workouts } = useData()
  const all = useAll()
  const name = useWords()(id).name
  const [cards] = useState(() => cardsOf(id, all[id]!.safety))
  const [i, setI] = useState(0)
  const [spent, setSpent] = useState(0)
  /** stopped: the picture stands still. byHand: it moves, but the next step waits for a tap */
  const [mode, setMode] = useState<'plays' | 'byHand' | 'stopped'>(() => (calm() ? 'byHand' : 'plays'))
  const [breath, setBreath] = useState<Breath | null>(null)
  const [no3d, setNo3d] = useState(false)
  const [open, setOpen] = useState<'source' | 'angle' | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const guide = useRef<Guide | null>(null)
  const card = cards[i]!
  const muscles = musclesOf([id], all)
  const over = i === cards.length - 1 && spent >= card.lasts
  const atWork = workouts.some((w) => w.ended === null && current(w).exercise === id)
  const latest = useRef({ card, muscles, stopped: false })
  useEffect(() => { latest.current = { card, muscles, stopped: mode === 'stopped' } })

  useEffect(() => { keep(sawLesson(id, Date.now())) }, [id])
  useEffect(() => {
    let gone = false
    Promise.all([import('../../stage/guide'), import('../../stage/player')]).then(([g, player]) => {
      if (gone || !canvas.current) return
      if (!player.works()) { setNo3d(true); return }
      guide.current = g.guide(canvas.current, id, latest.current.muscles, { ...t.lesson.marks, dir: t.dir === 'rtl' ? 'rtl' : 'ltr', number: t.num.plain }, setBreath)
      guide.current.show(latest.current.card)
      guide.current.freeze(latest.current.stopped)
    }).catch(() => setNo3d(true))
    return () => { gone = true; guide.current?.stop(); guide.current = null }
  }, [id])
  useEffect(() => { guide.current?.show(card) }, [card])
  useEffect(() => { guide.current?.freeze(mode === 'stopped') }, [mode])
  useEffect(() => {
    if (mode !== 'plays' || open) return
    const timer = setInterval(() => { if (!document.hidden) setSpent((s) => s + TICK / 1000) }, TICK)
    return () => clearInterval(timer)
  }, [mode, open])
  if (mode === 'plays' && spent >= card.lasts && i < cards.length - 1) { setI(i + 1); setSpent(0) }

  const jump = (to: number, plays = false): void => { setI(Math.max(0, Math.min(cards.length - 1, to))); setSpent(0); setMode(plays && !calm() ? 'plays' : 'byHand') }
  const tap = (): void => { if (over) jump(0, true); else setMode(mode === 'plays' ? 'stopped' : 'plays') }
  const control = over ? 'again' : mode === 'plays' ? 'pause' : 'play'
  const part = cards.map((c, n) => ({ c, n })).filter(({ c }) => c.mistakes === card.mistakes)
  const tabs = [[false, t.lesson.method, 0], [true, t.lesson.common, cards.findIndex((c) => c.mistakes)]] as const
  const [sentence, more] = wordsOf(card)
  const tone = card.kind in SIGNS ? card.kind : ''
  return (
    <>
      <Bar title={name} onBack={() => back({ at: 'exercise', id })} after={<button type="button" aria-label={t.lesson.source} onClick={() => setOpen('source')}><Icon name="info" /></button>} />
      <main className="lesson">
        {cards.some((c) => c.mistakes) ? (
          <div className="two-tabs" role="tablist">
            {tabs.map(([mistakes, label, first]) => <button key={label} type="button" role="tab" aria-selected={card.mistakes === mistakes} onClick={() => jump(first, true)}>{mistakes ? <Icon name="wrong" /> : null}{label}</button>)}
          </div>
        ) : null}
        <div className="parts" aria-hidden="true">
          {part.map(({ c, n }) => <i key={n} className={c.kind}><b style={{ width: `${n < i ? 100 : n > i ? 0 : mode === 'byHand' ? 100 : Math.min(100, (spent / c.lasts) * 100)}%` }} /></i>)}
        </div>
        <div className={`guide ${tone}`}>
          {no3d ? <p>{t.lesson.no3d}</p> : <canvas ref={canvas} role="img" aria-label={`${t.lesson.kinds[card.kind]}: ${sentence}`} />}
          {card.kind === 'muscles' ? (no3d ? null : <span className="sides"><span>{t.front}</span><span>{t.behind}</span></span>)
            : <span className="chip">{tone ? <Icon name={SIGNS[tone as keyof typeof SIGNS]} /> : null}{t.lesson.kinds[card.kind]}</span>}
          {breath ? <span key={breath} className={`breath ${breath}`}>{t.lesson.breath[breath]}</span> : null}
          {card.step?.tilt ? <button type="button" className="measure" onClick={() => { setOpen('angle') }}>{t.lesson.measure}</button> : null}
        </div>
        <div key={i} className={`lesson-words ${tone}`} aria-live="polite">
          {card.kind === 'muscles' ? <><h2>{t.lesson.feel[id]}</h2><MuscleWords muscles={muscles} /></> : <><h2>{sentence}</h2>{more ? <p>{more}</p> : null}</>}
        </div>
        <div className="controls">
          <button type="button" aria-label={t.lesson.before} onClick={() => jump(i - 1)}><Icon name="back" /></button>
          <button type="button" onClick={tap}><Icon name={control} />{t.lesson[control]}</button>
          <button type="button" aria-label={t.lesson.next} onClick={() => jump(i + 1)}><Icon name="next" /></button>
        </div>
      </main>
      <div className="foot"><button type="button" className="go" onClick={() => back({ at: 'exercise', id })}>{atWork ? t.lesson.ready : t.lesson.got}</button></div>
      {open === 'angle' ? <AngleSheet id={id} onClose={() => setOpen(null)} /> : null}
      {open === 'source' ? <Sheet title={t.lesson.source} onClose={() => setOpen(null)} foot={<button type="button" className="go" onClick={() => setOpen(null)}>{t.close}</button>}>{t.lesson.sources(id).map((x) => <p key={x} className="big">{x}</p>)}</Sheet> : null}
    </>
  )
}
