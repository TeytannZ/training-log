// One question at a time. Choosing shows nothing yet, so the person can change their mind. Then the answer, and why.
import { useState } from 'react'
import { keep, useData } from '../../app/live'
import { back } from '../../app/route'
import { QUESTIONS, ROUNDS } from '../../content/learn'
import { answerQuestion } from '../../data/store'
import { nextRound, type Answer, type NextRound } from '../../domain/learn'
import { t } from '../../i18n'
import { FoodPicture } from '../../ui/foods'
import { Icon } from '../../ui/icons'
import { Bar, Pips, Sheet } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'
import { Figure, Small } from './Figure'
import { Circles, turnOf } from './Learn'

const w = t.learn
const Close = ({ onClose }: { onClose: () => void }) => <button type="button" aria-label={t.close} onClick={onClose}><Icon name="wrong" /></button>

const HowSheet = ({ id, onClose }: { id: string; onClose: () => void }) => {
  const q = QUESTIONS[id]!
  return (
    <Sheet title={w.how} onClose={onClose} foot={<button type="button" className="go quiet" onClick={onClose}>{t.close}</button>}>
      <p className="sure"><Pips done={q.sure} all={3} /><b>{w.sure[q.sure]}</b></p>
      {w.questions[id]!.how.map((x) => <p key={x}>{x}</p>)}
      {q.sources.length > 0 ? <p className="sources"><b>{w.sources}</b>{q.sources.map(([name, url]) => <a key={url} href={url} target="_blank" rel="noreferrer"><bdi lang="en">{name}</bdi></a>)}</p> : null}
    </Sheet>
  )
}
/** last: the words of the button after the last question */
const Questions = ({ ids, last, onLast }: { ids: readonly string[]; last: string; onLast: () => void }) => {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const [verdict, setVerdict] = useState<Answer | null>(null)
  const [how, setHow] = useState(false)
  const id = ids[i]!
  const q = QUESTIONS[id]!
  const words = w.questions[id]!
  const say = (answer: Answer): void => { keep(answerQuestion(id, answer, Date.now())); setVerdict(answer) }
  const next = (): void => {
    if (i === ids.length - 1) { onLast(); return }
    setI(i + 1); setPick(null); setVerdict(null)
  }
  const bar = <Bar title={ids.length > 1 ? w.questionOf(i + 1, ids.length) : ''} onBack={() => back({ at: 'learn' })} />
  if (!verdict) return (
    <>
      {bar}
      <main className="asking" key={id}>
        <div className="asked"><span className="plate">{'food' in q.picture ? <FoodPicture food={q.picture.food} /> : <Thumb move={q.picture.move} />}</span><b aria-hidden="true">{t.asks}</b></div>
        <h1 id="asked">{words.ask}</h1>
        <div className="answers push">
          <p>{w.turn}</p>
          <div role="radiogroup" aria-labelledby="asked">
            {words.answers.map((a, n) => <button key={a} type="button" role="radio" aria-checked={pick === n} onClick={() => setPick(n)}><i />{a}</button>)}
          </div>
        </div>
      </main>
      <div className="foot">
        <button type="button" className="text" onClick={() => { setPick(null); say('unsure') }}>{w.unsure}</button>
        <button type="button" className="go" disabled={pick === null} onClick={() => say(pick === q.right ? 'right' : 'wrong')}>{pick === null ? w.pickFirst : w.check}</button>
      </div>
    </>
  )
  return (
    <>
      {bar}
      <main className="answer" key={`${id} answer`}>
        <div className={`verdict ${verdict}`} role="status">
          <b>{verdict === 'unsure' ? null : <Icon name={verdict === 'right' ? 'check' : 'wrong'} />}{w.verdict[verdict]}</b>
          {verdict === 'wrong' ? <span>{w.picked(words.answers[pick!]!)}</span> : null}
        </div>
        <Figure q={q} w={words} />
        <h1>{words.head}</h1>
        <p>{words.text}</p>
        {words.warn ? <p className="alert"><Icon name="warning" /><span>{words.warn}</span></p> : null}
      </main>
      <div className="foot">
        <button type="button" className="text" onClick={() => setHow(true)}>{w.how}</button>
        <button type="button" className="go" onClick={next}>{i < ids.length - 1 ? w.next : last}</button>
      </div>
      {how ? <HowSheet id={id} onClose={() => setHow(false)} /> : null}
    </>
  )
}
export const One = ({ id }: { id: string }) => {
  const up = (): void => back({ at: 'learn' })
  return id in QUESTIONS ? <Questions ids={[id]} last={w.got} onLast={up} /> : <><Bar title={w.title} onBack={up} /><main /></>
}
const Recap = ({ was, onNext }: { was: NextRound; onNext: () => void }) => {
  const { answers } = useData()
  const next = nextRound(answers, ROUNDS)
  const shut = (): void => back({ at: 'learn' })
  const title = was.round === null ? w.reviewed : next.round === null ? w.finishedAll : w.finished(was.round + 1, ROUNDS.length)
  return (
    <>
      <header className="bar"><span /><span /><Close onClose={shut} /></header>
      <main className="recap">
        <Circles answers={answers} />
        <h1>{title}</h1>
        <ul className="remember">{was.ask.map((id) => <li key={id}><Small q={QUESTIONS[id]!} />{w.questions[id]!.keep}</li>)}</ul>
      </main>
      <div className="foot">
        {next.round === null ? null : <button type="button" className="text" onClick={shut}>{w.enough}</button>}
        {next.round === null
          ? <button type="button" className="go" onClick={shut}>{t.done}</button>
          : <button type="button" className="go" onClick={onNext}>{w.nextRound(next.round + 1, next.ask.length)}</button>}
      </div>
    </>
  )
}
const Play = ({ onNext }: { onNext: () => void }) => {
  const { answers } = useData()
  // Fixed when the round begins. Answers change what comes next, not this round
  const [set] = useState(() => nextRound(answers, ROUNDS, turnOf(Date.now())))
  const [over, setOver] = useState(false)
  return over ? <Recap was={set} onNext={onNext} /> : <Questions ids={set.ask} last={w.summary} onLast={() => setOver(true)} />
}
export const Round = () => {
  const [n, setN] = useState(0)
  return <Play key={n} onNext={() => setN(n + 1)} />
}
