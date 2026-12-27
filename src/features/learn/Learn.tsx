// The Learn tab: one big button for the next round, and the topics below it.
import { useData, useNow } from '../../app/live'
import { back, go } from '../../app/route'
import { QUESTIONS, ROUNDS, TOPICS, type Food, type Topic } from '../../content/learn'
import { dayOf, weekday } from '../../domain/days'
import { nextRound, roundsDone, topicDone, type Answers } from '../../domain/learn'
import { t } from '../../i18n'
import { FoodPicture } from '../../ui/foods'
import { Icon } from '../../ui/icons'
import { Bar } from '../../ui/parts'
import { Thumb } from '../../ui/pictures'
import { Small } from './Figure'

const w = t.learn
/** Changes with the day, so a review doesn't always begin with the same questions */
export const turnOf = (now: number): number => weekday(dayOf(now))

export const Circles = ({ answers }: { answers: Answers }) => {
  const done = roundsDone(answers, ROUNDS)
  const next = done.indexOf(false)
  return (
    <div className="circles" role="img" aria-label={w.rounds(done.filter(Boolean).length, ROUNDS.length)}>
      {done.map((d, i) => <i key={i} className={d ? 'done' : i === next ? 'next' : ''}>{d ? <Icon name="check" /> : t.num.plain(i + 1)}</i>)}
    </div>
  )
}
const SIGNS: Readonly<Record<Topic, Food | null>> = { food: 'bowl', supplements: 'tub', muscles: null, rest: 'moon' }
export const Learn = () => {
  const { answers } = useData()
  const { round, ask, kind } = nextRound(answers, ROUNDS, turnOf(useNow(60_000)))
  const begun = Object.keys(answers).length > 0
  const title = round === null ? w.all : begun ? w.roundOf(round + 1, ROUNDS.length) : w.first
  const line = kind === 'again' ? w.allRight : kind === 'mistakes' ? w.someWrong : begun ? w.newOnes(ask.length) : w.firstLine
  return (
    <>
      <header className="bar page"><h1>{w.title}</h1></header>
      <main>
        <section className="round-card">
          <Circles answers={answers} />
          <div className="three">{ask.map((id) => <Small key={id} q={QUESTIONS[id]!} />)}</div>
          <h2>{title}</h2>
          <p>{line}</p>
          <button type="button" className="go" onClick={() => go({ at: 'round' })}>{round === null ? w[kind === 'mistakes' ? 'mistakes' : 'again'] : w.start(round + 1)}</button>
        </section>
        <h2>{w.orTopic}</h2>
        <div className="topics">
          {(Object.entries(TOPICS) as [Topic, readonly string[]][]).map(([topic, ids]) => {
            const sign = SIGNS[topic]
            return (
              <button key={topic} type="button" onClick={() => go({ at: 'topic', id: topic })}>
                {sign ? <span className="thumb plate"><FoodPicture food={sign} /></span> : <Thumb move="shoulderMachine" />}
                <span><b>{w.topics[topic]}</b><small>{w.count(topicDone(answers, ids), ids.length)}</small></span>
              </button>
            )
          })}
        </div>
      </main>
    </>
  )
}
export const TopicPage = ({ id }: { id: string }) => {
  const { answers } = useData()
  const topic = (id in TOPICS ? id : 'food') as Topic
  return (
    <>
      <Bar title={w.topics[topic]} onBack={() => back({ at: 'learn' })} />
      <main>
        <div className="rows">
          {TOPICS[topic].map((q) => (
            <button key={q} type="button" className="row" onClick={() => go({ at: 'question', id: q })}>
              <Small q={QUESTIONS[q]!} /><span><b>{w.questions[q]!.ask}</b></span>
              {answers[q] ? <span className="answered" role="img" aria-label={w.answered}><Icon name="check" /></span> : <Icon name="next" />}
            </button>
          ))}
        </div>
      </main>
    </>
  )
}
